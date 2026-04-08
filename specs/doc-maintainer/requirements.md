# Requirement Lock

## Invariants
- INV-001: The skill must never modify business code or non-documentation project files. Optional support notes under `specs/doc-maintainer/**` are allowed only when the user explicitly wants persistent tracking.
- INV-002: Every documentation change must reference an evidence source from repository facts, existing docs, or generated knowledge-map entries.
- INV-003: The knowledge map is the single fact layer for generated documentation updates during one run.
- INV-004: High-risk documents must never be auto-written without an explicit confirmation step.
- INV-005: One run must maintain progress, plan, current problems, and deeper research questions in a single canonical record.
- INV-006: Verification must run after document updates before the run can be marked complete.
- INV-007: Each run must begin with a discover pass before scheduling any document writes.
- INV-008: Every in-scope document must finish the run in exactly one terminal state: `updated`, `awaiting-approval`, or `explicitly-skipped-with-reason`.

## Functional Requirements
- REQ-001: The skill shall profile the repository and identify languages, frameworks, entry points, scripts, tests, configuration files, and module boundaries.
- REQ-001-AC-1: A profiling pass produces a structured summary that downstream agents can consume without rescanning unchanged inputs.
- REQ-001-AC-2: The profiling pass records unknown or low-confidence areas instead of inventing facts.
- REQ-001-AC-3: Profiling records fact provenance and confidence at a granularity fine enough to justify later write decisions.

- REQ-002: The skill shall inventory all documentation files in the repository and classify them by type, ownership surface, and governance risk.
- REQ-002-AC-1: Root docs, rule docs, architecture docs, module docs, runbooks, progress docs, and `docs/**` content are classified.
- REQ-002-AC-2: Files such as `CLAUDE.md` and `AGENTS.md` are marked high-risk by default.
- REQ-002-AC-3: Optional support notes, archived snapshots, and third-party vendored docs are excluded from maintenance scope by default unless explicitly opted in.

- REQ-003: The skill shall build a repository knowledge map that links modules, entry points, dependencies, interfaces, scripts, and related documents.
- REQ-003-AC-1: The map exists as reusable run state and is only materialized to a file when explicitly requested.
- REQ-003-AC-2: Documentation updates in the same run reference this map instead of inferring facts independently.
- REQ-003-AC-3: Each knowledge-map fact stores provenance and confidence so that downstream lanes can trace why a statement is believed.

- REQ-004: The skill shall create work items using both directory-based and role-based sharding.
- REQ-004-AC-1: Directory shards isolate local repository context.
- REQ-004-AC-2: Role shards separate scanning, mapping, analysis, writing, governance, and verification responsibilities.
- REQ-004-AC-3: The orchestrator can merge results from many child agents into a single run state.
- REQ-004-AC-4: The orchestrator supports configurable high fan-out execution, batching, retry, and deduplication for large repositories.
- REQ-004-AC-5: Cross-cutting documents are assigned to a global writer lane instead of any directory writer lane.

- REQ-005: The skill shall detect documentation gaps, stale claims, missing coverage, and contradictions between code facts and existing docs.
- REQ-005-AC-1: Gaps are categorized as missing, stale, conflicting, thin, or duplicated.
- REQ-005-AC-2: Each gap record contains affected documents, supporting evidence, and a suggested action.

- REQ-006: The skill shall update low-risk documentation automatically when evidence confidence is sufficient.
- REQ-006-AC-1: Auto-updated docs include a concise change rationale in the result summary.
- REQ-006-AC-2: The skill refuses to update when evidence confidence is below the configured threshold.
- REQ-006-AC-3: Confidence is rolled up from fact-level provenance into a document-level write decision.

- REQ-007: The skill shall surface high-risk documentation changes for confirmation instead of direct writes.
- REQ-007-AC-1: The confirmation request includes the target file, reason, evidence, proposed diff summary, and risk classification.
- REQ-007-AC-2: A later confirmation step can approve, reject, or request rewrite without rerunning the whole scan only when the repository snapshot still matches the proposal.
- REQ-007-AC-3: Approval data stores a repository snapshot identifier and relevant file hashes.
- REQ-007-AC-4: If the snapshot no longer matches, the proposal is marked stale and requires refresh or partial rescan before approval.

- REQ-008: The skill shall keep the user informed of progress for each run.
- REQ-008-AC-1: By default, progress is reported in chat.
- REQ-008-AC-2: If the repository opts into persistent tracking, one canonical record may be updated to reduce entropy.

- REQ-009: The skill shall verify documentation after updates using the knowledge map and document inventory.
- REQ-009-AC-1: Verification reports unresolved conflicts and low-confidence areas.
- REQ-009-AC-2: A run cannot be marked complete while blocking verification failures remain.
- REQ-009-AC-3: Verification must at minimum check fact-to-doc consistency, referenced path existence, referenced script existence, and unresolved ownership conflicts.
- REQ-009-AC-4: Blocking failures include stale high-risk approvals, missing evidence for changed claims, and orphaned in-scope documents with no terminal state.

- REQ-010: The skill shall produce a human-readable result summary.
- REQ-010-AC-1: The summary reports touched docs, high-risk changes needing approval, remaining risks, and suggested follow-up.
- REQ-010-AC-2: Machine-readable artifacts are optional and only created when explicitly requested.

## Governance Rules
- GOV-001: Evidence from code and repository structure overrides stale prose in old documentation.
- GOV-002: A document may only have one owning writer lane in a single run.
- GOV-003: Concurrent agent output for the same document must be merged as candidates, never blindly overwritten.
- GOV-004: Style and terminology should be normalized from repository-local guidance before writing.
- GOV-005: Progress metadata should be centralized and old transient notes should be pruned or folded into the canonical record.
- GOV-006: Global documents that summarize multiple directories are owned by a governance-managed global writer lane.
- GOV-007: High-risk governance must not silently skip maintenance; it must at least produce a reviewable proposal.

## Challenge Items
- COST-001: Full-framework delivery increases initial implementation cost and orchestration complexity.
- COST-002: Knowledge-map quality directly controls downstream document quality, so extraction accuracy is a critical dependency.
- COST-003: Governance and confirmation flows reduce accidental damage but also slow fully automatic operation.

## Regression Guards
- SCENARIO-001: When the repository contains no documentation, the skill still creates an inventory and records missing-doc gaps without fabricating content.
- SCENARIO-002: When two child agents propose different updates for one document, the run places the document into candidate review instead of choosing silently.
- SCENARIO-003: When a high-risk file is outdated, the skill asks for approval rather than writing directly.
- SCENARIO-004: When profiling confidence is low for a module, generated docs must include uncertainty instead of asserting unsupported claims.

## Approval State
- Layer 2 approved by user
- Layer 3 approved by user
- Completeness review resolved
- Critic review resolved by spec updates
- Supervisor alignment review resolved by spec updates
