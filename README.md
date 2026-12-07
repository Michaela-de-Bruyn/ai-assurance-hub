# AI Assurance Hub | CapeConnect

A portfolio application for AI governance, information security risk and GRC assurance, built around the fictional CapeConnect (Pty) Ltd case study.

## Purpose

AI Assurance Hub demonstrates how an organisation can introduce governance around AI use cases and maintain a structured view of AI-related risks, controls, evidence, policies and remediation actions.

The project also explores process improvement and policy implementation for the responsible use of generative AI in business and technical workflows.

## MVP features

- AI use-case register with a structured intake form and search.
- Illustrative AI and information security risk register.
- Proposed control library with framework reference points.
- Evidence request tracker.
- Findings and remediation action register.
- Policies and standards workspace.
- Clear human-review boundaries and simulation labels.
- Browser-local persistence for AI use-case records.

## Framework references

- **ISO/IEC 42001:2023** — AI management systems.
- **NIST AI Risk Management Framework (AI RMF 1.0)** — AI risk management.
- **NIST Generative AI Profile (NIST AI 600-1)** — generative AI risk considerations.
- **ISO/IEC 27001:2022** — information security management.
- **South African POPIA** — protection of personal information.

A framework reference or control mapping does not, by itself, demonstrate compliance or certification. Specific clauses and controls must be verified against authoritative publications before formal use.

## Technology

- Next.js 16.5
- React 19
- TypeScript
- CSS
- GitHub for source control

## Project status and limitations

**Current status:** Interactive front-end prototype with browser-local persistence for the AI use-case register.

The AI use-case register saves changes in the browser's local storage, so records remain available after a page refresh in the same browser profile. This is local to that browser and device; it does not synchronise across users or devices. Clearing browser site data can remove these records.

Other registers still use illustrative static data. The application does not yet have a shared database, authentication, role-based access, document uploads or a live Claude/other model API connection. Do not enter real customer, employee, confidential or otherwise sensitive organisational information.

No AI-generated assessment, legal conclusion, compliance determination or risk rating is treated as authoritative. Any future AI-assisted output will require evidence traceability, human review and approval.

## Planned development stages

1. **Governance foundation:** AI Acceptable Use Policy, AI data-handling standard, roles and responsibilities, risk methodology and approval workflow.
2. **Assessment workflow:** structured use-case intake, risk assessment, control mapping and evidence requests.
3. **Process improvement:** current-state and future-state workflows, control checkpoints, ownership and implementation tracking.
4. **AI-assisted features:** controlled evidence summarisation and draft recommendations, with source references, prompt controls and mandatory human review.
5. **Shared persistence and access:** connect a managed database, then add authentication, role-based permissions, audit logging and secure deployment.

## Disclaimer

CapeConnect and all records in this application are fictional. This is an educational portfolio project, not a formal audit, legal opinion, POPIA compliance determination, ISO certification assessment or production GRC platform.
