# Knowledge Map

The knowledge map is the single fact layer for one run.

## Purpose

Link repository facts to the documents they justify so downstream writers do not infer from memory.

## Required Links

- modules to entry points
- modules to dependencies
- scripts to documented usage
- documents to the repository areas they describe
- low-confidence areas to missing evidence

## Fact Schema

Each fact should carry at least:

- `subject`
- `claim`
- `source`
- `confidence`
- `scope`
- `provenance`

## Confidence Model

Use this default model unless the repository defines a stronger one:

- `high`: direct evidence from code, config, or active docs with matching paths and commands
- `medium`: strong indirect evidence with one minor ambiguity
- `low`: incomplete, stale, or conflicting evidence

Document-level write decisions roll up from these fact-level confidences.
