import { describe, it, expect } from 'vitest'
import { parseFile, extractImports, extractSymbols } from './code-parser'

describe('code-parser', () => {
  describe('parseFile', () => {
    it('should parse a basic TypeScript file', () => {
      const content = `
export interface User {
  id: number
  name: string
}

export function createUser(id: number, name: string): User {
  return { id, name }
}
`
      const result = parseFile('test.ts', content)

      expect(result.filePath).toBe('test.ts')
      expect(result.language).toBe('typescript')
      expect(result.ast).toBeDefined()
      expect(result.symbols).toBeDefined()
      expect(result.imports).toBeDefined()
    })

    it('should parse a JavaScript file', () => {
      const content = `
export function add(a, b) {
  return a + b
}
`
      const result = parseFile('test.js', content)

      expect(result.filePath).toBe('test.js')
      expect(result.language).toBe('javascript')
      expect(result.ast).toBeDefined()
    })

    it('should handle empty file', () => {
      const result = parseFile('empty.ts', '')

      expect(result.filePath).toBe('empty.ts')
      expect(result.symbols).toEqual([])
      expect(result.imports).toEqual([])
    })

    it('should handle syntax errors gracefully', () => {
      const content = `function broken (`
      const result = parseFile('broken.ts', content)

      expect(result.filePath).toBe('broken.ts')
      expect(result.ast).toBeNull()
    })
  })

  describe('extractImports', () => {
    it('should extract named imports', () => {
      const content = `
import { User, createUser } from './user'
`
      const result = parseFile('test.ts', content)
      const imports = extractImports(result)

      expect(imports).toHaveLength(1)
      expect(imports[0].source).toBe('./user')
      expect(imports[0].imports).toEqual(['User', 'createUser'])
      expect(imports[0].isRelative).toBe(true)
    })

    it('should extract default imports', () => {
      const content = `
import lodash from 'lodash'
`
      const result = parseFile('test.ts', content)
      const imports = extractImports(result)

      expect(imports).toHaveLength(1)
      expect(imports[0].source).toBe('lodash')
      expect(imports[0].isRelative).toBe(false)
    })

    it('should extract namespace imports', () => {
      const content = `
import * as fs from 'fs'
`
      const result = parseFile('test.ts', content)
      const imports = extractImports(result)

      expect(imports).toHaveLength(1)
      expect(imports[0].source).toBe('fs')
      expect(imports[0].imports).toEqual(['fs'])
    })

    it('should extract side-effect imports', () => {
      const content = `
import './polyfill'
`
      const result = parseFile('test.ts', content)
      const imports = extractImports(result)

      expect(imports).toHaveLength(1)
      expect(imports[0].source).toBe('./polyfill')
      expect(imports[0].imports).toEqual([])
    })

    it('should extract multiple imports', () => {
      const content = `
import { User } from './user'
import React from 'react'
import * as utils from './utils'
`
      const result = parseFile('test.ts', content)
      const imports = extractImports(result)

      expect(imports).toHaveLength(3)
    })
  })

  describe('extractSymbols', () => {
    it('should extract interface symbols', () => {
      const content = `
export interface User {
  id: number
  name: string
}
`
      const result = parseFile('test.ts', content)
      const symbols = extractSymbols(result)

      expect(symbols).toHaveLength(1)
      expect(symbols[0].name).toBe('User')
      expect(symbols[0].type).toBe('interface')
    })

    it('should extract class symbols', () => {
      const content = `
export class UserService {
  private users: User[] = []

  addUser(user: User) {
    this.users.push(user)
  }
}
`
      const result = parseFile('test.ts', content)
      const symbols = extractSymbols(result)

      expect(symbols).toHaveLength(1)
      expect(symbols[0].name).toBe('UserService')
      expect(symbols[0].type).toBe('class')
    })

    it('should extract function symbols', () => {
      const content = `
export function createUser(id: number, name: string): User {
  return { id, name }
}
`
      const result = parseFile('test.ts', content)
      const symbols = extractSymbols(result)

      expect(symbols).toHaveLength(1)
      expect(symbols[0].name).toBe('createUser')
      expect(symbols[0].type).toBe('function')
    })

    it('should extract type alias symbols', () => {
      const content = `
export type UserId = number
`
      const result = parseFile('test.ts', content)
      const symbols = extractSymbols(result)

      expect(symbols).toHaveLength(1)
      expect(symbols[0].name).toBe('UserId')
      expect(symbols[0].type).toBe('type')
    })

    it('should extract constant symbols', () => {
      const content = `
export const MAX_SIZE = 100
`
      const result = parseFile('test.ts', content)
      const symbols = extractSymbols(result)

      expect(symbols).toHaveLength(1)
      expect(symbols[0].name).toBe('MAX_SIZE')
      expect(symbols[0].type).toBe('constant')
    })

    it('should extract variable symbols', () => {
      const content = `
export let config = {}
`
      const result = parseFile('test.ts', content)
      const symbols = extractSymbols(result)

      expect(symbols).toHaveLength(1)
      expect(symbols[0].name).toBe('config')
      expect(symbols[0].type).toBe('variable')
    })

    it('should extract arrow function symbols', () => {
      const content = `
export const add = (a: number, b: number): number => a + b
`
      const result = parseFile('test.ts', content)
      const symbols = extractSymbols(result)

      expect(symbols).toHaveLength(1)
      expect(symbols[0].name).toBe('add')
      expect(symbols[0].type).toBe('function')
    })

    it('should include source location', () => {
      const content = `
export interface User {
  id: number
}
`
      const result = parseFile('test.ts', content)
      const symbols = extractSymbols(result)

      expect(symbols[0].location).toBeDefined()
      expect(symbols[0].location.filePath).toBe('test.ts')
      expect(symbols[0].location.startLine).toBeGreaterThan(0)
    })
  })
})
