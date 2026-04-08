export interface ProjectOverview {
  name: string;
  description?: string;
  language: string;
  fileCount: number;
  hasPackageJson?: boolean;
  directories?: string[];
}

export interface GenerationContext {
  includeSections: string[];
}

export function generate(projectOverview: ProjectOverview, context: GenerationContext): string {
  let result = `# ${projectOverview.name}\n\n`;
  
  if (projectOverview.description) {
    result += `${projectOverview.description}\n\n`;
  }
  
  if (context.includeSections.includes('installation')) {
    const installCommand = detectInstallCommand(projectOverview);
    if (installCommand) {
      result += '## 安装\n\n';
      result += '```bash\n';
      result += `${installCommand}\n`;
      result += '```\n\n';
    }
  }
  
  if (context.includeSections.includes('usage')) {
    result += '## 使用\n\n';
    result += '使用说明待补充。\n\n';
  }
  
  return result;
}

export function detectInstallCommand(projectOverview: ProjectOverview): string | null {
  if (projectOverview.hasPackageJson) {
    return 'npm install';
  }
  
  if (projectOverview.language === 'python') {
    return 'pip install -r requirements.txt';
  }
  
  return null;
}

export function generateContributingGuide(): string {
  return `## 贡献指南

欢迎贡献代码！请遵循以下步骤：

### Pull Requests

1. Fork 本项目
2. 创建特性分支
3. 提交你的更改
4. 推送到分支
5. 创建 Pull Request

### Code Style

请确保代码风格与项目保持一致。
`;
}

export function hasExamples(projectOverview: ProjectOverview): boolean {
  if (!projectOverview.directories) {
    return false;
  }
  
  return projectOverview.directories.includes('examples');
}
