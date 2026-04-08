# Doc Maintainer

Automated documentation generator for codebases.

## Features

- **Quick Scan**: Analyze project structure in under 30 seconds
- **Multi-format Support**: Generate README, API docs, Architecture docs, and Design docs
- **Incremental Updates**: Only regenerate affected documentation sections
- **Progressive Disclosure**: Interactive step-by-step documentation generation
- **Multi-language Support**: Python, JavaScript/TypeScript, Go, Java, Rust

## Installation

```bash
npm install
npm run build
```

## Usage

### CLI

```bash
# Generate all documentation
npx ts-node src/index.ts /path/to/project

# With options
npx ts-node src/index.ts /path/to/project --doc-type readme --output-dir ./docs
```

### Programmatic

```typescript
import { scan } from './scanner/scanner.js';
import { generate as generateReadme } from './generators/readme/readme-generator.js';

// Scan project
const overview = scan('./my-project', {
  timeout: 30000,
  onProgress: (progress) => console.log(progress.percentage + '%')
});

// Generate README
const readme = generateReadme(overview, {});
console.log(readme);
```

## Project Structure

```
src/
├── scanner/          # Project scanning
├── detector/         # Language detection
├── parser/           # Code parsing
├── generators/       # Documentation generators
│   ├── readme/
│   ├── api/
│   ├── architecture/
│   └── design/
├── fingerprint/      # File fingerprinting for incremental updates
├── dependency/       # Dependency analysis
├── interaction/      # User interaction management
├── merger/           # Document merging
└── io/               # File I/O operations
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- Use TypeScript for all new code
- Follow existing code style and conventions
- Write tests for all new features
- Run `npm test` before submitting PR

## License

MIT
