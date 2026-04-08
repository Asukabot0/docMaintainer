# Dispatch

Use both directory-based and role-based sharding.

## Directory Shards

- localize context for modules or major folders
- isolate evidence gathering and local document gaps

## Role Lanes

- `orchestrator`
- `scanner`
- `mapper`
- `gap-analyzer`
- `writer`
- `reviewer`
- `governor`
- `verifier`

## Planning Rules

1. High fan-out child-agent execution is allowed and should be configurable.
2. Batch large repositories instead of spawning unbounded work at once.
3. Deduplicate repeated findings before write phases.
4. A document may only have one owning writer lane in a single run.
5. Cross-cutting docs such as root `README` and architecture overviews belong to a governance-managed global writer lane.

## Good Child-Agent Tasks

- scan one major directory and summarize modules and docs
- inspect one documentation class such as runbooks or architecture docs
- compare one module's code facts against its local docs
- draft low-risk updates for one ownership surface
- review high-risk proposal evidence without writing

Do not create child agents for trivial repositories when inline analysis is faster and equally reliable.
