export interface DocumentSection {
  id: string
  title: string
  content: string
  level: number
}

function generateMarkdownHeader(title: string, level: number): string {
  const hashes = '#'.repeat(level)
  return `${hashes} ${title}`
}

function sectionToMarkdown(section: DocumentSection): string {
  const header = generateMarkdownHeader(section.title, section.level)
  return `${header}\n\n${section.content}`
}

export function merge(docType: string, sections: DocumentSection[]): string {
  if (sections.length === 0) {
    return ''
  }

  const markdownSections = sections.map(sectionToMarkdown)
  return markdownSections.join('\n\n')
}

interface SectionMarker {
  id: string
  title: string
  start: number
  end: number
}

function findSection(document: string, sectionId: string): SectionMarker | null {
  const lines = document.split('\n')
  const idPattern = new RegExp(`^<!-- section: ${sectionId} -->$`)
  const headerPattern = /^#+\s+.+/

  let sectionStart: number | null = null
  let headerLineIndex: number | null = null

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    
    if (idPattern.test(line)) {
      sectionStart = i
      continue
    }
    
    if (sectionStart !== null && headerPattern.test(line)) {
      headerLineIndex = i
      const match = line.match(/^#+\s+(.+)$/)
      const title = match ? match[1] : line.trim()
      
      let sectionEnd = i + 1
      while (sectionEnd < lines.length) {
        const nextLine = lines[sectionEnd]
        if (nextLine === '' && sectionEnd + 1 < lines.length && headerPattern.test(lines[sectionEnd + 1])) {
          break
        }
        if (nextLine === '' && sectionEnd + 1 < lines.length && nextLine.match(/^<!-- section:/)) {
          break
        }
        sectionEnd++
      }
      
      return {
        id: sectionId,
        title,
        start: sectionStart !== null ? sectionStart : headerLineIndex,
        end: sectionEnd
      }
    }
  }

  return null
}

function parseSections(document: string): SectionMarker[] {
  const sections: SectionMarker[] = []
  const lines = document.split('\n')
  const headerPattern = /^#+\s+.+/
  const sectionMarkerPattern = /^<!-- section: (.+) -->$/

  let pendingSectionId: string | null = null
  let pendingSectionStart: number | null = null
  let currentSectionId: string | null = null
  let currentSectionStart: number | null = null
  let currentTitle: string | null = null

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    
    const markerMatch = line.match(sectionMarkerPattern)
    if (markerMatch) {
      if (currentSectionStart !== null && currentTitle !== null) {
        sections.push({
          id: currentSectionId ?? currentTitle.toLowerCase().replace(/\s+/g, '-'),
          title: currentTitle,
          start: currentSectionStart,
          end: i
        })
      }
      pendingSectionId = markerMatch[1]
      pendingSectionStart = i
      currentSectionId = null
      currentTitle = null
      currentSectionStart = null
      continue
    }
    
    if (headerPattern.test(line)) {
      if (currentSectionStart !== null && currentTitle !== null) {
        sections.push({
          id: currentSectionId ?? currentTitle.toLowerCase().replace(/\s+/g, '-'),
          title: currentTitle,
          start: currentSectionStart,
          end: i
        })
      }
      const match = line.match(/^#+\s+(.+)$/)
      currentTitle = match ? match[1] : line.trim()
      currentSectionStart = pendingSectionStart !== null ? pendingSectionStart : i
      currentSectionId = pendingSectionId
      pendingSectionId = null
      pendingSectionStart = null
    }
  }

  if (currentSectionStart !== null && currentTitle !== null) {
    sections.push({
      id: currentSectionId ?? currentTitle.toLowerCase().replace(/\s+/g, '-'),
      title: currentTitle,
      start: currentSectionStart,
      end: lines.length
    })
  }

  return sections
}

export function updateSection(document: string, sectionId: string, newContent: string): string {
  const sections = parseSections(document)
  const targetSection = sections.find(s => s.id === sectionId)

  if (!targetSection) {
    throw new Error(`Section with id '${sectionId}' not found`)
  }

  const lines = document.split('\n')
  
  // Find the header line (skip comment marker if present)
  let headerLineIndex = targetSection.start
  let headerLine = lines[headerLineIndex]
  
  // If the start line is a comment marker, find the actual header
  if (headerLine.startsWith('<!--')) {
    headerLineIndex = targetSection.start + 1
    headerLine = lines[headerLineIndex]
  }

  const beforeLines = lines.slice(0, targetSection.start)
  const afterLines = lines.slice(targetSection.end)

  // Keep the header line and replace content
  const newSectionLines = [headerLine, '', newContent]

  const resultLines = [...beforeLines, ...newSectionLines, ...afterLines]
  
  return resultLines.join('\n').replace(/\n{3,}/g, '\n\n')
}

export function removeSection(document: string, sectionId: string): string {
  const sections = parseSections(document)
  const targetSection = sections.find(s => s.id === sectionId)

  if (!targetSection) {
    throw new Error(`Section with id '${sectionId}' not found`)
  }

  const lines = document.split('\n')
  const beforeLines = lines.slice(0, targetSection.start)
  const afterLines = lines.slice(targetSection.end)

  const resultLines = [...beforeLines.filter(l => l !== ''), ...afterLines.filter(l => l !== '')]
  
  return resultLines.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}
