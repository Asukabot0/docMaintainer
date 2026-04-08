import * as fs from 'fs'
import * as path from 'path'

export function readFile(filePath: string): string {
  return fs.readFileSync(filePath, 'utf-8')
}

export function writeFile(filePath: string, content: string): void {
  const dir = path.dirname(filePath)
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
  fs.writeFileSync(filePath, content, 'utf-8')
}

export function listFiles(dirPath: string): string[] {
  return fs.readdirSync(dirPath)
}

export function exists(filePath: string): boolean {
  return fs.existsSync(filePath)
}
