# Governance

## Risk Policy

High-risk docs must not be auto-written. They require explicit user confirmation tied to the current repository snapshot.

High-risk defaults include:

- `CLAUDE.md`
- `AGENTS.md`
- root architecture overview docs
- cross-module runbooks and governance docs

Low-risk docs may be auto-updated only when evidence confidence clears the configured threshold.

## Gap Classes

- `missing`
- `stale`
- `conflicting`
- `thin`
- `duplicated`

Each gap item must include:

- affected document paths
- supporting evidence
- confidence
- suggested action
- owning lane

## Write Rules

1. Never modify code.
2. Use `apply_patch` for direct document edits.
3. Keep changes minimal and repository-local in style and terminology.
4. Every change must be explainable from the evidence set.
5. If two child agents propose changes to one document, do not choose silently. Merge candidates or send them to review.

## Decision Rules

For each document:

1. Decide whether it is low-risk or high-risk.
2. Roll up document confidence from fact-level provenance.
3. If low-risk and confidence is sufficient, update the document directly.
4. If high-risk, pause and ask the user for approval instead of writing.
5. If confidence is too low, mark the document `explicitly-skipped-with-reason` and describe the missing evidence.

## High-Risk Approval Data

Before asking for approval, collect:

- target path
- proposal summary
- evidence references
- risk classification
- repository snapshot identifier or relevant file hashes

If the repository snapshot no longer matches when approval is attempted, refresh the analysis before writing.
