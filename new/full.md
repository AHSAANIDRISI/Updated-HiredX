# Why write the system flow by analyzing the website

Documenting the system flow turns an implicit product into an explicit, shared understanding. It captures how users move through the app, what data is read/written, which rules apply, and how each screen supports business outcomes. For teams, it reduces ambiguity, speeds onboarding, and de‑risks handoffs across design, engineering, QA, and stakeholders.

## Benefits
- Alignment: shared mental model for Students, TPOs, Recruiters, and engineering.
- Scope control: prevents gaps and gold‑plating; clarifies must‑haves vs nice‑to‑haves.
- Traceability: maps UI → use cases → APIs → data → analytics/KPIs.
- Testability: enables scenario, acceptance, and regression test plans.
- Onboarding/Compliance: aids audits, accessibility reviews, and incident response.

## When to write it
- Before major features, integrations, or rewrites
- After rapid UI iteration to consolidate learnings into stable flows
- When onboarding new team members or vendors

## How to write it (from a running site)
1. Inventory pages/routes and entry points (nav, deep links, emails).
2. For each page, list user intents, actions, validations, and outcomes.
3. Map data inputs/outputs: where data comes from, where it’s stored, who can change it.
4. Identify states/edges: empty, loading, success, failure, permissions.
5. Define rules and side effects (async jobs, notifications, audits, analytics events).
6. Capture cross‑cutting concerns: auth, roles, accessibility, performance, errors.
7. Validate with stakeholders; convert to tickets and test cases.

## Deliverables
- User flows (diagrams), sequence/activity diagrams
- State charts for key features
- CRUD/Data flow map (sources, sinks, transformations)
- Roles/permissions matrix
- Event/telemetry plan and success metrics

## Example: HiredX system flow (from the site)
- Student: Upload Resume → AI Scan → Suggestions → Training → Mock Interview → Matches → Applications → Interviews → Offer
- TPO: Upload Notices/Materials → Verify → Publish to Student Dashboard → Track Cohorts/Offers → Export Reports
- Recruiter: Post Job → Screen Applications → Schedule Interviews → Feedback → Offers
- Messaging and Job Fair connect stakeholders across these flows; Admin/AI validate and enrich data.

## Data & integrations (illustrative)
- Entities: Student, Resume, Skill, JD, Company, Notice, Drive, Application, Interview, Offer
- Integrations: Video (YouTube), Storage (resumes), Email/Notifications, Analytics, Error tracking

## KPIs to attach to flows
- Conversion per step (upload → scan → apply), time‑to‑offer, placement rate, offer acceptance, cohort coverage, recruiter SLA

## Risks & mitigations
- Ambiguity: review flows with domain owners
- Data privacy: define PII handling, retention, access controls
- Performance: set budgets for page weight, API latency; add fallback states

## Next steps for HiredX
- Turn flows into epics/issues; link to UI and API specs
- Derive acceptance tests and monitoring from each flow
- Keep this doc versioned; update after each release
