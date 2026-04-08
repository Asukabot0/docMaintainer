import * as fs from 'fs'
import * as path from 'path'
import * as crypto from 'crypto'

export interface FileFingerprint {
  filePath: string
  mtime: number
  sha256: string
}

export interface FileChanges {
  added: string[]
  modified: string[]
  deleted: string[]
  unchanged: string[]
}

export function computeFingerprint(filePath: string): FileFingerprint {
  const stats = fs.statSync(filePath)
  const content = fs.readFileSync(filePath)
  const sha256 = crypto.createHash('sha256').update(content).digest('hex')

  return {
    filePath,
    mtime: stats.mtimeMs,
    sha256
  }
}

export function saveFingerprints(fingerprints: Map<string, FileFingerprint>, projectRoot: string): void {
  const fingerprintDir = path.join(projectRoot, '.docmaintainer')
  if (!fs.existsSync(fingerprintDir)) {
    fs.mkdirSync(fingerprintDir, { recursive: true })
  }

  const fingerprintData: { filePath: string; mtime: number; sha256: string }[] = []
  for (const [filePath, fingerprint] of fingerprints) {
    fingerprintData.push(fingerprint)
  }

  const fingerprintFile = path.join(fingerprintDir, 'fingerprints.json')
  fs.writeFileSync(fingerprintFile, JSON.stringify(fingerprintData, null, 2), 'utf-8')
}

export function loadFingerprints(projectRoot: string): Map<string, FileFingerprint> | null {
  const fingerprintFile = path.join(projectRoot, '.docmaintainer', 'fingerprints.json')
  
  if (!fs.existsSync(fingerprintFile)) {
    return null
  }

  try {
    const content = fs.readFileSync(fingerprintFile, 'utf-8')
    const data: { filePath: string; mtime: number; sha256: string }[] = JSON.parse(content)
    
    const fingerprints = new Map<string, FileFingerprint>()
    for (const item of data) {
      fingerprints.set(item.filePath, item)
    }
    
    return fingerprints
  } catch {
    return null
  }
}

export function detectChanges(
  currentFiles: string[],
  savedFingerprints: Map<string, FileFingerprint>
): FileChanges {
  const added: string[] = []
  const modified: string[] = []
  const deleted: string[] = []
  const unchanged: string[] = []

  const currentSet = new Set(currentFiles)

  for (const [filePath, savedFingerprint] of savedFingerprints) {
    if (!currentSet.has(filePath)) {
      deleted.push(filePath)
    } else {
      try {
        const currentFingerprint = computeFingerprint(filePath)
        if (currentFingerprint.sha256 !== savedFingerprint.sha256) {
          modified.push(filePath)
        } else {
          unchanged.push(filePath)
        }
      } catch {
        deleted.push(filePath)
      }
    }
  }

  for (const filePath of currentFiles) {
    if (!savedFingerprints.has(filePath)) {
      added.push(filePath)
    }
  }

  return { added, modified, deleted, unchanged }
}
