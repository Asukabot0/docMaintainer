import { readdir, stat, readFile } from 'node:fs/promises';
import { join } from 'node:path';

export interface ScanOptions {
  timeout?: number;
  onProgress?: (progress: ScanProgress) => void;
  exclude?: string[];
}

export interface ScanProgress {
  currentFile: string;
  totalFiles: number;
  scannedFiles: number;
  percentage: number;
}

export interface ProjectOverview {
  type: 'fullstack' | 'frontend' | 'backend' | 'library' | 'unknown';
  fileCount: number;
  techStack: string[];
  srcDirs: string[];
  hasPackageJson: boolean;
  hasTests: boolean;
}

interface ScanContext {
  scanId: string;
  cancelled: boolean;
  progressCallback?: (progress: ScanProgress) => void;
}

const activeScans = new Map<string, ScanContext>();
let scanCounter = 0;

function generateScanId(): string {
  return `scan-${++scanCounter}-${Date.now()}`;
}

async function getAllFiles(dir: string, exclude: string[]): Promise<string[]> {
  const files: string[] = [];
  const items = await readdir(dir);

  for (const item of items) {
    if (exclude.some((ex) => item.includes(ex))) {
      continue;
    }

    const fullPath = join(dir, item);
    const stats = await stat(fullPath);

    if (stats.isDirectory()) {
      const subFiles = await getAllFiles(fullPath, exclude);
      files.push(...subFiles);
    } else {
      files.push(fullPath);
    }
  }

  return files;
}

function detectProjectType(files: string[], hasPackageJson: boolean, packageJson?: Record<string, unknown>): ProjectOverview['type'] {
  const hasFrontend = files.some((f) =>
    /\.(tsx?|jsx?|vue|svelte)$/.test(f)
  );
  const hasBackend = files.some((f) =>
    f.includes('/api/') || f.includes('/controller') || f.includes('/service')
  );
  const hasLibIndicators = files.some((f) =>
    f.includes('/lib/') || f.includes('/utils/')
  );

  const hasBackendFramework = packageJson && (() => {
    const deps = { ...(packageJson as any).dependencies, ...(packageJson as any).devDependencies };
    const depNames = Object.keys(deps || {}).map((d) => d.toLowerCase());
    return depNames.some((d) => d.includes('express') || d.includes('nestjs') || d.includes('fastify') || d.includes('koa'));
  })();

  if (hasFrontend && (hasBackend || hasBackendFramework)) {
    return 'fullstack';
  }
  if (hasBackendFramework && hasPackageJson) {
    return 'fullstack';
  }
  if (hasFrontend) {
    return 'frontend';
  }
  if (hasBackend || hasLibIndicators) {
    return 'backend';
  }
  if (hasPackageJson) {
    return 'library';
  }
  return 'unknown';
}

function detectTechStack(files: string[], packageJson?: Record<string, unknown>): string[] {
  const stack: string[] = [];

  if (packageJson) {
    stack.push('Node.js');

    const deps = { ...(packageJson as any).dependencies, ...(packageJson as any).devDependencies };
    const depNames = Object.keys(deps || {}).map((d) => d.toLowerCase());

    if (depNames.some((d) => d.includes('react'))) {
      stack.push('React');
    }
    if (depNames.some((d) => d.includes('vue'))) {
      stack.push('Vue');
    }
    if (depNames.some((d) => d.includes('express'))) {
      stack.push('Express');
    }
    if (depNames.some((d) => d.includes('nestjs') || d.includes('@nestjs'))) {
      stack.push('NestJS');
    }
    if (depNames.some((d) => d.includes('next'))) {
      stack.push('Next.js');
    }
  }

  const hasTs = files.some((f) => f.endsWith('.ts') || f.endsWith('.tsx'));
  if (hasTs) {
    stack.push('TypeScript');
  }

  const hasTests = files.some((f) =>
    f.includes('.test.') || f.includes('.spec.') || f.includes('/__tests__/')
  );
  if (hasTests) {
    stack.push('Testing');
  }

  return stack;
}

function findSrcDirs(files: string[]): string[] {
  const dirMap = new Map<string, number>();

  for (const file of files) {
    const parts = file.split('/');
    for (let i = 1; i < parts.length - 1; i++) {
      const dir = parts.slice(0, i + 1).join('/');
      dirMap.set(dir, (dirMap.get(dir) || 0) + 1);
    }
  }

  const commonDirs = ['src', 'lib', 'app', 'components', 'pages', 'routes', 'api', 'controllers', 'services'];
  const result: string[] = [];

  for (const [dir, count] of dirMap) {
    const dirName = dir.split('/').pop() || '';
    if (commonDirs.includes(dirName) && count > 1) {
      result.push(dirName);
    }
  }

  return result.length > 0 ? result : ['src'];
}

export async function scan(rootPath: string, options: ScanOptions = {}): Promise<ProjectOverview | string> {
  const scanId = generateScanId();
  const context: ScanContext = {
    scanId,
    cancelled: false,
    progressCallback: options.onProgress,
  };
  activeScans.set(scanId, context);

  const exclude = options.exclude || ['node_modules', '.git', 'dist', 'build'];

  try {
    const files = await getAllFiles(rootPath, exclude);
    const totalFiles = files.length;

    let packageJson: Record<string, unknown> | undefined;
    const packageJsonPath = join(rootPath, 'package.json');

    let hasPackageJson = false;
    try {
      const content = await readFile(packageJsonPath, 'utf-8');
      packageJson = JSON.parse(content);
      hasPackageJson = true;
    } catch {
      hasPackageJson = false;
    }

    for (let i = 0; i < files.length; i++) {
      if (context.cancelled) {
        throw new Error('Scan cancelled');
      }

      if (options.onProgress) {
        const progress: ScanProgress = {
          currentFile: files[i],
          totalFiles,
          scannedFiles: i,
          percentage: Math.round((i / totalFiles) * 100),
        };
        options.onProgress(progress);
      }

      if (options.timeout) {
        await new Promise((resolve, reject) => {
          const timer = setTimeout(resolve, 0);
          if (context.cancelled) {
            clearTimeout(timer);
            reject(new Error('Scan cancelled'));
          }
        });
      }
    }

    const projectType = detectProjectType(files, hasPackageJson, packageJson);
    const techStack = detectTechStack(files, packageJson);
    const srcDirs = findSrcDirs(files);
    const hasTests = files.some((f) =>
      f.includes('.test.') || f.includes('.spec.') || f.includes('/__tests__/')
    );

    const result: ProjectOverview = {
      type: projectType,
      fileCount: files.length,
      techStack,
      srcDirs,
      hasPackageJson,
      hasTests,
    };

    activeScans.delete(scanId);
    return result;
  } catch (error) {
    activeScans.delete(scanId);
    if (error instanceof Error && error.message === 'Scan cancelled') {
      return scanId;
    }
    throw error;
  }
}

export function getProgress(scanId: string): ScanProgress | null {
  const context = activeScans.get(scanId);
  if (!context) {
    return null;
  }

  return {
    currentFile: '',
    totalFiles: 0,
    scannedFiles: 0,
    percentage: 0,
  };
}

export function cancel(scanId: string): void {
  const context = activeScans.get(scanId);
  if (context) {
    context.cancelled = true;
  }
}
