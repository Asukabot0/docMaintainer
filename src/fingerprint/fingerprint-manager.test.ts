import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import {
  computeFingerprint,
  saveFingerprints,
  loadFingerprints,
  detectChanges
} from './fingerprint-manager'
import * as fs from 'fs'
import * as path from 'path'

describe('fingerprint-manager', () => {
  const testDir = path.join(process.cwd(), 'tmp', 'fingerprint-test')
  const fingerprintFile = path.join(testDir, '.docmaintainer', 'fingerprints.json')

  beforeEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true })
    }
    fs.mkdirSync(testDir, { recursive: true })
  })

  afterEach(() => {
    if (fs.existsSync(testDir)) {
      fs.rmSync(testDir, { recursive: true, force: true })
    }
  })

  describe('computeFingerprint', () => {
    it('TEST-014: 计算文件指纹', () => {
      const testFile = path.join(testDir, 'test.txt')
      const content = 'Hello, World!'
      fs.writeFileSync(testFile, content)

      const fingerprint = computeFingerprint(testFile)

      expect(fingerprint.filePath).toBe(testFile)
      expect(fingerprint.mtime).toBeGreaterThan(0)
      expect(fingerprint.sha256).toBeDefined()
      expect(fingerprint.sha256).toHaveLength(64)
    })

    it('文件不存在时抛出错误', () => {
      const nonExistentFile = path.join(testDir, 'nonexistent.txt')

      expect(() => computeFingerprint(nonExistentFile)).toThrow()
    })
  })

  describe('saveFingerprints', () => {
    it('保存指纹到文件', () => {
      const testFile = path.join(testDir, 'test.txt')
      fs.writeFileSync(testFile, 'content')

      const fingerprints = new Map<string, ReturnType<typeof computeFingerprint>>()
      fingerprints.set(testFile, computeFingerprint(testFile))

      saveFingerprints(fingerprints, testDir)

      expect(fs.existsSync(path.join(testDir, '.docmaintainer', 'fingerprints.json'))).toBe(true)
    })
  })

  describe('loadFingerprints', () => {
    it('加载已保存的指纹', () => {
      const testFile = path.join(testDir, 'test.txt')
      fs.writeFileSync(testFile, 'content')

      const fingerprints = new Map<string, ReturnType<typeof computeFingerprint>>()
      fingerprints.set(testFile, computeFingerprint(testFile))

      saveFingerprints(fingerprints, testDir)

      const loaded = loadFingerprints(testDir)

      expect(loaded).toBeDefined()
      expect(loaded?.size).toBe(1)
      expect(loaded?.has(testFile)).toBe(true)
    })

    it('指纹文件不存在时返回 null', () => {
      const loaded = loadFingerprints(testDir)

      expect(loaded).toBeNull()
    })
  })

  describe('detectChanges', () => {
    it('TEST-015: 检测文件变更', () => {
      const file1 = path.join(testDir, 'file1.txt')
      const file2 = path.join(testDir, 'file2.txt')
      const file3 = path.join(testDir, 'file3.txt')

      fs.writeFileSync(file1, 'content1')
      fs.writeFileSync(file2, 'content2')
      fs.writeFileSync(file3, 'content3')

      const savedFingerprints = new Map<string, ReturnType<typeof computeFingerprint>>()
      savedFingerprints.set(file1, computeFingerprint(file1))
      savedFingerprints.set(file2, computeFingerprint(file2))

      fs.writeFileSync(file2, 'modified content')

      const currentFiles = [file1, file2, file3]
      const changes = detectChanges(currentFiles, savedFingerprints)

      expect(changes.added).toContain(file3)
      expect(changes.modified).toContain(file2)
      expect(changes.deleted).toHaveLength(0)
      expect(changes.unchanged).toContain(file1)
    })

    it('检测新增文件', () => {
      const file1 = path.join(testDir, 'file1.txt')
      const file2 = path.join(testDir, 'file2.txt')

      fs.writeFileSync(file1, 'content1')

      const savedFingerprints = new Map<string, ReturnType<typeof computeFingerprint>>()
      savedFingerprints.set(file1, computeFingerprint(file1))

      fs.writeFileSync(file2, 'content2')

      const currentFiles = [file1, file2]
      const changes = detectChanges(currentFiles, savedFingerprints)

      expect(changes.added).toContain(file2)
      expect(changes.modified).toHaveLength(0)
      expect(changes.deleted).toHaveLength(0)
    })

    it('检测删除文件', () => {
      const file1 = path.join(testDir, 'file1.txt')
      const file2 = path.join(testDir, 'file2.txt')

      fs.writeFileSync(file1, 'content1')
      fs.writeFileSync(file2, 'content2')

      const savedFingerprints = new Map<string, ReturnType<typeof computeFingerprint>>()
      savedFingerprints.set(file1, computeFingerprint(file1))
      savedFingerprints.set(file2, computeFingerprint(file2))

      fs.unlinkSync(file2)

      const currentFiles = [file1]
      const changes = detectChanges(currentFiles, savedFingerprints)

      expect(changes.added).toHaveLength(0)
      expect(changes.modified).toHaveLength(0)
      expect(changes.deleted).toContain(file2)
    })
  })
})
