---
name: tdd
description: Implement business behavior and bug fixes with acceptance tests and red-green-refactor evidence.
---
# TDD
Inspect existing tests and conventions. Start with acceptance scenarios and implement vertical slices. For new behavior or defects, write a meaningful test, execute it and confirm it fails for the intended reason, then implement the minimal correct change and rerun the same test. Refactor and run relevant regression tests. Business rules, permissions, money, state transitions and bugs require this discipline. Existing correct behavior may use a documented passing baseline. Never weaken tests, fabricate output or treat infrastructure failure as red evidence. Record commands, results and relevant revisions. No CLI required.
