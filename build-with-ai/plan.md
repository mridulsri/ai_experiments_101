# Daily Family Expenditure App Architecture Plan

## 1. Objective
Build a daily family expenditure management app with:
- Frontend: Vue 3 + TypeScript
- Backend: Node.js + TypeScript
- Database: PostgreSQL

The architecture should support fast MVP delivery and scale to multi-household usage with strong security, observability, and maintainability.

## 2. High-Level Architecture
- Client application (Vue 3 Quasar Dev SPA)
- API service (Node.js TypeScript REST API)
- Relational database (PostgreSQL)
- Optional cache and background processing (Redis + workers)

### 2.1 Context Flow
1. User performs actions in web app.
2. Frontend calls typed API client.
3. API validates request and enforces authorization.
4. Services execute business rules and persist data.
5. Reporting endpoints aggregate data for dashboard and monthly summaries.

## 3. Monorepo Structure
Use a monorepo to share TypeScript contracts and tooling.

```text
build-with-ai/
  apps/
		web/                # Vue 3 + Vite + TypeScript
		api/                # Node.js + TypeScript API
  packages/
		shared-types/       # DTOs, API contracts, shared enums
		shared-config/      # tsconfig/eslint/prettier presets
  infra/
		docker/             # local compose files
		scripts/            # setup, seed, backup scripts
  docs/
		adr/                # architecture decision records
  plan.md
```

## 4. Frontend Architecture (Vue 3 + TypeScript)

### 4.1 Stack
- Vue 3 with Composition API
- Vite
- Vue Router
- Pinia
- Vue Query for server-state caching
- Zod or Yup for form schema validation

### 4.2 Feature Modules
- auth
- households
- expenses
- categories
- budgets
- reports
- settings

### 4.3 UI and State Principles
- Separate UI state (filters, modals) from server state.
- Use optimistic updates only for low-risk operations and rollback on failure.
- Keep currency and date formatting locale-aware.
- Implement route guards for authenticated and household-scoped views.

## 5. Backend Architecture (Node.js + TypeScript)

### 5.1 Stack
- Node.js LTS
- Fastify (recommended) or Express
- Zod request/response validation
- Prisma ORM
- PostgreSQL driver and migrations

### 5.2 Layered Design
- Routes/Controllers: HTTP boundary and schema validation
- Services: business rules and orchestration
- Repositories: data access
- Domain models: shared entities and value rules

### 5.3 Core Modules
- Auth Module
- Household Module
- Expense Module
- Budget Module
- Report Module
- Audit Module

### 5.4 API Standards
- REST + OpenAPI specification
- Typed client generation for frontend
- Standard error format with error codes and correlation IDs
- Pagination and filtering for list endpoints

## 6. Data Model (Core Entities)
- User
- Household
- Membership (User <-> Household with role)
- Expense
- Category
- Budget
- RecurrenceRule
- Attachment
- AuditLog

### 6.1 Data Rules
- Store money in minor units (for example cents) to avoid floating-point issues.
- Persist timestamps in UTC; convert to local timezone in presentation layer.
- Enforce household-level row ownership in all transactional tables.
- Use soft delete for user-facing entities and immutable audit records for traceability.

## 7. Security and Access Control
- JWT access + refresh token architecture
- Role-based access per household: owner, editor, viewer
- Password hashing with bcrypt or argon2
- Refresh token rotation and session invalidation
- Rate limiting and brute-force protection on auth routes
- Strict CORS and secure headers
- Input sanitization and schema validation at API edge

## 8. Observability and Operations
- Structured application logs (JSON)
- Health endpoints: liveness and readiness
- Metrics: request latency, error rate, DB latency
- Trace hooks for major request paths
- Audit logging for sensitive actions (role change, delete, export)

## 9. Performance and Scaling Roadmap

### 9.1 MVP Performance Baseline
- API p95 under 300ms for core expense endpoints
- Initial dashboard load under 2.5s on average broadband
- Indexed query paths for common filters (date, category, household)

### 9.2 Scale Enhancements
- Redis for caching hot report queries
- Background workers for recurring expense generation and notifications
- Read replicas for report-heavy workloads
- CDN for static assets and attachment delivery

## 10. CI/CD and Environment Strategy
- Environments: local, dev, staging, production
- CI checks: lint, format, typecheck, unit tests, integration tests, build
- Migration checks in pipeline before deployment
- Deployment gates: staging smoke tests and rollback strategy
- Secrets management through environment-specific secret store

## 11. Testing Strategy
- Unit tests for services and utility logic
- Integration tests for API + DB flows
- Contract tests for API schema stability
- End-to-end tests for primary user journeys
- Security tests for auth and authorization boundaries
- Backup/restore drill validation

## 12. Phased Delivery Plan
1. Foundation
   - Monorepo setup, tooling, base CI, auth skeleton
2. Core MVP
   - Household, expense CRUD, categories, dashboard summary
3. Budget and Reporting
   - Budget rules, monthly reports, category trends
4. Recurring and Automation
   - Recurring expense engine and scheduled jobs
5. Hardening
   - Security improvements, observability, backup/restore drills
6. Scale Readiness
   - Cache strategy, performance tuning, selective read scaling

## 13. Key Architecture Decisions
- Use contract-first API with OpenAPI and generated TypeScript client.
- Use PostgreSQL as source of truth for transactional consistency.
- Keep business rules in service layer, not in route handlers.
- Use monorepo to reduce drift and improve developer velocity.

## 14. Out of Scope for Initial MVP
- Native mobile app
- External bank account integrations
- Enterprise SSO
- Advanced invoicing and tax automation

## 15. Success Criteria
- Families can record daily expenses in under 10 seconds per entry.
- Monthly spending view is accurate and timezone-consistent.
- Role-based permissions prevent cross-household access.
- System meets baseline reliability and performance targets in staging.

## 16. Detailed Implementation Plan

### 16.1 Phase 0: Project Bootstrap (Week 1)
Goal: establish developer velocity and a stable baseline.

Scope:
- Initialize monorepo workspaces for web, api, and shared packages.
- Set up TypeScript project references and shared lint/format rules.
- Configure local stack with PostgreSQL via Docker.
- Configure CI for lint, typecheck, unit test, and build.

Deliverables:
- Running web and API apps with health endpoint.
- First migration and seed script.
- CI pipeline passing on main branch.

Exit Criteria:
- One command bootstraps local environment.
- Pull request checks block failing builds.

### 16.2 Phase 1: Authentication and Household Foundation (Week 2)
Goal: establish secure identity and tenant boundaries.

Scope:
- Implement signup, login, refresh token, logout.
- Implement household creation and membership invitation flow.
- Enforce role-based access with owner/editor/viewer policies.

Deliverables:
- Auth API and guarded frontend routes.
- Household context selector in UI.
- Access control middleware with unit tests.

Exit Criteria:
- User cannot access household data without membership.
- Refresh token rotation and revocation verified.

### 16.3 Phase 2: Expense Management MVP (Weeks 3-4)
Goal: deliver the core daily entry experience.

Scope:
- Expense CRUD with category assignment and notes.
- Daily and monthly listing with filtering and pagination.
- Currency-safe input and minor-unit conversion utilities.

Deliverables:
- Expense entry form optimized for quick capture.
- Expense list and detail views.
- API idempotency for create operation.

Exit Criteria:
- Median create-expense operation under 2 seconds end-to-end.
- No floating-point drift in persisted amounts.

### 16.4 Phase 3: Budgets and Reporting (Weeks 5-6)
Goal: convert raw transactions into actionable insights.

Scope:
- Monthly category budget creation and tracking.
- Reporting endpoints for trend, category split, and over-budget alerts.
- Dashboard cards for month-to-date summary.

Deliverables:
- Budget module in API and frontend.
- Reporting charts and downloadable monthly summary.
- Query index tuning for report endpoints.

Exit Criteria:
- Report endpoints meet p95 target under expected load.
- Budget progress calculations match validation fixtures.

### 16.5 Phase 4: Recurring Expenses and Background Jobs (Week 7)
Goal: reduce manual work with automation.

Scope:
- Recurrence rule CRUD (daily/weekly/monthly patterns).
- Scheduled worker for future expense generation.
- Idempotent job processing and failure retry policy.

Deliverables:
- Recurring expense scheduler job.
- Job status logging and dead-letter handling strategy.

Exit Criteria:
- Recurring runs do not create duplicates.
- Failed jobs are observable and recoverable.

### 16.6 Phase 5: Hardening and Production Readiness (Weeks 8-9)
Goal: move from feature completeness to operational reliability.

Scope:
- Security hardening, rate limits, secret management.
- Observability stack: logs, metrics, traces, alerts.
- Backup, restore, and disaster drill.

Deliverables:
- Security checklist completed.
- Alert dashboard for API and DB health.
- Verified restore runbook.

Exit Criteria:
- Staging sign-off with zero critical security findings.
- Backup restore executed successfully in rehearsal.

## 17. Module Breakdown and Ownership

### 17.1 Frontend Modules
- Auth Module
   - Responsibilities: login, session refresh, route guards.
   - Key interfaces: AuthStore, TokenService, GuardPolicy.
- Household Module
   - Responsibilities: household switching, member management.
   - Key interfaces: HouseholdStore, MembershipApiClient.
- Expense Module
   - Responsibilities: expense entry/edit/delete/list/filter.
   - Key interfaces: ExpenseFormModel, ExpenseApiClient.
- Budget Module
   - Responsibilities: monthly budgets, progress bars, alerts.
   - Key interfaces: BudgetStore, BudgetApiClient.
- Report Module
   - Responsibilities: trend charts, category distribution, exports.
   - Key interfaces: ReportQueryModel, ReportApiClient.

### 17.2 Backend Modules
- Auth Service
   - Responsibilities: credential validation, token lifecycle.
   - Data dependencies: User, SessionToken.
- Household Service
   - Responsibilities: household creation, membership/role controls.
   - Data dependencies: Household, Membership.
- Expense Service
   - Responsibilities: transaction-safe CRUD and validation.
   - Data dependencies: Expense, Category.
- Budget Service
   - Responsibilities: budget policy and threshold checks.
   - Data dependencies: Budget, Expense aggregates.
- Report Service
   - Responsibilities: grouped summaries and time-window analytics.
   - Data dependencies: materialized query patterns on Expense.
- Audit Service
   - Responsibilities: immutable security/event trails.
   - Data dependencies: AuditLog.

### 17.3 Shared Packages
- shared-types
   - API request/response DTOs, enums, and error contracts.
- shared-config
   - Base tsconfig, eslint, prettier presets for all apps.

## 18. Key Technical Decisions with Rationale

### 18.1 API Style: REST + OpenAPI
Decision:
- Use REST endpoints with OpenAPI source-of-truth and generated TypeScript clients.

Why:
- Strong compatibility with browser caching, tooling, and API governance.
- Prevents contract drift between frontend and backend.

Tradeoff:
- Requires disciplined schema versioning and release checks.

### 18.2 Runtime Framework: Fastify over Express
Decision:
- Use Fastify for better type support and performance profile.

Why:
- Faster serialization path and robust plugin architecture.

Tradeoff:
- Slightly smaller ecosystem familiarity in some teams.

### 18.3 ORM and Migrations: Prisma
Decision:
- Use Prisma for typed data access and migration management.

Why:
- Strong TypeScript ergonomics and predictable schema evolution.

Tradeoff:
- Complex analytical queries may require raw SQL paths.

### 18.4 State Management: Pinia + Query Cache
Decision:
- Use Pinia for client state and query library for server state.

Why:
- Clear separation avoids stale-cache and duplication issues.

Tradeoff:
- Team must follow strict state ownership conventions.

### 18.5 Money and Time Handling
Decision:
- Store monetary values in minor units and timestamps in UTC.

Why:
- Avoids floating precision errors and timezone boundary defects.

Tradeoff:
- Requires careful conversion utilities at boundaries.

## 19. Potential Challenges and Solutions

### 19.1 Multi-Household Data Leakage Risk
Challenge:
- Queries can accidentally return records across households.

Solution:
- Enforce household_id predicates in repositories.
- Add integration tests that assert isolation on each list/detail endpoint.
- Add audit alerts for suspicious cross-tenant access attempts.

### 19.2 Currency Precision Defects
Challenge:
- Floating-point math causes incorrect totals and reports.

Solution:
- Use integer minor units in DB and API contracts.
- Centralize conversion utilities and disallow direct float persistence.
- Add fixture-based arithmetic tests for edge amounts.

### 19.3 Timezone Boundary Errors in Daily Reports
Challenge:
- Expenses near midnight appear in wrong daily buckets.

Solution:
- Persist UTC timestamps and compute report windows using household timezone.
- Add tests for daylight-saving transitions and month boundaries.

### 19.4 Contract Drift Between Frontend and Backend
Challenge:
- UI expects fields that API does not return (or vice versa).

Solution:
- Generate client SDK from OpenAPI on every CI run.
- Fail CI if generated artifacts differ from committed state.

### 19.5 Concurrency and Duplicate Expense Creation
Challenge:
- Retry behavior can create duplicate entries.

Solution:
- Add idempotency key support to create-expense endpoint.
- Use unique constraints and transaction checks.

### 19.6 Reporting Query Performance Degradation
Challenge:
- Monthly reports become slow as data grows.

Solution:
- Add targeted indexes for household/date/category filters.
- Introduce cached aggregates and background precomputation.
- Monitor query plans and regressions in staging.

### 19.7 Operational Blind Spots in Production
Challenge:
- Incidents are hard to diagnose without telemetry.

Solution:
- Ship structured logs, latency/error metrics, and traces from day one.
- Define service-level alerts tied to p95 and error-budget burn.

### 19.8 Secret and Token Mismanagement
Challenge:
- Leaked tokens or hardcoded secrets create security exposure.

Solution:
- Centralize secret management and rotate credentials periodically.
- Enforce short-lived access tokens and refresh token rotation.
- Block secret patterns with pre-commit and CI scanning.

## 20. Recommended Execution Order for Teams
- Team A (Platform): monorepo, CI/CD, infra, observability baseline.
- Team B (Backend): auth, household, expense, budget, report services.
- Team C (Frontend): auth UX, expense workflows, dashboard and reports.
- Team D (Quality): test harness, contract tests, performance and security validation.

Parallelization Strategy:
- Start Team A immediately.
- Team B and Team C work in parallel once OpenAPI contracts are stubbed.
- Team D starts with contract and integration scaffolding in Phase 1 and expands in each phase.

## 21. Sprint-by-Sprint Backlog (User Stories + Acceptance Criteria)

Planning Assumption:
- 2-week sprints with one integrated release candidate at the end of each sprint.

### Sprint 1: Platform Foundation and Project Setup
Sprint Goal:
- Enable development teams to build and test features in a stable monorepo baseline.

User Stories:
1. As a developer, I want a monorepo with web, api, and shared packages so that teams can work in parallel with consistent tooling.
   Acceptance Criteria:
   - Repository contains apps/web, apps/api, packages/shared-types, and packages/shared-config.
   - Running install and build succeeds from repository root.
   - Type checking runs across all workspaces using a single command.
2. As a developer, I want local PostgreSQL and startup scripts so that I can run the full stack locally.
   Acceptance Criteria:
   - Docker compose starts database successfully.
   - API connects to local DB and health endpoint returns healthy status.
   - Seed command inserts baseline household, categories, and test user.
3. As an engineering lead, I want CI checks on pull requests so that unstable code does not merge.
   Acceptance Criteria:
   - Pull request pipeline runs lint, typecheck, unit tests, and build.
   - Pipeline fails when any check fails.
   - Merge to main requires successful pipeline completion.

### Sprint 2: Authentication and Household Access Control
Sprint Goal:
- Deliver secure login and enforce household-level authorization.

User Stories:
1. As a family member, I want to sign up and log in so that I can access my account securely.
   Acceptance Criteria:
   - User can register with email and password.
   - Password is stored using strong hashing.
   - User receives access token and refresh token on successful login.
2. As a logged-in user, I want token refresh and logout so that my session is secure and controllable.
   Acceptance Criteria:
   - Expired access token can be renewed using valid refresh token.
   - Logout invalidates current refresh token.
   - Reuse of revoked refresh token is rejected and logged.
3. As a household owner, I want to create a household and invite members so that we can track shared expenses.
   Acceptance Criteria:
   - Owner can create household and assign name/timezone/currency.
   - Owner can invite members with role owner, editor, or viewer.
   - Non-members cannot access household endpoints.

### Sprint 3: Core Expense Capture MVP
Sprint Goal:
- Deliver fast daily expense entry and retrieval workflows.

User Stories:
1. As a user, I want to add a daily expense with category and note so that I can track spending quickly.
   Acceptance Criteria:
   - Expense create endpoint validates amount, date, and category.
   - Amount is persisted in minor units.
   - Expense appears in UI list immediately after save.
2. As a user, I want to edit and delete my household expenses so that data stays accurate.
   Acceptance Criteria:
   - Editor and owner roles can edit/delete expenses.
   - Viewer role is blocked from write operations.
   - Changes are captured in audit log entries.
3. As a user, I want to filter expense lists by date and category so that I can find records quickly.
   Acceptance Criteria:
   - List endpoint supports date range and category filters.
   - Pagination is available for large result sets.
   - Filtered results are scoped to active household only.

### Sprint 4: Budgets and Reporting Insights
Sprint Goal:
- Provide spending visibility against monthly goals.

User Stories:
1. As a household owner, I want to set monthly category budgets so that we can control spending.
   Acceptance Criteria:
   - Owner can create, update, and delete monthly category budgets.
   - Budget period is validated against month boundaries.
   - Budget data is visible to all household members.
2. As a user, I want a dashboard summary so that I can see month-to-date spending at a glance.
   Acceptance Criteria:
   - Dashboard shows total spend, budget utilization, and top categories.
   - Values match backend aggregation outputs.
   - Page load for dashboard meets defined performance baseline.
3. As a user, I want monthly trend reports so that I can identify spending patterns.
   Acceptance Criteria:
   - Report endpoint returns monthly totals and category breakdown.
   - Charts render correctly for at least 12 months of sample data.
   - Report query is indexed and meets p95 latency target in staging.

### Sprint 5: Recurring Expenses and Automation
Sprint Goal:
- Reduce manual entry through scheduled recurring transactions.

User Stories:
1. As a user, I want to create recurring expense rules so that repeated costs are auto-generated.
   Acceptance Criteria:
   - User can create daily, weekly, and monthly recurrence rules.
   - Rule supports start date and optional end date.
   - Invalid recurrence combinations are rejected with clear errors.
2. As a system operator, I want recurring jobs to be idempotent so that duplicates are prevented.
   Acceptance Criteria:
   - Job re-run for same schedule window does not create duplicate expenses.
   - Processing failures trigger retry policy.
   - Unrecoverable failures are recorded for operator review.
3. As a user, I want visibility into generated recurring expenses so that I can trust automation.
   Acceptance Criteria:
   - Generated expenses are marked with recurrence metadata.
   - User can trace generated expense back to recurrence rule.
   - Audit log records automatic creation events.

### Sprint 6: Security, Reliability, and Production Readiness
Sprint Goal:
- Prepare the system for production rollout with operational controls.

User Stories:
1. As a security reviewer, I want hardened API boundaries so that common attack vectors are mitigated.
   Acceptance Criteria:
   - Rate limiting is applied to auth and write-heavy endpoints.
   - Secure headers and strict CORS policies are enabled.
   - Secret scanning is active in CI.
2. As an operator, I want observability dashboards so that incidents can be detected quickly.
   Acceptance Criteria:
   - Logs include correlation IDs for request tracing.
   - Metrics include request latency, error rate, and DB latency.
   - Alerts are configured for SLO breaches.
3. As a product owner, I want tested backup and restore procedures so that data loss risk is controlled.
   Acceptance Criteria:
   - Scheduled backups run successfully in staging.
   - Restore drill recreates usable environment from backup.
   - Runbook documents steps, owners, and recovery time targets.

## 22. Backlog Management Rules

Prioritization:
- Priority 1: authentication, household isolation, expense CRUD.
- Priority 2: budgets and reporting.
- Priority 3: recurring automation, observability enhancements.

Definition of Ready:
- Story has clear business value and technical scope.
- API contract impacts are documented.
- Acceptance criteria are testable.

Definition of Done:
- Code merged with passing CI checks.
- Tests added or updated (unit/integration/e2e as applicable).
- Observability, audit, and documentation updated where relevant.

Carryover Policy:
- Unfinished stories are re-estimated in sprint planning.
- Root cause of carryover is captured (scope, dependency, or quality issue).

## 23. Suggested Initial Story Point Envelope
- Sprint 1: 20-24 points (platform heavy).
- Sprint 2: 22-26 points (auth and RBAC complexity).
- Sprint 3: 24-28 points (core product value).
- Sprint 4: 22-26 points (aggregation and UI insights).
- Sprint 5: 18-22 points (job orchestration and idempotency).
- Sprint 6: 20-24 points (hardening and release readiness).

## 24. Review Findings and Refinements

Finding 1 (High):
- The current database plan is strong for MVP but does not define a concrete read/write scaling path beyond generic read replicas.

Refinement:
- Introduce a scalable data architecture with connection pooling, read-model optimization, outbox-driven async processing, and lifecycle partitioning.

Finding 2 (High):
- Authentication controls are listed at policy level but are not sufficiently specific on token theft resistance, key rotation, session controls, and incident response hooks.

Refinement:
- Define a defense-in-depth auth module with rotating token families, asymmetric signing keys, hardened cookie/token transport, and anomaly-driven revocation.

Finding 3 (Medium):
- Plan does not clearly tie data/auth refinements back to sprint execution and acceptance gates.

Refinement:
- Add explicit sprint tasks and measurable acceptance criteria for database scalability and auth hardening.

## 25. Refined Database Layer Architecture (Scalable Approach)

### 25.1 Target Topology
- Primary PostgreSQL node for transactional writes.
- One or more read replicas for reporting and dashboard read workloads.
- Connection pooling layer (PgBouncer) between API and database.
- Redis for short-lived cache of expensive aggregated read models.

### 25.2 Data Access Pattern
- Keep command writes on normalized transactional tables.
- Build query-optimized read models for reporting endpoints.
- Use a CQRS-lite split:
   - Write path: Expense, Budget, Membership transactional consistency.
   - Read path: materialized summary tables/views for dashboard and trend reports.

### 25.3 Partitioning and Storage Lifecycle
- Start with logical partitioning strategy by household_id and month for high-growth tables.
- Add native PostgreSQL partitioning for Expense and AuditLog once thresholds are reached.
- Define data retention tiers:
   - Hot data: recent 12 months in primary fast storage.
   - Warm data: older partitions compressed/optimized.
   - Cold archive: export snapshots for long-term compliance where required.

### 25.4 Reporting Scalability Strategy
- Precompute recurring aggregates using scheduled jobs:
   - Daily household totals
   - Monthly category totals
   - Budget utilization snapshots
- Route heavy report reads to replicas or cached read models.
- Use selective cache invalidation on expense mutations by household and month scope.

### 25.5 Consistency and Reliability Controls
- Use DB transactions for all multi-entity mutations.
- Use idempotency keys for create-expense and recurrence generation.
- Use optimistic concurrency controls on updates (version field or updated_at guard).
- Use Outbox pattern for reliable event publication (audit, notifications, cache invalidation).

### 25.6 Migration and Zero-Downtime Policy
- Forward-only migrations with expand-and-contract approach:
   1. Expand schema with backward-compatible columns/tables.
   2. Deploy dual-write or backfill jobs.
   3. Cut over reads/writes.
   4. Remove deprecated schema in later release.
- Add migration checks in CI and pre-deploy safety verification.

### 25.7 Prisma Usage Boundaries
- Keep Prisma for most transactional CRUD and schema evolution.
- Use reviewed raw SQL for complex analytical queries and performance-critical report paths.
- Keep query plans and indexes versioned with migration scripts.

### 25.8 Scale Triggers and Upgrade Path
- Trigger A: API p95 > 300ms on report endpoints for two consecutive releases.
   - Action: move reports to precomputed read models + cache.
- Trigger B: DB CPU > 70% sustained during peak window.
   - Action: add read replica and shift report traffic.
- Trigger C: Expense table growth impacts maintenance windows.
   - Action: enable partitioning and archival lifecycle tasks.

## 26. Authentication Module Security Deep Dive

### 26.1 Identity and Credential Security
- Password policy:
   - Minimum length and banned-password checks.
   - Argon2id hashing with calibrated memory/time cost.
- Email verification required before full write privileges.
- Password reset with one-time, short-lived, hashed reset tokens.

### 26.2 Token and Session Architecture
- Access token:
   - Lifetime 5-15 minutes.
   - Signed with asymmetric keys (EdDSA or RS256).
   - Contains minimum claims: sub, household scope, roles, jti, exp.
- Refresh token:
   - Opaque random token, stored hashed in DB.
   - Rotated on every refresh (token family model).
   - Reuse detection revokes entire token family and active sessions for that device context.

### 26.3 Key Management and Rotation
- Maintain active and previous signing keys with key identifier support.
- Publish verification keys through internal JWKS-style endpoint for service validation.
- Rotate keys on schedule and immediately on incident response events.
- Keep private keys in managed secret store, never in repository or static config.

### 26.4 Transport and Client Storage Security
- Prefer secure, HTTP-only, same-site cookies for refresh tokens.
- If SPA bearer model is used, keep refresh token out of local storage and use hardened storage strategy.
- Enforce TLS and HSTS in all non-local environments.
- CSRF protection required when cookies are used for auth flows.

### 26.5 Authorization Hardening
- Combine RBAC with resource-level checks:
   - Role grants baseline permission.
   - Household membership and resource ownership checks enforce scope.
- Deny by default for all protected endpoints.
- Add policy tests for each endpoint and role matrix.

### 26.6 Abuse and Threat Mitigations
- Progressive rate limiting and temporary account lock on repeated login failures.
- IP and device fingerprint anomaly checks for suspicious session behavior.
- Step-up verification for sensitive actions:
   - role changes
   - export/delete operations
   - password/email updates

### 26.7 Audit, Monitoring, and Incident Response
- Audit events:
   - login success/failure
   - refresh token reuse detection
   - password reset requests and completion
   - role escalation and membership changes
- Security alerts:
   - unusual failed-login spikes
   - token reuse incidents
   - cross-household authorization denials anomaly
- Incident runbook:
   - revoke token families
   - rotate keys
   - force re-authentication wave

### 26.8 Authentication Acceptance Criteria Addendum
- Token reuse detection test proves family-wide revocation.
- Key rotation test validates old token verification grace period and new token issuance.
- Authorization matrix tests pass for owner/editor/viewer across all protected routes.
- CSRF and rate-limit protections are validated in staging security test suite.

## 27. Sprint Backlog Adjustments for Refinements

Sprint 2 Additions:
- Add story: As a security reviewer, I want token family rotation and reuse detection so that session hijack attempts are contained.
   - Acceptance Criteria:
      - Refresh token is rotated on every refresh.
      - Reused refresh token triggers family revocation.
      - Security event is logged with correlation context.
- Add story: As an operator, I want signing key rotation support so that compromised keys can be replaced safely.
   - Acceptance Criteria:
      - Tokens include key identifier.
      - New keys can issue tokens without downtime.
      - Previous key verification window is configurable.

Sprint 4 Additions:
- Add story: As a system operator, I want precomputed report aggregates so that dashboard performance remains stable as data grows.
   - Acceptance Criteria:
      - Daily and monthly aggregate jobs run on schedule.
      - Dashboard reads from aggregate model.
      - Aggregate freshness window is measurable and monitored.

Sprint 6 Additions:
- Add story: As a platform engineer, I want connection pooling and read replica routing so that high read load does not degrade writes.
   - Acceptance Criteria:
      - API uses pooled DB connections.
      - Report read paths can be routed to replica.
      - Failover behavior is documented and tested.
- Add story: As a security lead, I want auth incident response automation so that compromised sessions can be terminated quickly.
   - Acceptance Criteria:
      - Admin action can revoke token families for a user.
      - Emergency key rotation procedure is rehearsed.
      - Forced re-authentication workflow is validated in staging.

## 28. Team Execution Plan with Estimates and Dependencies

Estimation Scale:
- 1 point: small task (few hours)
- 2 points: small-medium (up to 1 day)
- 3 points: medium (1-2 days)
- 5 points: complex (2-4 days)
- 8 points: large, multi-part task

Dependency Notation:
- FS = finish-to-start (blocked until dependency completed)
- SS = start-to-start (can start in parallel after kickoff alignment)

### 28.1 Team A - Platform and Infrastructure

Sprint 1:
- A1.1 Monorepo workspace bootstrapping (apps + packages) - 5 pts
   - Dependencies: none
- A1.2 Shared TS/ESLint/Prettier configs with CI wiring - 3 pts
   - Dependencies: A1.1 (FS)
- A1.3 Local Docker stack for API + PostgreSQL + Redis - 5 pts
   - Dependencies: A1.1 (FS)
- A1.4 CI pipeline with lint/typecheck/test/build gates - 5 pts
   - Dependencies: A1.2 (FS)

Sprint 4:
- A4.1 Scheduled job runner foundation for aggregate builders - 5 pts
   - Dependencies: A1.3 (FS), B3.2 (FS)

Sprint 6:
- A6.1 PgBouncer integration and connection pool tuning - 5 pts
   - Dependencies: A1.3 (FS)
- A6.2 Read replica routing strategy (report paths) - 5 pts
   - Dependencies: A6.1 (FS), B4.2 (FS)
- A6.3 Backup automation + restore drill orchestration - 5 pts
   - Dependencies: A1.3 (FS)
- A6.4 Security secret scanning and dependency vulnerability gates - 3 pts
   - Dependencies: A1.4 (FS)

### 28.2 Team B - Backend Services and Data Layer

Sprint 1:
- B1.1 Prisma schema baseline (User, Household, Membership, Expense, Category) - 5 pts
   - Dependencies: A1.3 (FS)
- B1.2 Migration pipeline and seed data scripts - 3 pts
   - Dependencies: B1.1 (FS)
- B1.3 Base API module scaffold + OpenAPI starter contracts - 3 pts
   - Dependencies: A1.1 (FS)

Sprint 2:
- B2.1 Auth signup/login/logout/refresh endpoints - 5 pts
   - Dependencies: B1.1 (FS), B1.3 (FS)
- B2.2 Token family rotation + refresh reuse detection - 8 pts
   - Dependencies: B2.1 (FS)
- B2.3 Asymmetric JWT signing with key identifier and rotation support - 5 pts
   - Dependencies: B2.1 (SS)
- B2.4 RBAC + resource-level authorization middleware matrix - 5 pts
   - Dependencies: B2.1 (FS)
- B2.5 Auth audit events and anomaly flags - 3 pts
   - Dependencies: B2.2 (SS), B2.4 (SS)

Sprint 3:
- B3.1 Expense CRUD with idempotency keys and transaction boundaries - 8 pts
   - Dependencies: B2.4 (FS)
- B3.2 Expense query filters with index-backed pagination - 5 pts
   - Dependencies: B3.1 (SS), B1.1 (FS)
- B3.3 Outbox table and publisher for audit/cache invalidation events - 5 pts
   - Dependencies: B3.1 (SS)

Sprint 4:
- B4.1 Budget APIs and budget utilization calculations - 5 pts
   - Dependencies: B3.1 (FS)
- B4.2 Report APIs from precomputed read models - 8 pts
   - Dependencies: B3.2 (FS), A4.1 (SS)
- B4.3 Aggregate builders (daily totals, monthly category totals) - 5 pts
   - Dependencies: B3.2 (FS), A4.1 (FS)

Sprint 5:
- B5.1 Recurrence rule APIs and validation engine - 5 pts
   - Dependencies: B3.1 (FS)
- B5.2 Recurring generation worker with idempotent processing - 8 pts
   - Dependencies: B5.1 (FS), B3.3 (SS)

Sprint 6:
- B6.1 Replica-aware query routing in repository layer - 5 pts
   - Dependencies: A6.2 (FS), B4.2 (FS)
- B6.2 Partitioning rollout plan for Expense and AuditLog tables - 5 pts
   - Dependencies: B3.2 (FS)
- B6.3 Auth incident admin actions (revoke families, force re-auth) - 5 pts
   - Dependencies: B2.2 (FS), B2.3 (FS)

### 28.3 Team C - Frontend Application

Sprint 1:
- C1.1 Vue app shell, router skeleton, layout system - 3 pts
   - Dependencies: A1.1 (FS)
- C1.2 API client generation integration from OpenAPI - 3 pts
   - Dependencies: B1.3 (FS)

Sprint 2:
- C2.1 Auth UX (register, login, refresh-aware session handling) - 5 pts
   - Dependencies: B2.1 (SS)
- C2.2 Household onboarding and member management screens - 5 pts
   - Dependencies: B2.4 (SS)
- C2.3 Route guards by role and household scope - 3 pts
   - Dependencies: C2.1 (FS), B2.4 (FS)

Sprint 3:
- C3.1 Expense create/edit form with validation and fast-entry UX - 5 pts
   - Dependencies: B3.1 (SS)
- C3.2 Expense list, filtering, pagination, and optimistic updates - 5 pts
   - Dependencies: B3.2 (SS)
- C3.3 Audit-aware UI feedback for protected actions - 2 pts
   - Dependencies: B3.3 (SS)

Sprint 4:
- C4.1 Budget setup and tracking views - 5 pts
   - Dependencies: B4.1 (SS)
- C4.2 Dashboard and trend charts from aggregate report endpoints - 5 pts
   - Dependencies: B4.2 (FS)

Sprint 5:
- C5.1 Recurring rule management UI - 5 pts
   - Dependencies: B5.1 (SS)
- C5.2 Recurring expense lineage indicators in transaction list - 3 pts
   - Dependencies: B5.2 (SS)

Sprint 6:
- C6.1 Security UX improvements (session expiry prompts, forced re-login flow) - 3 pts
   - Dependencies: B6.3 (SS)
- C6.2 Performance optimizations (route-level code splitting, cache policy tuning) - 3 pts
   - Dependencies: C4.2 (FS)

### 28.4 Team D - Quality, Security, and Reliability

Sprint 1:
- D1.1 Test harness setup (unit, integration, e2e skeleton) - 5 pts
   - Dependencies: A1.4 (SS), B1.3 (SS), C1.1 (SS)
- D1.2 Contract test automation against OpenAPI snapshots - 3 pts
   - Dependencies: B1.3 (FS)

Sprint 2:
- D2.1 Auth security test suite (token rotation, reuse detection, RBAC matrix) - 8 pts
   - Dependencies: B2.2 (SS), B2.4 (SS)
- D2.2 Rate-limit and abuse scenario test pack - 3 pts
   - Dependencies: B2.1 (FS)

Sprint 3:
- D3.1 Expense correctness tests (money precision, timezone edge cases) - 5 pts
   - Dependencies: B3.1 (SS), B3.2 (SS)

Sprint 4:
- D4.1 Reporting performance regression suite and p95 checks - 5 pts
   - Dependencies: B4.2 (SS)

Sprint 5:
- D5.1 Recurrence idempotency and retry behavior tests - 5 pts
   - Dependencies: B5.2 (SS)

Sprint 6:
- D6.1 Backup/restore drill validation and RTO evidence capture - 5 pts
   - Dependencies: A6.3 (FS)
- D6.2 Auth incident response rehearsal (key rotation + forced re-auth) - 5 pts
   - Dependencies: B6.3 (SS), A6.4 (SS)

### 28.5 Critical Path (Must-Hit Sequence)
1. A1.1 -> A1.3 -> B1.1 -> B2.1 -> B2.4 -> B3.1 -> B4.2 -> C4.2
2. B2.1 -> B2.2 -> D2.1 -> B6.3 -> D6.2
3. A6.1 -> A6.2 -> B6.1 -> D4.1

### 28.6 Capacity and Risk Buffer Guidance
- Reserve 15% sprint capacity for integration defects and dependency slippage.
- Reserve 10% sprint capacity for security and performance regressions.
- Do not start Sprint 4 report commitments until B3.2 query-index checks pass in staging.
- Do not close Sprint 6 until D6.1 and D6.2 evidence is archived in release notes.
