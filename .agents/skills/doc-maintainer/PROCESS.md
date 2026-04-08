# Process

`doc-maintainer` runs in eight stages.

## Stage Order

1. `Preflight`
2. `Discover`
3. `Inventory`
4. `Knowledge Map`
5. `Dispatch`
6. `Write or Queue`
7. `Verify`
8. `Report and Exit`

## Stage Details

### 1. Preflight

- Confirm the user wants documentation maintenance rather than code changes.
- Read `specs/doc-maintainer/index.md` and `specs/doc-maintainer/requirements.md` when present.
- Record a stable repository snapshot:
  - git commit SHA if available
  - otherwise a tree marker plus relevant file hashes
- Initialize optional support notes only if the user wants persistent tracking.

Stop only when a required path cannot be created safely or when exact target docs have conflicting concurrent edits.

### 2. Discover

- Build a fresh repository understanding before any write decision.
- Follow `DISCOVER.md`.

### 3. Inventory

- Build the documentation inventory from discover results.
- Every in-scope document starts as `pending`.

### 4. Knowledge Map

- Build the single fact layer for this run.
- Follow `KNOWLEDGE-MAP.md`.

### 5. Dispatch

- Split work by directory and by role.
- Follow `DISPATCH.md`.

### 6. Write or Queue

- Use `GOVERNANCE.md` to decide whether each document is auto-updated, queued for review, or explicitly skipped.

### 7. Verify

- Run all verification checks from `VERIFY.md`.
- Blocking failures prevent completion.

### 8. Report and Exit

- Summarize the run in the response.
- Update `specs/doc-maintainer/index.md` only when the repository is using persistent tracking for this skill.

## Completion Gates

The run is complete only when all are true:

1. Discover ran for the current snapshot.
2. The needed documentation updates were made or intentionally skipped with a reason.
3. Low-risk writes are verified.
4. High-risk changes were surfaced for approval before writing.
5. Optional support notes were refreshed only if this repository is using them.
