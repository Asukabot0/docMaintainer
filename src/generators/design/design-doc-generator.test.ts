import { describe, it, expect } from 'vitest'
import { generate, generateClassDoc, generateInterfaceDoc } from './design-doc-generator'

describe('design-doc-generator', () => {
  describe('generate', () => {
    it('TEST-021: 生成空的设计文档', () => {
      const result = generate([], [])

      expect(result).toContain('# 设计文档')
      expect(result).toContain('暂无设计信息')
    })

    it('TEST-022: 生成包含类和接口的设计文档', () => {
      const symbols = [
        {
          name: 'UserController',
          type: 'class' as const,
          location: { filePath: 'src/controllers/user.ts', startLine: 1, startColumn: 0, endLine: 50, endColumn: 1 },
          signature: 'export class UserController',
          references: 5
        },
        {
          name: 'UserService',
          type: 'interface' as const,
          location: { filePath: 'src/services/user.ts', startLine: 1, startColumn: 0, endLine: 20, endColumn: 1 },
          signature: 'export interface UserService',
          references: 3
        }
      ]

      const adrs = [
        {
          id: 'ADR-001',
          title: '使用 TypeScript 作为主要语言',
          status: 'accepted',
          decision: '项目使用 TypeScript 以提供静态类型检查',
          consequences: ['需要配置 TypeScript 编译器', '需要类型定义文件']
        }
      ]

      const result = generate(symbols, adrs)

      expect(result).toContain('# 设计文档')
      expect(result).toContain('## 类设计')
      expect(result).toContain('## 接口定义')
      expect(result).toContain('## ADR 汇总')
      expect(result).toContain('UserController')
      expect(result).toContain('UserService')
      expect(result).toContain('ADR-001')
    })

    it('TEST-023: 仅包含 ADR 时生成正确的文档', () => {
      const adrs = [
        {
          id: 'ADR-001',
          title: '选择 Express 框架',
          status: 'accepted',
          decision: '使用 Express 作为 Web 框架',
          consequences: ['需要安装 express 依赖']
        }
      ]

      const result = generate([], adrs)

      expect(result).toContain('# 设计文档')
      expect(result).toContain('## ADR 汇总')
      expect(result).toContain('选择 Express 框架')
    })
  })

  describe('generateClassDoc', () => {
    it('TEST-024: 生成类设计文档', () => {
      const symbol = {
        name: 'UserController',
        type: 'class' as const,
        location: { filePath: 'src/controllers/user.ts', startLine: 10, startColumn: 0, endLine: 100, endColumn: 1 },
        signature: 'export class UserController',
        references: 5
      }

      const result = generateClassDoc(symbol)

      expect(result).toContain('### UserController')
      expect(result).toContain('src/controllers/user.ts')
      expect(result).toContain('(第 10-100 行)')
      expect(result).toContain('export class UserController')
    })

    it('TEST-025: 生成无引用的类文档', () => {
      const symbol = {
        name: 'UnusedClass',
        type: 'class' as const,
        location: { filePath: 'src/unused.ts', startLine: 1, startColumn: 0, endLine: 10, endColumn: 1 },
        signature: 'export class UnusedClass',
        references: 0
      }

      const result = generateClassDoc(symbol)

      expect(result).toContain('### UnusedClass')
    })
  })

  describe('generateInterfaceDoc', () => {
    it('TEST-026: 生成接口定义文档', () => {
      const symbol = {
        name: 'UserService',
        type: 'interface' as const,
        location: { filePath: 'src/services/user.ts', startLine: 5, startColumn: 0, endLine: 30, endColumn: 1 },
        signature: 'export interface UserService',
        references: 8
      }

      const result = generateInterfaceDoc(symbol)

      expect(result).toContain('### UserService')
      expect(result).toContain('src/services/user.ts')
      expect(result).toContain('(第 5-30 行)')
      expect(result).toContain('export interface UserService')
    })

    it('TEST-027: 生成无引用的接口文档', () => {
      const symbol = {
        name: 'UnusedInterface',
        type: 'interface' as const,
        location: { filePath: 'src/unused.ts', startLine: 1, startColumn: 0, endLine: 5, endColumn: 1 },
        signature: 'export interface UnusedInterface',
        references: 0
      }

      const result = generateInterfaceDoc(symbol)

      expect(result).toContain('### UnusedInterface')
    })
  })
})
