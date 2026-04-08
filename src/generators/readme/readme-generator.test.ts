import { describe, it, expect } from 'vitest';
import {
  generate,
  detectInstallCommand,
  generateContributingGuide,
  hasExamples,
  type ProjectOverview,
  type GenerationContext
} from './readme-generator';

describe('readme-generator', () => {
  describe('generate', () => {
    it('TEST-008: 生成 README 包含项目名称', () => {
      const projectOverview: ProjectOverview = {
        name: 'test-project',
        description: 'A test project',
        language: 'typescript',
        fileCount: 10
      };
      
      const context: GenerationContext = {
        includeSections: ['installation', 'usage']
      };
      
      const readme = generate(projectOverview, context);
      
      expect(readme).toContain('# test-project');
    });
  });

  describe('detectInstallCommand', () => {
    it('TEST-009: 检测 npm 安装命令', () => {
      const projectOverview: ProjectOverview = {
        name: 'test-project',
        language: 'typescript',
        fileCount: 10,
        hasPackageJson: true
      };
      
      const command = detectInstallCommand(projectOverview);
      
      expect(command).toBe('npm install');
    });
  });

  describe('generateContributingGuide', () => {
    it('TEST-010: 生成贡献指南', () => {
      const guide = generateContributingGuide();
      
      expect(guide).toContain('Pull Requests');
      expect(guide).toContain('Code Style');
    });
  });

  describe('hasExamples', () => {
    it('检测存在 examples 目录返回 true', () => {
      const projectOverview: ProjectOverview = {
        name: 'test-project',
        language: 'typescript',
        fileCount: 10,
        directories: ['src', 'examples', 'tests']
      };
      
      expect(hasExamples(projectOverview)).toBe(true);
    });

    it('不存在 examples 目录返回 false', () => {
      const projectOverview: ProjectOverview = {
        name: 'test-project',
        language: 'typescript',
        fileCount: 10,
        directories: ['src', 'tests']
      };
      
      expect(hasExamples(projectOverview)).toBe(false);
    });
  });
});
