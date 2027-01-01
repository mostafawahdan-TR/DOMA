# Threat Model Template

For each project/module record:
- Assets and data classes
- Actors and trust boundaries
- Entry points and exposed interfaces
- Authentication and authorization assumptions
- Abuse cases and attacker capabilities
- Threats: XSS/HTML injection, CSRF, SSRF, path traversal, unsafe deserialization, malicious files, prompt/tool injection, secret leakage, privilege escalation, account takeover, resource exhaustion, supply-chain compromise
- Existing controls and exact code evidence
- Residual risk and severity
- Mitigations and test cases
- Detection, incident response and recovery
- Reviewer, date and accepted owner decision

Do not claim a threat is mitigated solely because a control is planned or a UI warning exists. High-severity unresolved issues block release.
