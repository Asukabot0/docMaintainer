import { describe, it, expect } from 'vitest';
import { DependencyAnalyzer } from './dependency-analyzer';
import type { ParseResult, ImportInfo, DependencyGraph } from './dependency-analyzer';

describe('DependencyAnalyzer', () => {
  it('TEST-001: buildGraph 构建空图', () => {
    const analyzer = new DependencyAnalyzer();
    const graph = analyzer.buildGraph([]);

    expect(graph.nodes).toHaveLength(0);
    expect(graph.edges).toHaveLength(0);
  });

  it('TEST-002: buildGraph 构建单节点图', () => {
    const analyzer = new DependencyAnalyzer();
    const imports: ImportInfo[] = [
      { source: './utils', imports: ['helper'], isRelative: true },
    ];

    const graph = analyzer.buildGraph(imports);

    expect(graph.nodes).toContain('');
    expect(graph.nodes).toContain('./utils');
    expect(graph.edges).toHaveLength(1);
  });

  it('TEST-003: buildGraph 构建多节点图', () => {
    const analyzer = new DependencyAnalyzer();
    const imports: ImportInfo[] = [
      { source: './module-a', imports: ['funcA'], isRelative: true },
      { source: './module-b', imports: ['funcB'], isRelative: true },
      { source: './module-a', imports: ['funcC'], isRelative: true },
    ];

    const graph = analyzer.buildGraph(imports);

    expect(graph.nodes).toContain('./module-a');
    expect(graph.nodes).toContain('./module-b');
    expect(graph.edges).toHaveLength(2);
  });

  it('TEST-004: buildGraph 过滤非相对导入', () => {
    const analyzer = new DependencyAnalyzer();
    const imports: ImportInfo[] = [
      { source: 'lodash', imports: ['map'], isRelative: false },
      { source: './utils', imports: ['helper'], isRelative: true },
    ];

    const graph = analyzer.buildGraph(imports);

    expect(graph.nodes).not.toContain('lodash');
    expect(graph.nodes).toContain('./utils');
  });

  it('TEST-005: analyzeImports 分析单个文件', () => {
    const analyzer = new DependencyAnalyzer();
    const files = new Map<string, ParseResult>();

    files.set('src/index.ts', {
      filePath: 'src/index.ts',
      language: 'typescript',
      ast: null,
      symbols: [],
      imports: [
        { source: './utils', imports: ['helper'], isRelative: true },
        { source: 'lodash', imports: ['map'], isRelative: false },
      ],
    });

    const graph = analyzer.analyzeImports(files);

    expect(graph.nodes).toContain('src/index.ts');
    expect(graph.nodes).toContain('./utils');
    expect(graph.nodes).not.toContain('lodash');
  });

  it('TEST-006: analyzeImports 分析多个文件', () => {
    const analyzer = new DependencyAnalyzer();
    const files = new Map<string, ParseResult>();

    files.set('src/index.ts', {
      filePath: 'src/index.ts',
      language: 'typescript',
      ast: null,
      symbols: [],
      imports: [
        { source: './module-a', imports: ['funcA'], isRelative: true },
      ],
    });

    files.set('src/module-a.ts', {
      filePath: 'src/module-a.ts',
      language: 'typescript',
      ast: null,
      symbols: [],
      imports: [
        { source: './module-b', imports: ['funcB'], isRelative: true },
      ],
    });

    const graph = analyzer.analyzeImports(files);

    expect(graph.nodes).toContain('src/index.ts');
    expect(graph.nodes).toContain('src/module-a.ts');
    expect(graph.nodes).toContain('./module-b');
    expect(graph.edges).toHaveLength(2);
  });

  it('TEST-007: analyzeImports 处理空文件集', () => {
    const analyzer = new DependencyAnalyzer();
    const files = new Map<string, ParseResult>();

    const graph = analyzer.analyzeImports(files);

    expect(graph.nodes).toHaveLength(0);
    expect(graph.edges).toHaveLength(0);
  });

  it('TEST-008: findAffectedModules 查找直接受影响模块', () => {
    const analyzer = new DependencyAnalyzer();
    const graph: DependencyGraph = {
      nodes: ['src/index.ts', 'src/module-a.ts', 'src/module-b.ts'],
      edges: [
        { from: 'src/index.ts', to: 'src/module-a.ts' },
        { from: 'src/module-a.ts', to: 'src/module-b.ts' },
      ],
    };

    const affected = analyzer.findAffectedModules(graph, 'src/module-a.ts');

    expect(affected).toContain('src/index.ts');
    expect(affected).not.toContain('src/module-b.ts');
  });

  it('TEST-009: findAffectedModules 查找间接受影响模块', () => {
    const analyzer = new DependencyAnalyzer();
    const graph: DependencyGraph = {
      nodes: ['src/index.ts', 'src/module-a.ts', 'src/module-b.ts', 'src/module-c.ts'],
      edges: [
        { from: 'src/index.ts', to: 'src/module-a.ts' },
        { from: 'src/module-a.ts', to: 'src/module-b.ts' },
        { from: 'src/module-b.ts', to: 'src/module-c.ts' },
      ],
    };

    const affected = analyzer.findAffectedModules(graph, 'src/module-c.ts');

    expect(affected).toContain('src/module-b.ts');
    expect(affected).toContain('src/module-a.ts');
    expect(affected).toContain('src/index.ts');
  });

  it('TEST-010: findAffectedModules 修改根节点无受影响模块', () => {
    const analyzer = new DependencyAnalyzer();
    const graph: DependencyGraph = {
      nodes: ['src/index.ts', 'src/module-a.ts'],
      edges: [
        { from: 'src/index.ts', to: 'src/module-a.ts' },
      ],
    };

    const affected = analyzer.findAffectedModules(graph, 'src/index.ts');

    expect(affected).toHaveLength(0);
  });

  it('TEST-011: findAffectedModules 修改不存在的节点', () => {
    const analyzer = new DependencyAnalyzer();
    const graph: DependencyGraph = {
      nodes: ['src/index.ts', 'src/module-a.ts'],
      edges: [
        { from: 'src/index.ts', to: 'src/module-a.ts' },
      ],
    };

    const affected = analyzer.findAffectedModules(graph, 'src/non-existent.ts');

    expect(affected).toHaveLength(0);
  });

  it('TEST-012: findAffectedModules 处理循环依赖', () => {
    const analyzer = new DependencyAnalyzer();
    const graph: DependencyGraph = {
      nodes: ['src/module-a.ts', 'src/module-b.ts'],
      edges: [
        { from: 'src/module-a.ts', to: 'src/module-b.ts' },
        { from: 'src/module-b.ts', to: 'src/module-a.ts' },
      ],
    };

    const affected = analyzer.findAffectedModules(graph, 'src/module-a.ts');

    expect(affected).toContain('src/module-b.ts');
    expect(affected).toHaveLength(1);
  });

  it('TEST-013: findAffectedModules 处理孤立节点', () => {
    const analyzer = new DependencyAnalyzer();
    const graph: DependencyGraph = {
      nodes: ['src/module-a.ts', 'src/module-b.ts', 'src/module-c.ts'],
      edges: [
        { from: 'src/module-a.ts', to: 'src/module-b.ts' },
      ],
    };

    const affected = analyzer.findAffectedModules(graph, 'src/module-c.ts');

    expect(affected).toHaveLength(0);
  });

  it('TEST-014: buildGraph 去重重复边', () => {
    const analyzer = new DependencyAnalyzer();
    const imports: ImportInfo[] = [
      { source: './module-a', imports: ['funcA'], isRelative: true },
      { source: './module-a', imports: ['funcB'], isRelative: true },
    ];

    const graph = analyzer.buildGraph(imports);

    const edgesToModuleA = graph.edges.filter(e => e.to === './module-a');
    expect(edgesToModuleA).toHaveLength(1);
  });

  it('TEST-015: analyzeImports 处理无导入文件', () => {
    const analyzer = new DependencyAnalyzer();
    const files = new Map<string, ParseResult>();

    files.set('src/standalone.ts', {
      filePath: 'src/standalone.ts',
      language: 'typescript',
      ast: null,
      symbols: [],
      imports: [],
    });

    const graph = analyzer.analyzeImports(files);

    expect(graph.nodes).toContain('src/standalone.ts');
    expect(graph.edges).toHaveLength(0);
  });
});
