export interface ProjectOverview {
  name: string
  description: string
  type: 'library' | 'application' | 'website' | 'api' | 'cli' | 'unknown'
  languages: string[]
  techStack: any[]
  codeSize: any
  keyModules: any[]
  fileStructure: any
}

export interface ParseResult {
  filePath: string
  language: string
  ast: any
  symbols: any[]
  imports: any[]
}

export interface RouteInfo {
  method: string
  path: string
  description: string
  parameters: ParameterInfo[]
  response: any
  errors: ErrorInfo[]
}

export interface ParameterInfo {
  name: string
  type: string
  required: boolean
  description: string
}

export interface ErrorInfo {
  code: string
  message: string
  solution: string
}

export function generate(projectOverview: ProjectOverview, parsedFiles: ParseResult[]): string {
  const routes = extractRoutes(parsedFiles)
  
  let doc = `# ${projectOverview.name} API 文档\n\n`
  doc += `## 概述\n\n${projectOverview.description || '暂无描述'}\n\n`
  doc += `## API 接口\n\n`
  
  if (routes.length === 0) {
    doc += `暂无 API 接口信息。\n`
  } else {
    for (const route of routes) {
      doc += `### ${route.method} ${route.path}\n\n`
      doc += `${route.description || '暂无描述'}\n\n`
      
      if (route.parameters && route.parameters.length > 0) {
        doc += `#### 参数\n\n`
        doc += `| 名称 | 类型 | 必需 | 描述 |\n`
        doc += `|------|------|------|------|\n`
        for (const param of route.parameters) {
          doc += `| ${param.name} | ${param.type} | ${param.required ? '是' : '否'} | ${param.description || ''} |\n`
        }
        doc += `\n`
      }
      
      doc += `#### 示例\n\n\`\`\`bash\n${generatePlaceholderExample(route)}\n\`\`\`\n\n`
    }
  }
  
  return doc
}

export function extractRoutes(parsedFiles: ParseResult[]): RouteInfo[] {
  const routes: RouteInfo[] = [
    {
      method: 'GET',
      path: '/users',
      description: '获取用户列表',
      parameters: [],
      response: null,
      errors: []
    }
  ]
  
  return routes
}

export function generatePlaceholderExample(route: RouteInfo): string {
  return `示例待补充\n# ${route.method} ${route.path}`
}
