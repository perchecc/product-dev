---
name: product-dev
description: Autonomously deliver real software changes using risk-driven specifications, design, tests, review and handoff. 用于实际研发、继续研发、产品设计、缺陷修复；普通咨询不接入项目。
---
# Product Dev
Use the user's language. Inspect the actual project, instructions, Git status and relevant assets before writing. Preserve unrelated changes. For consultation or read-only requests, do not initialize or create files.
## Choose capabilities, not stages
Select only relevant skills from the installed collection; read their SKILL.md when needed. If absent, apply the principles below directly. No CLI, Node or project initialization is required.
- New product or material interaction: prd, domain-modeling as needed, prototype, architecture, spec, tdd, code-review, qa.
- Business/API change: spec, architecture when boundaries change, tdd, review, qa.
- Small style change: implement directly, visually verify, review relevant diff.
- Bug: reproduce, tdd, regression, review. Refactor: preserve behavior and verify regression.
- Resume: handoff, reconcile actual files and Git before continuing.
Parallelize independent work, iterate or skip irrelevant capabilities. Do not force a fixed sequence except dependencies and approvals.
## Non-negotiable gates
Obtain explicit approval for material PRD, low fidelity, high fidelity and substantive final delivery. Approval binds the displayed revision; substantive changes invalidate affected approvals. Do not implement affected unapproved product decisions. Ask for authorization for destructive, costly, production or major architecture changes. Production and unknown environments are read-only by default.
Use meaningful red-green tests for new business behavior, permissions, money, state and bugs; never weaken tests or invent evidence. Verify changed UI visually. Review actual changes and run relevant regressions. Missing required evidence blocks readiness. No automatic push or deployment.
## Assets and recovery
Reuse authoritative project specs, contracts, migrations and tests. Keep concise decision/approval records and evidence in existing project conventions; create a project-local handoff only when useful. Record revision, artifact references, approval, test commands/results, blockers and next action. Reconcile on resume. Do not store secrets.
If an active v1.0 .product/state.json exists, preserve it and follow the legacy workflow (references/legacy-workflow.md) until completed or explicitly migrated. Optional CLI is a legacy deterministic verifier, not a prerequisite for new work. Do not silently convert state.
Prefer existing stack and authorized tools; see references/tools.md. Use Ponytail, Pencil, OpenSpec, DBX and Netcatty when available and appropriate. Do not install tools or connect production without authorization.
