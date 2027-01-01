# Agent Handoff Protocol

Every handoff names the recipient in the first line and includes:
- Objective and bounded scope
- Repository, exact branch and starting commit
- Files/modules in scope and out of scope
- Source references and required evidence
- Constraints and approval gates
- Exact deliverables and report format
- What is already done versus merely planned
- How to report inability, blockers or missing access

Agents must not infer authorization from a task assignment. Never share secrets in chat/issues. Never claim receipt or execution without a GitHub event, tool result or agent report. Avoid duplicate work by checking issue/PR state and recent commits before starting.
