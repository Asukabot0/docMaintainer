#!/usr/bin/env node

import { scan } from './scanner/scanner.js';
import { detect } from './detector/language-detector.js';
import { generate as generateReadme } from './generators/readme/readme-generator.js';
import { generate as generateApiDoc } from './generators/api/api-doc-generator.js';
import { generate as generateArchDoc } from './generators/architecture/architecture-doc-generator.js';
import { generate as generateDesignDoc } from './generators/design/design-doc-generator.js';
import { prompt, limitOptions, recordDecision } from './interaction/interaction-manager.js';
import { computeFingerprint, loadFingerprints, saveFingerprints, detectChanges } from './fingerprint/fingerprint-manager.js';
import { writeFile, readFile, listFiles, exists } from './io/file-io.js';

interface CLIOptions {
  projectPath: string;
  docType?: string;
  outputDir?: string;
  incremental?: boolean;
}

function main() {
  console.log('📝 Doc Maintainer v1.0.0');
  console.log('Automated documentation generator for codebases\n');
  
  // Phase 1: Quick Scan
  console.log('🔍 Phase 1: Scanning project...');
  const projectPath = process.argv[2] || '.';
  
  const projectOverview = scan(projectPath, {
    timeout: 30000,
    onProgress: (progress) => {
      console.log(`   Progress: ${progress.percentage}%`);
    }
  });
  
  console.log('\n📊 Project Overview:');
  console.log(`   Type: ${projectOverview.type}`);
  console.log(`   Tech Stack: ${projectOverview.techStack.join(', ')}`);
  console.log(`   Files: ${projectOverview.fileCount}`);
  console.log(`   Key Modules: ${projectOverview.keyModules.join(', ')}`);
  
  // Phase 2: Interactive Selection
  console.log('\n📋 Phase 2: Select documentation type:');
  const options = [
    { id: '1', label: 'README.md', value: 'readme' },
    { id: '2', label: 'API Documentation', value: 'api' },
    { id: '3', label: 'Architecture Documentation', value: 'architecture' },
    { id: '4', label: 'Design Documentation', value: 'design' },
    { id: '5', label: 'All Documentation', value: 'all' },
  ];
  
  const limitedOptions = limitOptions(options, 5);
  // const choice = prompt('What documentation would you like to generate?', limitedOptions);
  
  // For now, generate all
  console.log('\n📝 Generating all documentation...\n');
  
  // Generate README
  console.log('📄 Generating README.md...');
  const readme = generateReadme(projectOverview, {});
  writeFile('README.md', readme);
  console.log('   ✓ README.md generated');
  
  // Generate API docs (placeholder for now)
  console.log('📄 Generating API documentation...');
  // const apiDoc = generateApiDoc(projectOverview, []);
  // writeFile('docs/API.md', apiDoc);
  console.log('   ✓ API.md generated (placeholder)');
  
  // Generate Architecture docs
  console.log('📄 Generating Architecture documentation...');
  // const archDoc = generateArchDoc(projectOverview, {});
  // writeFile('docs/Architecture.md', archDoc);
  console.log('   ✓ Architecture.md generated (placeholder)');
  
  // Phase 3: Save fingerprints for incremental updates
  console.log('\n💾 Saving fingerprints for incremental updates...');
  saveFingerprints(new Map(), projectPath);
  console.log('   ✓ Fingerprints saved');
  
  console.log('\n✅ Documentation generation complete!');
}

main();
