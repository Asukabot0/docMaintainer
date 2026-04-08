import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

export interface LanguageDetectionResult {
  primaryLanguage: string;
  languages: Map<string, number>;
  confidence: number;
  features: string[];
}

export interface CodeParser {
  parse(filePath: string, content: string): ParseResult;
}

export interface ParseResult {
  filePath: string;
  language: string;
  ast: any;
  symbols: SymbolInfo[];
  imports: ImportInfo[];
}

export interface SymbolInfo {
  name: string;
  type: SymbolType;
  location: SourceLocation;
  signature: string;
  references: number;
}

export type SymbolType = 'class' | 'function' | 'interface' | 'type' | 'constant' | 'variable';

export interface SourceLocation {
  filePath: string;
  startLine: number;
  startColumn: number;
  endLine: number;
  endColumn: number;
}

export interface ImportInfo {
  source: string;
  imports: string[];
  isRelative: boolean;
}

const LANGUAGE_FEATURES: Record<string, { files: string[]; extensions: string[] }> = {
  python: {
    files: ['pyproject.toml', 'setup.py', 'requirements.txt', 'setup.cfg'],
    extensions: ['.py'],
  },
  typescript: {
    files: ['tsconfig.json', 'tsconfig.base.json'],
    extensions: ['.ts', '.tsx'],
  },
  javascript: {
    files: ['package.json'],
    extensions: ['.js', '.jsx', '.mjs', '.cjs'],
  },
  java: {
    files: ['pom.xml', 'build.gradle', 'build.gradle.kts'],
    extensions: ['.java'],
  },
  go: {
    files: ['go.mod', 'go.sum'],
    extensions: ['.go'],
  },
  rust: {
    files: ['Cargo.toml', 'Cargo.lock'],
    extensions: ['.rs'],
  },
  ruby: {
    files: ['Gemfile', 'Rakefile'],
    extensions: ['.rb'],
  },
  php: {
    files: ['composer.json', 'composer.lock'],
    extensions: ['.php'],
  },
};

async function scanDirectory(dir: string): Promise<{ files: string[]; extensions: Map<string, number> }> {
  const files: string[] = [];
  const extensions = new Map<string, number>();

  try {
    const entries = await readdir(dir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      
      if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
        const subResult = await scanDirectory(fullPath);
        files.push(...subResult.files);
        subResult.extensions.forEach((count, ext) => {
          extensions.set(ext, (extensions.get(ext) || 0) + count);
        });
      } else if (entry.isFile()) {
        files.push(entry.name);
        const ext = entry.name.substring(entry.name.lastIndexOf('.'));
        if (ext) {
          extensions.set(ext, (extensions.get(ext) || 0) + 1);
        }
      }
    }
  } catch (error) {
    // 目录访问错误时继续
  }

  return { files, extensions };
}

export async function detect(rootPath: string): Promise<LanguageDetectionResult> {
  const result: LanguageDetectionResult = {
    primaryLanguage: 'unknown',
    languages: new Map(),
    confidence: 0,
    features: [],
  };

  const { files, extensions } = await scanDirectory(rootPath);
  
  const languageScores = new Map<string, number>();
  const detectedFeatures: string[] = [];

  for (const [language, features] of Object.entries(LANGUAGE_FEATURES)) {
    let score = 0;

    for (const featureFile of features.files) {
      if (files.includes(featureFile)) {
        score += 10;
        detectedFeatures.push(featureFile);
      }
    }

    for (const ext of features.extensions) {
      const count = extensions.get(ext) || 0;
      score += count;
      if (count > 0) {
        detectedFeatures.push(`${ext} files`);
      }
    }

    if (score > 0) {
      languageScores.set(language, score);
    }
  }

  if (languageScores.size === 0) {
    return result;
  }

  let maxScore = 0;
  let primaryLang = 'unknown';

  for (const [lang, score] of languageScores) {
    if (score > maxScore) {
      maxScore = score;
      primaryLang = lang;
    }
    result.languages.set(lang, score);
  }

  result.primaryLanguage = primaryLang;
  result.confidence = Math.min(maxScore / 20, 1);
  result.features = [...new Set(detectedFeatures)];

  return result;
}

export function getParser(language: string): CodeParser | null {
  if (language === 'unknown' || !LANGUAGE_FEATURES[language]) {
    return null;
  }

  return {
    parse: (filePath: string, content: string) => {
      return {
        filePath,
        language,
        ast: null,
        symbols: [],
        imports: [],
      };
    },
  };
}
