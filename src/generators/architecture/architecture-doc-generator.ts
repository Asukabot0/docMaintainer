export interface ProjectOverview {
  name: string
  description: string
  type: 'library' | 'application' | 'website' | 'api' | 'cli' | 'unknown'
  languages: string[]
  techStack: TechStackItem[]
  codeSize: CodeSizeInfo
  keyModules: ModuleInfo[]
  fileStructure: FileTree
}

export interface TechStackItem {
  name: string
  version: string
  purpose: string
}

export interface CodeSizeInfo {
  totalFiles: number
  totalLines: number
  languages: Map<string, number>
}

export interface ModuleInfo {
  name: string
  path: string
  description: string
  dependencies: string[]
}

export interface FileTree {
  name: string
  type: 'file' | 'directory'
  children?: FileTree[]
}

export interface DependencyGraph {
  nodes: NodeInfo[]
  edges: EdgeInfo[]
}

export interface NodeInfo {
  id: string
  name: string
  type: string
}

export interface EdgeInfo {
  from: string
  to: string
  type: string
}

export interface DataFlowInfo {
  source: string
  destination: string
  transform: string
}

export function generateDependencyGraph(dependencies: DependencyGraph): string {
  let graph = 'graph TD\n'
  
  for (const node of dependencies.nodes) {
    graph += `  ${node.id}["${node.name}"]\n`
  }
  
  for (const edge of dependencies.edges) {
    graph += `  ${edge.from} --> ${edge.to}\n`
  }
  
  return graph
}

export function generateDataFlow(dataFlow: DataFlowInfo[]): string {
  let graph = 'graph TD\n'
  
  for (const flow of dataFlow) {
    const label = flow.transform ? `|${flow.transform}|` : ''
    graph += `  ${flow.source}${label} --> ${flow.destination}\n`
  }
  
  return graph
}

export function generate(projectOverview: ProjectOverview, dependencies: DependencyGraph): string {
  let doc = `# ${projectOverview.name} 架构文档\n\n`
  doc += `## 概述\n\n${projectOverview.description || projectOverview.name} 的架构文档。\n\n`
  
  doc += `## 模块依赖图\n\n\`\`\`mermaid\n${generateDependencyGraph(dependencies)}\`\`\`\n\n`
  
  doc += `## 技术栈\n\n`
  doc += `| 技术 | 版本 | 用途 |\n`
  doc += `|------|------|------|\n`
  for (const tech of projectOverview.techStack) {
    doc += `| ${tech.name} | ${tech.version} | ${tech.purpose} |\n`
  }
  doc += `\n`
  
  if (projectOverview.keyModules.length > 0) {
    doc += `## 关键模块\n\n`
    for (const module of projectOverview.keyModules) {
      doc += `### ${module.name}\n\n`
      doc += `${module.description}\n\n`
      doc += `- **路径**: ${module.path}\n`
      if (module.dependencies.length > 0) {
        doc += `- **依赖**: ${module.dependencies.join(', ')}\n`
      }
      doc += `\n`
    }
  }
  
  return doc
}
