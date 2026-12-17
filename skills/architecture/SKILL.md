---
name: architecture
description: Design technical architecture, data models, API contracts and consequential engineering decisions.
---
# Architecture
Inspect project constraints and existing stack. Design only affected boundaries, data flow, schema migrations, API contracts, security, performance and deployment implications. Record consequential tradeoffs as ADRs. Prefer contract-first and backward-compatible changes. Schema and migrations remain physical truth; generate derived artifacts where possible. Seek explicit authorization for destructive, production, costly or major architecture changes. Prefer authorized DBX MCP and Netcatty MCP for inspection; production and unknown environments are read-only by default. No CLI required.
