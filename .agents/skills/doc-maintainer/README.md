# doc-maintainer

This skill maintains repository documentation by combining a discover-first pass, code-backed fact extraction, many child agents, and governance-aware document updates.

## Files

- `SKILL.md`: runnable skill contract and execution stages
- `README.md`: short maintenance guide for the skill itself
- `ARTIFACTS.md`: optional support-note guidance when persistent tracking is wanted

## Design Notes

- Keep the execution-critical logic in `SKILL.md` so the skill remains loadable even when path-based sub-skill loading is unavailable.
- Treat `specs/doc-maintainer/index.md` as optional persistent tracking, not a default requirement.
- Prefer extending the knowledge-map and verification sections before adding more orchestration layers.

## Maintenance Rules

- Preserve the boundary that this skill only updates documentation.
- Keep high-risk review behavior snapshot-safe.
- If the skill grows too large, split reference material first and keep `SKILL.md` self-sufficient.
