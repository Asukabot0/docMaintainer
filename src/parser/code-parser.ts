import { parse } from '@babel/parser'
import traverse from '@babel/traverse'
import type { File, ImportDeclaration, Identifier, Node, Statement } from '@babel/types'

export type SymbolType = 'class' | 'function' | 'interface' | 'type' | 'constant' | 'variable'

export interface SourceLocation {
  filePath: string
  startLine: number
  startColumn: number
  endLine: number
  endColumn: number
}

export interface SymbolInfo {
  name: string
  type: SymbolType
  location: SourceLocation
  signature: string
  references: number
}

export interface ImportInfo {
  source: string
  imports: string[]
  isRelative: boolean
}

export interface ParseResult {
  filePath: string
  language: string
  ast: File | null
  symbols: SymbolInfo[]
  imports: ImportInfo[]
}

function detectLanguage(filePath: string): string {
  if (filePath.endsWith('.ts') || filePath.endsWith('.tsx')) {
    return 'typescript'
  }
  return 'javascript'
}

function extractSourceLocation(node: Node, filePath: string): SourceLocation {
  const start = node.loc?.start ?? { line: 1, column: 0 }
  const end = node.loc?.end ?? { line: 1, column: 0 }
  return {
    filePath,
    startLine: start.line,
    startColumn: start.column,
    endLine: end.line,
    endColumn: end.column,
  }
}

function extractSignature(_node: Node): string {
  return ''
}

function parseTypeScript(filePath: string, content: string): File | null {
  try {
    return parse(content, {
      sourceType: 'module',
      plugins: ['typescript', 'jsx'],
      sourceFilename: filePath,
      locations: true,
    })
  } catch {
    return null
  }
}

function parseJavaScript(filePath: string, content: string): File | null {
  try {
    return parse(content, {
      sourceType: 'module',
      plugins: ['jsx'],
      sourceFilename: filePath,
      locations: true,
    })
  } catch {
    return null
  }
}

export function parseFile(filePath: string, content: string): ParseResult {
  const language = detectLanguage(filePath)
  const ast = language === 'typescript'
    ? parseTypeScript(filePath, content)
    : parseJavaScript(filePath, content)

  const symbols: SymbolInfo[] = []
  const imports: ImportInfo[] = []

  if (!ast) {
    return {
      filePath,
      language,
      ast: null,
      symbols: [],
      imports: [],
    }
  }

  traverse(ast, {
    ImportDeclaration(path) {
      const node = path.node
      const source = node.source.value
      const importNames: string[] = []

      node.specifiers.forEach((spec) => {
        if (spec.type === 'ImportSpecifier') {
          importNames.push(spec.imported.name)
        } else if (spec.type === 'ImportDefaultSpecifier') {
          importNames.push(spec.local.name)
        } else if (spec.type === 'ImportNamespaceSpecifier') {
          importNames.push(spec.local.name)
        }
      })

      imports.push({
        source,
        imports: importNames,
        isRelative: source.startsWith('.') || source.startsWith('/'),
      })
    },

    ExportNamedDeclaration(path) {
      const declaration = path.node.declaration

      if (declaration) {
        processDeclaration(declaration, filePath, symbols)
      }
    },
  })

  return {
    filePath,
    language,
    ast,
    symbols,
    imports,
  }
}

function processDeclaration(
  declaration: Node,
  filePath: string,
  symbols: SymbolInfo[]
) {
  switch (declaration.type) {
    case 'TSInterfaceDeclaration':
      symbols.push({
        name: declaration.id.name,
        type: 'interface',
        location: extractSourceLocation(declaration, filePath),
        signature: '',
        references: 0,
      })
      break

    case 'TSTypeAliasDeclaration':
      symbols.push({
        name: declaration.id.name,
        type: 'type',
        location: extractSourceLocation(declaration, filePath),
        signature: '',
        references: 0,
      })
      break

    case 'ClassDeclaration':
      if (declaration.id) {
        symbols.push({
          name: declaration.id.name,
          type: 'class',
          location: extractSourceLocation(declaration, filePath),
          signature: '',
          references: 0,
        })
      }
      break

    case 'FunctionDeclaration':
      if (declaration.id) {
        symbols.push({
          name: declaration.id.name,
          type: 'function',
          location: extractSourceLocation(declaration, filePath),
          signature: '',
          references: 0,
        })
      }
      break

    case 'VariableDeclaration':
      declaration.declarations.forEach((decl) => {
        if (decl.id.type === 'Identifier') {
          const type: SymbolType = declaration.kind === 'const' ? 'constant' : 'variable'
          const symbolType = decl.init?.type === 'ArrowFunctionExpression' || decl.init?.type === 'FunctionExpression'
            ? 'function'
            : type

          symbols.push({
            name: decl.id.name,
            type: symbolType,
            location: extractSourceLocation(decl, filePath),
            signature: '',
            references: 0,
          })
        }
      })
      break
  }
}

export function extractImports(parseResult: ParseResult): ImportInfo[] {
  return parseResult.imports
}

export function extractSymbols(parseResult: ParseResult): SymbolInfo[] {
  return parseResult.symbols
}
