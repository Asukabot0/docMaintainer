# Doc Maintainer Skill Discovery

## Status
- Phase: discover finalized
- Progress: directions approved, MVP approved, requirement lock approved, completeness reviewed, critic review folded in, supervisor alignment corrected, skill implementation started
- Current decision: build a full OMC/Codex skill that starts with a discover pass and only updates documentation
- Governance default: low-risk docs auto-update, high-risk docs require confirmation against a frozen repository snapshot

## Product Goal
Create a reusable skill that dispatches many sub-agents to scan a repository, build a code-backed knowledge map, update project documentation, and govern high-risk document changes through review gates.

## Scope
- Maintain all project documentation, including `README`, `CLAUDE.md`, `AGENTS.md`, `docs/**`, architecture docs, module docs, runbooks, and progress docs
- Never modify business code
- Support both directory-based and role-based task sharding
- Leave evidence, review queues, and progress records after each run

## Coverage Contract
- Every targeted document must end each run as `updated`, `awaiting-approval`, or `explicitly-skipped-with-reason`
- Optional support notes under `specs/doc-maintainer/**` are not required for normal runs
- Third-party vendored docs, archived snapshots, and external package docs are out of scope unless explicitly opted in

## Approved Direction
- Base capability: autonomous documentation maintenance factory
- Foundation: repository knowledge map as the single fact layer
- Governance: freshness, priority, risk tier, and review policy for each document class

## Plan
1. Define the skill contract and runtime artifacts
2. Implement repository profiling and document inventory lanes
3. Implement knowledge map generation
4. Implement work-item planner for directory and role sharding
5. Implement document writer lanes with governance rules
6. Implement verification and review-queue generation
7. Add run report and progress tracking outputs

## Finalized Decisions
- Each run begins with a discover pass before any write decisions are made
- High fan-out child-agent execution is allowed, and concurrency must be configurable by the orchestrator
- High-risk review queue items are bound to a repository snapshot; stale approvals require refresh or partial rescan
- Confidence is tracked per fact and rolled up per document before auto-write is allowed
- Cross-cutting documents such as root `README` and architecture overviews are assigned to a governance-owned global writer lane instead of a directory writer lane

## Review Outcome
- Completeness verdict: acceptable after clarifying artifact boundaries, snapshot safety, confidence schema, and coverage rules
- Critic verdict: initially blocked on spec conflicts, resolved by scoping runtime artifacts, adding snapshot invalidation, and defining ownership and verification floors
- Supervisor verdict: aligned after making discover-first execution, high fan-out orchestration, and full-document coverage explicit

## Current Problems
- The repository is currently empty, so the skill must be designed from first principles instead of integrating into an existing framework
- The injected `discover` skill references `commands/discover/dispatch-protocol.md`, but it is not available as a loadable local skill in this environment
- Multi-agent conflict resolution still needs an implementation design, although the ownership and candidate-merge rules are now fixed at the spec level
- The current Codex session does not hot-reload newly added skills into the `skill` tool's available list, so same-session name-based loading could not be verified end-to-end

## Research Questions
- What is the smallest reliable fact schema for the knowledge map across mixed-language repositories?
- How should high-risk documents be identified beyond fixed filenames such as `CLAUDE.md` and `AGENTS.md`?
- Should review queues be grouped by document, by module, or by governance severity?
- How should stale progress notes be pruned to avoid documentation entropy over long-running projects?

## Output Artifacts
- `specs/doc-maintainer/requirements.md`
- Optional persistent note: `specs/doc-maintainer/index.md`
- Structured machine-readable artifacts are now optional rather than required

## Implementation Progress
- Created global skill directory: `~/.agents/skills/doc-maintainer/`
- Refactored the skill into the final structured form: main `SKILL.md` plus protocol files for process, discover, knowledge map, dispatch, governance, and verification
- Added maintenance docs: `~/.agents/skills/doc-maintainer/README.md` and `ARTIFACTS.md`
- Attempted same-session load through the `skill` tool; the file exists and frontmatter is valid, but the current session did not discover newly added skills
- Mirrored the same skill into the repository at `.agents/skills/doc-maintainer/` so it can be versioned with the project
- The structured final form avoids path-based sub-skill loading by having `SKILL.md` instruct the runner to read sibling protocol files directly
- Simplified the design so the default mode just maintains documentation and reports progress in chat; structured support artifacts are optional
- Added an `MIT` license before publishing the repository publicly on GitHub

## Discover Exit
- Discover can end once the implementation follows this spec, or once a later revision supersedes these requirements through the same review flow
