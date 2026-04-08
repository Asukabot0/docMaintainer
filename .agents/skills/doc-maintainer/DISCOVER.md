# Discover

The discover pass runs before any write decision.

## Objectives

- Identify languages and frameworks
- Identify entry points and executable scripts
- Identify configuration files, tests, and verification commands
- Identify module boundaries and major directories
- Identify existing documentation paths and ownership patterns

## Rules

1. Prefer `glob`, `grep`, and `read` over broad shell searches.
2. Record unknown or low-confidence facts instead of inventing them.
3. Parallelize aggressively for large or mixed-language repositories.

## Inventory Inputs

Each discovered doc candidate should contribute:

- path
- document type
- ownership surface
- risk hint
- likely module or directory scope
- whether it is cross-cutting
- freshness signal if detectable

## Coverage Rule

Every in-scope document discovered here must later become one of:

- `updated`
- `awaiting-approval`
- `explicitly-skipped-with-reason`
