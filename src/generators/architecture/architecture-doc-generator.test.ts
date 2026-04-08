import { describe, it, expect } from 'vitest'
import { generateDependencyGraph, generateDataFlow, generate, type DependencyGraph, type DataFlowInfo, type ProjectOverview } from './architecture-doc-generator'

describe('architecture-doc-generator', () => {
  describe('generateDependencyGraph', () => {
    it('TEST-013: 生成 Mermaid 依赖图', () => {
      const dependencies: DependencyGraph = {
        nodes: [
          { id: 'A', name: 'Module A', type: 'module' },
          { id: 'B', name: 'Module B', type: 'module' }
        ],
        edges: [
          { from: 'A', to: 'B', type: 'depends_on' }
        ]
      }

      const result = generateDependencyGraph(dependencies)

      expect(result).toContain('graph')
      expect(result).toContain('A --> B')
    })

    it('生成包含所有节点的依赖图', () => {
      const dependencies: DependencyGraph = {
        nodes: [
          { id: 'mod1', name: 'Scanner', type: 'module' },
          { id: 'mod2', name: 'Parser', type: 'module' },
          { id: 'mod3', name: 'Generator', type: 'module' }
        ],
        edges: [
          { from: 'mod1', to: 'mod2', type: 'uses' },
          { from: 'mod2', to: 'mod3', type: 'uses' }
        ]
      }

      const result = generateDependencyGraph(dependencies)

      expect(result).toContain('mod1')
      expect(result).toContain('mod2')
      expect(result).toContain('mod3')
      expect(result).toContain('mod1 --> mod2')
      expect(result).toContain('mod2 --> mod3')
    })

    it('空依赖图返回基本结构', () => {
      const dependencies: DependencyGraph = {
        nodes: [],
        edges: []
      }

      const result = generateDependencyGraph(dependencies)

      expect(result).toContain('graph TD')
    })
  })

  describe('generateDataFlow', () => {
    it('生成 Mermaid 数据流图', () => {
      const dataFlow: DataFlowInfo[] = [
        {
          source: 'User Input',
          destination: 'Parser',
          transform: 'Validation'
        },
        {
          source: 'Parser',
          destination: 'Database',
          transform: 'Serialization'
        }
      ]

      const result = generateDataFlow(dataFlow)

      expect(result).toContain('graph')
      expect(result).toContain('User Input')
      expect(result).toContain('Parser')
      expect(result).toContain('Database')
    })

    it('空数据流返回基本结构', () => {
      const result = generateDataFlow([])

      expect(result).toContain('graph')
    })
  })

  describe('generate', () => {
    it('生成完整架构文档', () => {
      const projectOverview: ProjectOverview = {
        name: 'test-project',
        description: 'A test project',
        type: 'application',
        languages: ['typescript'],
        techStack: [
          { name: 'TypeScript', version: '5.0', purpose: '编程语言' },
          { name: 'Vite', version: '5.0', purpose: '构建工具' }
        ],
        codeSize: { totalFiles: 10, totalLines: 1000, languages: new Map() },
        keyModules: [
          { name: 'Scanner', path: 'src/scanner', description: '扫描模块', dependencies: [] },
          { name: 'Generator', path: 'src/generator', description: '生成模块', dependencies: ['Scanner'] }
        ],
        fileStructure: { name: 'root', type: 'directory', children: [] }
      }

      const dependencies: DependencyGraph = {
        nodes: [
          { id: 'scanner', name: 'Scanner', type: 'module' },
          { id: 'generator', name: 'Generator', type: 'module' }
        ],
        edges: [
          { from: 'generator', to: 'scanner', type: 'uses' }
        ]
      }

      const result = generate(projectOverview, dependencies)

      expect(result).toContain('# test-project 架构文档')
      expect(result).toContain('## 模块依赖图')
      expect(result).toContain('## 技术栈')
    })

    it('技术栈表格包含所有技术', () => {
      const projectOverview: ProjectOverview = {
        name: 'test-project',
        description: '',
        type: 'library',
        languages: ['python'],
        techStack: [
          { name: 'Python', version: '3.11', purpose: '编程语言' },
          { name: 'FastAPI', version: '0.100', purpose: 'Web 框架' }
        ],
        codeSize: { totalFiles: 5, totalLines: 500, languages: new Map() },
        keyModules: [],
        fileStructure: { name: 'root', type: 'directory', children: [] }
      }

      const dependencies: DependencyGraph = {
        nodes: [],
        edges: []
      }

      const result = generate(projectOverview, dependencies)

      expect(result).toContain('Python')
      expect(result).toContain('3.11')
      expect(result).toContain('FastAPI')
      expect(result).toContain('0.100')
    })
  })
})
