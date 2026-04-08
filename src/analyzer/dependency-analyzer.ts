import type { ParseResult, ImportInfo } from '../detector/language-detector';

export interface DependencyGraph {
  nodes: string[];
  edges: { from: string; to: string }[];
}

interface Edge {
  from: string;
  to: string;
}

export class DependencyAnalyzer {
  private buildGraphFromEdges(edges: Edge[], isolatedNodes?: Set<string>): DependencyGraph {
    const nodeSet = new Set<string>();
    const edgeSet = new Set<string>();

    if (isolatedNodes) {
      isolatedNodes.forEach(node => nodeSet.add(node));
    }

    for (const edge of edges) {
      nodeSet.add(edge.from);
      nodeSet.add(edge.to);
      edgeSet.add(`${edge.from}->${edge.to}`);
    }

    const dedupedEdges: Edge[] = [];
    for (const edgeKey of edgeSet) {
      const [from, to] = edgeKey.split('->');
      dedupedEdges.push({ from, to });
    }

    return {
      nodes: Array.from(nodeSet),
      edges: dedupedEdges,
    };
  }

  buildGraph(imports: ImportInfo[]): DependencyGraph {
    const currentFile = '';
    const edges: Edge[] = [];

    for (const imp of imports) {
      if (!imp.isRelative) {
        continue;
      }
      edges.push({ from: currentFile, to: imp.source });
    }

    return this.buildGraphFromEdges(edges);
  }

  analyzeImports(files: Map<string, ParseResult>): DependencyGraph {
    const edges: Edge[] = [];
    const isolatedNodes = new Set<string>();

    for (const [filePath, parseResult] of files) {
      const hasRelativeImports = parseResult.imports.some(imp => imp.isRelative);
      if (!hasRelativeImports) {
        isolatedNodes.add(filePath);
      }

      for (const imp of parseResult.imports) {
        if (!imp.isRelative) {
          continue;
        }
        edges.push({ from: filePath, to: imp.source });
      }
    }

    return this.buildGraphFromEdges(edges, isolatedNodes);
  }

  findAffectedModules(graph: DependencyGraph, changedFile: string): string[] {
    const affected = new Set<string>();

    if (!graph.nodes.includes(changedFile)) {
      return [];
    }

    const reverseAdj = new Map<string, string[]>();
    for (const node of graph.nodes) {
      reverseAdj.set(node, []);
    }

    for (const edge of graph.edges) {
      if (!reverseAdj.has(edge.to)) {
        reverseAdj.set(edge.to, []);
      }
      reverseAdj.get(edge.to)!.push(edge.from);
    }

    const queue: string[] = [changedFile];
    const visited = new Set<string>();

    while (queue.length > 0) {
      const current = queue.shift()!;

      if (visited.has(current)) {
        continue;
      }
      visited.add(current);

      const dependents = reverseAdj.get(current) || [];
      for (const dependent of dependents) {
        if (!visited.has(dependent)) {
          affected.add(dependent);
          queue.push(dependent);
        }
      }
    }

    return Array.from(affected);
  }
}
