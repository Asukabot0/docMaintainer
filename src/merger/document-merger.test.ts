import { describe, it, expect } from 'vitest'
import { merge, updateSection, removeSection, type DocumentSection } from './document-merger'

describe('document-merger', () => {
  describe('merge', () => {
    it('TEST-016: 合并多个文档片段', () => {
      const sections: DocumentSection[] = [
        { id: 'intro', title: '简介', content: '这是简介内容', level: 1 },
        { id: 'install', title: '安装', content: 'npm install', level: 2 },
        { id: 'usage', title: '使用', content: '使用示例', level: 2 }
      ]

      const result = merge('readme', sections)

      expect(result).toContain('# 简介')
      expect(result).toContain('这是简介内容')
      expect(result).toContain('## 安装')
      expect(result).toContain('npm install')
      expect(result).toContain('## 使用')
      expect(result).toContain('使用示例')
    })

    it('TEST-017: 按章节顺序合并', () => {
      const sections: DocumentSection[] = [
        { id: 'section1', title: '第一部分', content: '内容 1', level: 1 },
        { id: 'section2', title: '第二部分', content: '内容 2', level: 1 },
        { id: 'section3', title: '第三部分', content: '内容 3', level: 1 }
      ]

      const result = merge('readme', sections)

      const pos1 = result.indexOf('第一部分')
      const pos2 = result.indexOf('第二部分')
      const pos3 = result.indexOf('第三部分')

      expect(pos1).toBeLessThan(pos2)
      expect(pos2).toBeLessThan(pos3)
    })

    it('TEST-018: 支持不同标题级别', () => {
      const sections: DocumentSection[] = [
        { id: 'main', title: '主标题', content: '主内容', level: 1 },
        { id: 'sub', title: '子标题', content: '子内容', level: 2 },
        { id: 'subsub', title: '孙子标题', content: '孙子内容', level: 3 }
      ]

      const result = merge('readme', sections)

      expect(result).toContain('# 主标题')
      expect(result).toContain('## 子标题')
      expect(result).toContain('### 孙子标题')
    })

    it('空章节数组返回空字符串', () => {
      const result = merge('readme', [])
      expect(result).toBe('')
    })

    it('单个章节正确合并', () => {
      const sections: DocumentSection[] = [
        { id: 'single', title: '单一章节', content: '单一内容', level: 1 }
      ]

      const result = merge('readme', sections)

      expect(result).toContain('# 单一章节')
      expect(result).toContain('单一内容')
    })

    it('章节内容包含空行分隔', () => {
      const sections: DocumentSection[] = [
        { id: 'sec1', title: '章节 1', content: '内容 1', level: 1 },
        { id: 'sec2', title: '章节 2', content: '内容 2', level: 1 }
      ]

      const result = merge('readme', sections)

      const sec1End = result.indexOf('内容 1') + 4
      const sec2Start = result.indexOf('# 章节 2')
      expect(sec2Start).toBeGreaterThan(sec1End)
    })
  })

  describe('updateSection', () => {
    it('TEST-019: 更新指定章节内容', () => {
      const document = `<!-- section: intro -->
# 简介

这是简介内容

## 安装

npm install`

      const result = updateSection(document, 'intro', '新的简介内容')

      expect(result).toContain('新的简介内容')
      expect(result).toContain('## 安装')
      expect(result).toContain('npm install')
    })

    it('章节不存在时抛出错误', () => {
      const document = `<!-- section: intro -->
# 简介

内容`

      expect(() => updateSection(document, 'nonexistent', '新内容')).toThrow()
    })

    it('更新章节保留原有格式', () => {
      const document = `<!-- section: intro -->
# 简介

这是简介内容

## 安装

npm install`

      const result = updateSection(document, 'intro', '更新后的内容')

      expect(result).toContain('# 简介')
      expect(result).toContain('## 安装')
    })
  })

  describe('removeSection', () => {
    it('TEST-020: 移除指定章节', () => {
      const document = `<!-- section: intro -->
# 简介

简介内容

<!-- section: install -->
## 安装

安装内容

<!-- section: outro -->
# 结语

结语内容`

      const result = removeSection(document, 'install')

      expect(result).not.toContain('安装')
      expect(result).toContain('简介')
      expect(result).toContain('结语')
    })

    it('移除不存在的章节抛出错误', () => {
      const document = `<!-- section: intro -->
# 简介

内容`

      expect(() => removeSection(document, 'nonexistent')).toThrow()
    })

    it('移除所有章节后返回空字符串', () => {
      const document = `<!-- section: intro -->
# 简介

内容`

      const result = removeSection(document, 'intro')

      expect(result).toBe('')
    })
  })
})
