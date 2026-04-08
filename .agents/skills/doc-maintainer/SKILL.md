---
name: doc-maintainer
description: Multi-agent documentation maintainer that scans repositories, updates low-risk docs, and queues high-risk changes for review
triggers:
  - doc-maintainer
  - docs
  - documentation
  - maintain-docs
argument-hint: "[path] [focus]"
---

# /doc-maintainer

> **[Execution confirmation]** If this skill was loaded by keyword rather than explicit user intent, ask for confirmation before making documentation changes.

This skill maintains repository documentation by dispatching many child agents, building a repository-backed knowledge map, updating low-risk documents, and queuing high-risk document proposals for review.

This is the structured final version. Keep the execution-critical entrypoint here, but load sibling protocol files with the `read` tool instead of relying on path-based sub-skill loading.

Default behavior is lightweight: scan the repository, update documentation, and ask for confirmation on high-risk docs. Do not create extra machine-readable run artifacts unless the user explicitly asks for them or the repository already uses them.

## Protocol Files

Read these files from the same directory when running the skill:

- `PROCESS.md`: run order, stage transitions, and completion gates
- `DISCOVER.md`: repository profiling and documentation inventory rules
- `KNOWLEDGE-MAP.md`: fact schema, provenance, and confidence rules
- `DISPATCH.md`: directory shards, role lanes, fan-out, dedup, and ownership rules
- `GOVERNANCE.md`: write policy, risk tiers, review queue, and skip rules
- `VERIFY.md`: minimum checks, blocking failures, and run report requirements
- `ARTIFACTS.md`: optional lightweight record-keeping guidance

If one of these files is missing, stop and report the missing path before changing documentation.

## Core Contract

1. Maintain project documentation only.
2. Never modify business code or non-documentation project files.
3. Optional support notes may be written under `specs/doc-maintainer/**` only when the user wants persistent tracking.
4. Every run begins with a discover pass before any write decision.
5. Every in-scope document must end in exactly one terminal state:
   - `updated`
   - `awaiting-approval`
   - `explicitly-skipped-with-reason`

## In-Scope Documentation

- Root docs such as `README*`, onboarding docs, contributor docs, runbooks
- Guardrail docs such as `CLAUDE.md`, `AGENTS.md`, and repository-local workflow docs
- Architecture and module docs under `docs/**` or equivalent project paths
- Progress and maintenance docs that describe how the repository should be worked on

## Out of Scope by Default

- Business code and tests, except reading them as evidence
- Third-party vendored docs
- Archived snapshots or frozen historical notes
- External package documentation unless the user opts in
- Optional support notes under `specs/doc-maintainer/**` unless the user asks to maintain them too

## Entrypoint Workflow

1. Read `specs/doc-maintainer/index.md` and `specs/doc-maintainer/requirements.md` if they exist.
2. Read the protocol files listed above.
3. Run the stages in `PROCESS.md` order.
4. Use `DISCOVER.md` and `KNOWLEDGE-MAP.md` before any write decision.
5. Use `DISPATCH.md` when splitting work across many child agents.
6. Use `GOVERNANCE.md` for update, review-queue, and skip decisions.
7. Use `VERIFY.md` before calling the run complete.
8. Update target documentation directly. Only write optional support notes from `ARTIFACTS.md` when the user wants persistent tracking.

## Failure Handling

Pause and ask the user when:
- a high-risk document needs approval
- repository changes invalidate the snapshot for queued proposals
- two incompatible interpretations remain after evidence review
- the repository lacks enough evidence to safely update a critical document

Otherwise, continue end-to-end through scanning, writing, verification, and reporting.

## Completion Standard

The skill run is complete only when all of the following are true:

1. The discover pass ran for the current snapshot.
2. The necessary target documentation was updated or explicitly left unchanged for a stated reason.
3. Low-risk writes are verified.
4. High-risk changes were approved or surfaced to the user for approval.
5. If optional support notes are in use, they reflect the latest progress and open issues.
