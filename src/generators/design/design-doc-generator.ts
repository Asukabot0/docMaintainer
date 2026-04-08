export interface SymbolInfo {
  name: string
  type: 'class' | 'function' | 'interface' | 'type' | 'constant' | 'variable'
  location: {
    filePath: string
    startLine: number
    startColumn: number
    endLine: number
    endColumn: number
  }
  signature: string
  references: number
}

export interface ADR {
  id: string
  title: string
  status: string
  decision: string
  consequences: string[]
}

export function generate(symbols: SymbolInfo[], adrs: ADR[]): string {
  let doc = '# 设计文档\n\n'

  const classes = symbols.filter(s => s.type === 'class')
  const interfaces = symbols.filter(s => s.type === 'interface')

  if (classes.length === 0 && interfaces.length === 0 && adrs.length === 0) {
    doc += '暂无设计信息\n'
    return doc
  }

  if (classes.length > 0) {
    doc += '## 类设计\n\n'
    for (const symbol of classes) {
      doc += generateClassDoc(symbol)
      doc += '\n'
    }
  }

  if (interfaces.length > 0) {
    doc += '## 接口定义\n\n'
    for (const symbol of interfaces) {
      doc += generateInterfaceDoc(symbol)
      doc += '\n'
    }
  }

  if (adrs.length > 0) {
    doc += '## ADR 汇总\n\n'
    for (const adr of adrs) {
      doc += `### ${adr.id}: ${adr.title}\n\n`
      doc += `**状态**: ${adr.status}\n\n`
      doc += `**决策**: ${adr.decision}\n\n`
      doc += `**影响**:\n\n`
      for (const consequence of adr.consequences) {
        doc += `- ${consequence}\n`
      }
      doc += '\n'
    }
  }

  return doc
}

export function generateClassDoc(symbol: SymbolInfo): string {
  let doc = `### ${symbol.name}\n\n`
  doc += `**位置**: ${symbol.location.filePath} (第 ${symbol.location.startLine}-${symbol.location.endLine} 行)\n\n`
  doc += `**签名**: \n\n\`\`\`typescript\n${symbol.signature}\n\`\`\`\n\n`
  return doc
}

export function generateInterfaceDoc(symbol: SymbolInfo): string {
  let doc = `### ${symbol.name}\n\n`
  doc += `**位置**: ${symbol.location.filePath} (第 ${symbol.location.startLine}-${symbol.location.endLine} 行)\n\n`
  doc += `**签名**: \n\n\`\`\`typescript\n${symbol.signature}\n\`\`\`\n\n`
  return doc
}
