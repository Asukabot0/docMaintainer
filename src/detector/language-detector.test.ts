import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { detect, getParser, type LanguageDetectionResult } from './language-detector';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

describe('language-detector', () => {
  let testDir: string;

  beforeEach(async () => {
    testDir = join(tmpdir(), `lang-detector-test-${Date.now()}`);
    await mkdir(testDir, { recursive: true });
  });

  afterEach(async () => {
    await rm(testDir, { recursive: true, force: true });
  });

  it('TEST-005: 检测 Python 项目', async () => {
    await writeFile(join(testDir, 'pyproject.toml'), '[project]\nname = "test"');
    
    const result: LanguageDetectionResult = await detect(testDir);
    
    expect(result.primaryLanguage).toBe('python');
    expect(result.confidence).toBeGreaterThan(0);
  });

  it('TEST-006: 检测 TypeScript 项目', async () => {
    await writeFile(join(testDir, 'package.json'), '{"name": "test"}');
    await writeFile(join(testDir, 'tsconfig.json'), '{"compilerOptions": {}}');
    
    const result: LanguageDetectionResult = await detect(testDir);
    
    expect(result.primaryLanguage).toBe('typescript');
    expect(result.confidence).toBeGreaterThan(0);
  });

  it('TEST-007: 无法识别项目类型时返回 unknown', async () => {
    await writeFile(join(testDir, 'readme.txt'), 'hello');
    
    const result: LanguageDetectionResult = await detect(testDir);
    
    expect(result.primaryLanguage).toBe('unknown');
    expect(result.features).toEqual([]);
  });

  it('getParser returns null for unknown language', () => {
    const parser = getParser('unknown');
    expect(parser).toBeNull();
  });
});
