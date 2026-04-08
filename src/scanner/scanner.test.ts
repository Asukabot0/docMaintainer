import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { scan, getProgress, cancel, type ScanOptions, type ProjectOverview, type ScanProgress } from './scanner';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

describe('scanner', () => {
  let testDir: string;

  beforeEach(async () => {
    testDir = join(tmpdir(), `scanner-test-${Date.now()}`);
    await mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    await rm(testDir, { recursive: true, force: true });
  });

  it('TEST-001: 扫描有效项目返回概览', async () => {
    await mkdir(join(testDir, 'src'), { recursive: true });
    await writeFile(join(testDir, 'package.json'), '{"name": "test-project", "dependencies": {"express": "^4.0.0"}}');
    await writeFile(join(testDir, 'src/index.ts'), 'console.log("hello");');

    const result: ProjectOverview = await scan(testDir, {});

    expect(result.type).toBe('fullstack');
    expect(result.fileCount).toBeGreaterThan(0);
    expect(result.techStack).toContain('Node.js');
  });

  it('TEST-002: 扫描超时显示进度', async () => {
    await mkdir(join(testDir, 'large'), { recursive: true });
    for (let i = 0; i < 100; i++) {
      await writeFile(join(testDir, 'large', `file${i}.ts`), `// file ${i}`);
    }

    const progressUpdates: ScanProgress[] = [];
    const options: ScanOptions = {
      timeout: 100,
      onProgress: (progress) => progressUpdates.push(progress),
    };

    const scanId = await scan(testDir, options);

    expect(scanId).toBeDefined();
    expect(progressUpdates.length).toBeGreaterThan(0);
    expect(progressUpdates[0].currentFile).toBeDefined();
    expect(progressUpdates[0].totalFiles).toBeGreaterThan(0);
  });
});
