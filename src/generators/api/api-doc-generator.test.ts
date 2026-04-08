import { describe, it, expect } from 'vitest'
import { generate, extractRoutes, generatePlaceholderExample } from './api-doc-generator'

describe('api-doc-generator', () => {
  describe('generate', () => {
    it('TEST-011: 生成 API 文档包含路由', () => {
      const projectOverview = {
        name: 'test-api',
        description: 'Test API Project',
        type: 'api' as const,
        languages: ['typescript'],
        techStack: [],
        codeSize: { totalFiles: 1, totalLines: 10, languages: new Map() },
        keyModules: [],
        fileStructure: { name: 'root', type: 'directory' as const, children: [] }
      }

      const parsedFiles = [
        {
          filePath: 'src/routes.ts',
          language: 'typescript',
          ast: null,
          symbols: [],
          imports: []
        }
      ]

      const result = generate(projectOverview, parsedFiles)

      expect(result).toContain('GET /users')
    })
  })

  describe('generatePlaceholderExample', () => {
    it('TEST-012: 生成占位符示例', () => {
      const route = {
        method: 'POST',
        path: '/users',
        description: 'Create a new user',
        parameters: [],
        response: null,
        errors: []
      }

      const result = generatePlaceholderExample(route)

      expect(result).toContain('示例待补充')
    })
  })
})
