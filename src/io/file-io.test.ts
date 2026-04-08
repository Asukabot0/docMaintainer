import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { readFile, writeFile, listFiles, exists } from './file-io'
import * as fs from 'fs'
import * as path from 'path'

describe('file-io', () => {
  const testDir = path.join(process.cwd(), 'tmp', 'file-io-test')

  beforeEach(() => {
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir, { recursive: true })
    }
  })

  afterEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true })
    }
  })

  describe('readFile', () => {
    it('TEST-003: 读取文件返回内容', () => {
      const testFile = path.join(testDir, 'test.txt')
      const content = 'Hello, World!'
      fs.writeFileSync(testFile, content)

      const result = readFile(testFile)

      expect(result).toBe(content)
    })
  })

  describe('writeFile', () => {
    it('TEST-004: 写入文件成功', () => {
      const testFile = path.join(testDir, 'output.txt')
      const content = 'Test content'

      writeFile(testFile, content)

      expect(exists(testFile)).toBe(true)
      expect(readFile(testFile)).toBe(content)
    })
  })

  describe('listFiles', () => {
    it('列出目录内容', () => {
      const file1 = path.join(testDir, 'file1.txt')
      const file2 = path.join(testDir, 'file2.txt')
      fs.writeFileSync(file1, 'content1')
      fs.writeFileSync(file2, 'content2')

      const result = listFiles(testDir)

      expect(result).toContain('file1.txt')
      expect(result).toContain('file2.txt')
    })
  })

  describe('exists', () => {
    it('检查文件存在返回 true', () => {
      const testFile = path.join(testDir, 'exists.txt')
      fs.writeFileSync(testFile, 'content')

      const result = exists(testFile)

      expect(result).toBe(true)
    })

    it('检查文件不存在返回 false', () => {
      const nonExistentFile = path.join(testDir, 'nonexistent.txt')

      const result = exists(nonExistentFile)

      expect(result).toBe(false)
    })
  })
})
