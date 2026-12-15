# Software Maintenance Plan (SMP) — SecondHelping

| Document Metadata | Details |
| :--- | :--- |
| **Document ID** | `SH-SMP-001` |
| **Standard Compliance** | IEEE Std 1219 / ISO/IEC 14764 (*Software Engineering — Software Life Cycle Processes — Maintenance*) |
| **System Name** | SecondHelping — Campus Dining Surplus Rescue & Redistribution Platform |
| **Baseline Version** | `v1.0.0` (December 2026) |
| **Document Status** | Baseline Approved for Handoff & Operations |

---

## 1. Introduction

### 1.1 Purpose

This Software Maintenance Plan (SMP) establishes the governance, technical processes, organizational responsibilities, and operational procedures required to maintain **SecondHelping** after initial release (`v1.0.0`). It ensures that post-deployment modifications preserve system reliability, data integrity, security, and alignment with evolving campus dining requirements.

### 1.2 Scope

This plan governs all production software artifacts, infrastructure configurations, data assets, and living documentation within the SecondHelping repository:

* **Web Application & API Layer (`app/`):** Next.js App Router pages, Server Actions (`app/actions.ts`, `app/auth-actions.ts`, `app/forecast-actions.ts`), and REST endpoints (`app/api/`).
* **Core Domain & Business Logic (`lib/`):** Order lifecycle state machines, surplus forecasting engines, dynamic pricing rules, rescue routing algorithms, role-based access scoping, and AI grounding pipelines.
* **Persistence & Database Layer (`prisma/`):** PostgreSQL schema definitions (`prisma/schema.prisma`), Prisma 7 runtime configuration (`prisma7.config.ts`), versioned SQL migrations (`prisma/migrations/`), and seed scripts (`prisma/seed.ts`).
* **Scheduled Automation & Auxiliary Services:** Background scheduler daemon (`cron.js`), local LLM integration (`lib/ollama.ts`), and Python meal image classification script (`app/scripts/classify_meal.py`).
* **Verification & Living Documentation (`tests/`, `docs/`, `bughunt/`):** Unit, integration, end-to-end (E2E), and LLM evaluation suites alongside the SRS (`docs/SRS.md`), SAD (`docs/SAD.md`), ERD diagrams (`docs/database/`), and bug hunt reports (`bughunt/RELATORIO.md`).

### 1.3 Definitions, Acronyms, and Standards

* **IEEE Std 1219 / ISO/IEC 14764:** International standards defining the software maintenance lifecycle, maintenance categories, and Modification Request (MR) workflows.
* **MR (Modification Request):** Any formal request to alter code, configuration, schema, or documentation, categorized into one of four standard maintenance types:
  1. **Corrective Maintenance:** Reactive modification performed after delivery to correct discovered faults (logic bugs, race conditions, UI defects).
  2. **Adaptive Maintenance:** Modification performed to keep the software usable in a changed or changing environment (runtime upgrades, dependency patches, external API/LLM updates).
  3. **Perfective Maintenance:** Modification performed to improve performance, usability, or maintainability without altering core functional requirements (forecast weight tuning, UI responsiveness).
  4. **Preventive Maintenance:** Modification performed to detect and correct latent faults before they become operational failures (refactoring, test coverage expansion, automated data retention).
* **SLA (Service Level Agreement):** Maximum target resolution times based on defect severity.

---

## 2. System Baseline & Configuration Items

Maintainers must treat the following repository components as controlled Configuration Items (CIs). Any modification to a CI requires version control tracking and regression verification.

| CI Identifier | Repository Path(s) | Functional Responsibility | Critical Dependencies |
| :--- | :--- | :--- | :--- |
| **CI-01: Core UI & Portals** | `app/page.tsx`, `app/student/`, `app/merchant/`, `app/admin/`, `app/orders/`, `app/impact/`, `app/forecast/`, `app/pay/[ref]/`, `app/components/` | Role-specific interfaces for students, dining hall merchants, and administrators; checkout QR rendering and analytics charts. | Next.js, React, Tailwind CSS (`app/globals.css`) |
| **CI-02: Server Actions & APIs** | `app/actions.ts`, `app/auth-actions.ts`, `app/forecast-actions.ts`, `app/notifications/actions/`, `app/api/**` | Mutation handlers, scheduler tick endpoint (`/api/scheduler/tick`), chat streaming (`/api/chat`), voice listing (`/api/voice-listing-assistant`), image matching (`/api/food-image-match`). | Prisma Client (`app/generated/prisma/`), Ollama, Python runtime |
| **CI-03: Commerce & Order Engine** | `lib/order-lifecycle.ts`, `lib/listings.ts`, `lib/dynamic-pricing.ts`, `lib/notifications.ts`, `lib/reminders.ts` | Order state transitions, inventory locking, time-decay discount pricing, payment/refund transitions, and user notifications. | PostgreSQL transactional integrity |
| **CI-04: Surplus & Rescue Intelligence** | `lib/estimator.ts`, `lib/surplus-engine.ts`, `lib/surplus-forecast.ts`, `lib/surplus-dashboard.ts`, `lib/rescue-routing.ts`, `lib/rescue-dispatch.ts` | Historical surplus prediction, regression modeling, and multi-stop rescue route optimization. | Historical `Order` and `Listing` records |
| **CI-05: Security & Access Control** | `lib/auth.ts`, `lib/password.ts`, `lib/access-scope.ts`, `lib/allergen-filter.ts`, `prisma/migrate-passwords.ts` | Session validation, password hashing, tenant/dining-hall row-level scoping, and dietary safety filtering. | `.env` secrets, `AuthSession` model |
| **CI-06: AI Grounding & Vision** | `lib/ollama.ts`, `lib/chat-tools.ts`, `lib/chat-grounding.ts`, `app/scripts/classify_meal.py`, `requirements.txt` | Retrieval-grounded conversational assistant and meal image classification. | Local Ollama server, Python packages |
| **CI-07: Data Layer & Scheduler** | `prisma/schema.prisma`, `prisma/migrations/*`, `prisma7.config.ts`, `cron.js`, `lib/retention.ts`, `lib/sync.ts`, `docker-compose.yml` | Database schema, migration history, containerized PostgreSQL setup, periodic cron ticks, and stale record purging. | Docker, PostgreSQL, Node.js |
| **CI-08: Verification & Docs** | `lib/*.test.ts`, `estimator.test.ts`, `tests/**`, `docs/**`, `bughunt/RELATORIO.md`, `eslint.config.mjs` | Automated unit/integration/E2E tests, chat accuracy benchmarks, and architecture/requirements documentation. | Test runner, Python CSV evaluator |

---

## 3. Maintenance Organization & Responsibilities

To ensure accountability during post-deployment operations, maintenance tasks are divided across four functional roles (which may be shared among team members in smaller operational squads):

1. **Maintenance Manager / Release Lead:**
   * Triages incoming Modification Requests (MRs) and assigns priority levels (`P0`–`P3`).
   * Approves pull requests into `main`, manages Semantic Versioning tags, and updates `CHANGELOG.md`.
2. **Application & Domain Maintainer:**
   * Implements corrective fixes and perfective enhancements across `app/` and `lib/`.
   * Maintains parity between business logic and unit/integration tests.
3. **Database & Operations (DevOps) Maintainer:**
   * Oversees `prisma/schema.prisma` evolution, migration safety, `docker-compose.yml` runtime health, and `cron.js` background job execution.
   * Executes database backups, restores, and data retention policies (`lib/retention.ts`).
4. **Quality Assurance & Documentation Custodian:**
   * Runs regression suites (`tests/`), LLM grounding evaluations (`docs/testing/chat-evaluation.py`), and linting (`eslint.config.mjs`).
   * Ensures `docs/SRS.md`, `docs/SAD.md`, `docs/TEAM_LOG.md`, and ERDs in `docs/database/` remain synchronized with code changes.

---

## 4. IEEE 1219 Maintenance Process Workflow

Every maintenance activity—whether triggered by a user bug report, a `bughunt/RELATORIO.md` finding, or a dependency update—must follow the seven-phase lifecycle defined by IEEE Std 1219:

```
[1. Problem/MR Identification]
              │
              ▼
[2. Triage & Impact Analysis] ──► (Rejected / Deferred to Backlog)
              │
              ▼
[3. Design & Branch Isolation]
              │
              ▼
[4. Implementation & Test Authoring]
              │
              ▼
[5. System & Regression Testing]
              │
              ▼
[6. Acceptance Review & Release Merge]
              │
              ▼
[7. Delivery, Tagging & Doc Sync]
```

### Phase 1: Problem Identification & Classification

* Log every defect, enhancement, or environmental update as an issue tagged with:
  * **Maintenance Type:** `type:corrective`, `type:adaptive`, `type:perfective`, or `type:preventive`.
  * **Affected CI:** e.g., `CI-03: Commerce & Order Engine`.
  * **Severity Level:** Defined in Section 5.1.

### Phase 2: Triage & Impact Analysis

Before writing code, the assigned maintainer must evaluate:

* **Scope of Change:** Identify all dependent modules (e.g., modifying `Listing` fields in `prisma/schema.prisma` impacts `lib/listings.ts`, `lib/dynamic-pricing.ts`, `app/merchant/page.tsx`, and `prisma/seed.ts`).
* **Concurrency & Data Integrity Risks:** Check whether the change affects shared inventory counters or order status transitions (`tests/integration/concurrency.test.ts`).
* **Security & Access Scope Impact:** Verify that dining-hall isolation (`lib/access-scope.ts`) and allergen filtering (`lib/allergen-filter.ts`) remain intact.

### Phase 3: Design & Branch Isolation

* Create an isolated Git branch from `main` following strict naming conventions:
  * `fix/<ticket-id>-<short-description>` (Corrective)
  * `chore/<ticket-id>-<short-description>` (Adaptive / Preventive)
  * `feat/<ticket-id>-<short-description>` (Perfective)

### Phase 4: Implementation & Test Authoring

* Implement the minimal, cohesive change required to satisfy the MR.
* **Mandatory Regression Rule:** Every `fix/...` branch **must** include an automated test reproducing the original defect in `lib/*.test.ts` or `tests/integration/*.test.ts` so the bug cannot silently recur.

### Phase 5: System & Regression Testing

Run the full verification gate locally and in CI before opening a Pull Request:

1. **Static Analysis:** `pnpm lint` (enforcing rules in `eslint.config.mjs`) and TypeScript type-checking (`tsc --noEmit`).
2. **Unit Tests:** Execute domain tests (`lib/access-scope.test.ts`, `lib/allergen-filter.test.ts`, `lib/chat-grounding.test.ts`, `lib/rescue-routing.test.ts`, `lib/surplus-forecast.test.ts`, `lib/surplus-regression.test.ts`, and `estimator.test.ts`).
3. **Integration & Concurrency Tests:** Execute `tests/integration/access-control.test.ts`, `concurrency.test.ts`, `data-lifecycle.test.ts`, `surplus-forecast.test.ts`, and `surplus-regression.test.ts`.
4. **End-to-End Smoke Suite:** Execute `tests/e2e/smoke.test.ts`.
5. **AI Grounding Benchmark (Conditional):** If `lib/chat-tools.ts`, `lib/chat-grounding.ts`, or `lib/ollama.ts` was modified, run `python docs/testing/chat-evaluation.py` and verify output grades against `docs/testing/chat-evaluation-grades-20261211.csv`.

### Phase 6: Acceptance Review & Merge

* Submit a Pull Request referencing the MR ID, summarizing the root cause, and attaching test output.
* Require at least one peer review verifying code quality, migration safety, and adherence to `lib/access-scope.ts` boundaries.
* Merge into `main` using squash or merge commits formatted with **Conventional Commits** (`fix(scope): ...`, `chore(scope): ...`, `feat(scope): ...`).

### Phase 7: Delivery, Release Tagging & Documentation Sync

* Increment the version number according to **Semantic Versioning (`MAJOR.MINOR.PATCH`)**:
  * `PATCH` (`1.0.x`): Corrective bug fixes and security patches.
  * `MINOR` (`1.x.0`): Backward-compatible perfective enhancements or adaptive dependency upgrades.
  * `MAJOR` (`x.0.0`): Breaking database schema or API contract changes.
* Record the release in `CHANGELOG.md`, append a sprint summary to `docs/TEAM_LOG.md`, and create an annotated Git tag (`git tag -a v1.0.1 -m "Release v1.0.1"`).

---

## 5. Triage SLAs & Maintenance Schedules

### 5.1 Defect Severity & Response SLAs (Corrective Maintenance)

| Severity | Definition & System Impact | Target Acknowledgment | Target Resolution |
| :--- | :--- | :--- | :--- |
| **P0 — Critical** | Complete service outage, authentication/authorization bypass (`lib/auth.ts`, `lib/access-scope.ts`), allergen filter failure (`lib/allergen-filter.ts`), or payment/order data corruption. | Within 2 hours | **Within 24 hours** |
| **P1 — High** | Core user journey degraded (unable to publish listings, broken QR payment flow at `app/pay/[ref]/`, failed rescue dispatch, or severe LLM hallucination). | Within 8 hours | **Within 72 hours** |
| **P2 — Medium** | Non-blocking functional defect with an available workaround (e.g., forecasting chart display issue or minor items tracked in `bughunt/RELATORIO.md`). | Within 2 business days | **Next Patch Release (≤ 2 weeks)** |
| **P3 — Low** | Cosmetic UI alignment issues, copy improvements, or minor developer experience enhancements. | Within 5 business days | **Backlog / Next Minor Release** |

### 5.2 Preventive & Adaptive Maintenance Cadence

| Activity | Frequency | Target Files / Tools | Verification Criteria |
| :--- | :--- | :--- | :--- |
| **Scheduler & Lifecycle Audit** | Weekly | `cron.js`, `app/api/scheduler/tick/route.ts`, `lib/order-lifecycle.ts`, `lib/reminders.ts` | Confirm expired orders transition cleanly and reminder notifications do not duplicate. |
| **Data Retention Execution** | Weekly (Automated) | `lib/retention.ts`, `tests/integration/data-lifecycle.test.ts` | Verify stale sessions and expired transient records are purged without violating foreign keys. |
| **Dependency & Security Audit** | Monthly | `package.json`, `pnpm-lock.yaml`, `requirements.txt` | Run `pnpm audit` and check Python packages for CVEs; apply patch updates on a `chore/` branch. |
| **Forecast & Pricing Calibration** | Quarterly / Per Semester | `lib/surplus-forecast.ts`, `lib/estimator.ts`, `lib/dynamic-pricing.ts` | Compare predicted vs. actual dining hall surplus; tune regression weights if MAE drifts. |
| **Documentation & ERD Audit** | Per Minor Release | `docs/SRS.md`, `docs/SAD.md`, `docs/database/*.drawio` | Confirm schema models in `prisma/schema.prisma` match published ERD diagrams. |

---

## 6. Operational Runbook & Standard Operating Procedures (SOPs)

### 6.1 Database Migration Management (`prisma/`)

* **Rule 1 (Immutability):** Never edit or delete previously applied migration files inside `prisma/migrations/`.
* **Rule 2 (Forward-Only Migrations):** When modifying `prisma/schema.prisma`, generate a new timestamped migration:

  ```bash
  pnpm prisma migrate dev --name <descriptive_change_name>
  ```
* **Rule 3 (Client Regeneration):** After any schema change, verify that generated types in `app/generated/prisma/` compile cleanly across `app/` and `lib/`, and update `prisma/seed.ts` if new required fields were added.
* **Production Deployment Check:** Run `pnpm prisma migrate status` before deploying and `pnpm prisma migrate deploy` during the release window.

### 6.2 Backup, Restore, and Rollback Procedures

1. **Pre-Release Database Snapshot:** Before applying any `MINOR` or `MAJOR` release involving schema migrations, capture a full PostgreSQL dump from the container defined in `docker-compose.yml`:

   ```bash
   docker exec <postgres_container_name> pg_dump -U <POSTGRES_USER> <POSTGRES_DB> > backup_$(date +%Y%m%d_%H%M%S).sql
   ```
2. **Application Rollback:** If a newly deployed commit introduces a `P0` regression:
   * Revert the offending merge commit on `main` using `git revert -m 1 <merge_commit_sha>`.
   * Redeploy the previous stable Git tag (e.g., `v1.0.0`).
3. **Database Rollback:** Because Prisma migrations are forward-only, if a schema migration must be undone, restore the pre-release `.sql` snapshot into PostgreSQL:

   ```bash
   cat backup_YYYYMMDD_HHMMSS.sql | docker exec -i <postgres_container_name> psql -U <POSTGRES_USER> <POSTGRES_DB>
   ```

### 6.3 Background Scheduler (`cron.js`) Operations

* **Architecture:** `cron.js` periodically invokes `app/api/scheduler/tick/route.ts` to execute time-sensitive domain tasks:
  * Expiring uncollected or unpaid orders (`lib/order-lifecycle.ts`).
  * Dispatching pickup window reminders (`lib/reminders.ts`).
  * Enforcing data retention rules (`lib/retention.ts`).
* **Troubleshooting:** If orders remain stuck in `PENDING_PAYMENT` or active listings do not expire past their pickup window, inspect `cron.js` process logs and verify that the internal scheduler endpoint returns `HTTP 200` and that environment variables in `.env` match `.env.example`.

### 6.4 Local AI (Ollama) & Meal Classifier Maintenance

* **Conversational Assistant (`lib/ollama.ts`, `app/api/chat/route.ts`):**
  * Ensure the Ollama daemon is running at the configured `OLLAMA_BASE_URL` and that the required model weights are pulled locally.
  * Grounding logic in `lib/chat-grounding.ts` and `lib/chat-tools.ts` restricts responses to verified database facts; never bypass grounding checks when updating prompts.
* **Meal Image Classifier (`app/scripts/classify_meal.py`, `app/api/food-image-match/route.ts`):**
  * Keep Python dependencies pinned in `requirements.txt`.
  * Validate image matching using the reference fixtures in `docs/sample_food_images/` whenever Python or model dependencies are updated.

---

## 7. Known Technical Debt & Preventive Maintenance Backlog

The following items represent identified technical debt in the `v1.0.0` baseline and are queued for scheduled preventive and corrective maintenance sprints:

1. **Unit Test Directory Standardization (`CI-08`):**
   * *Observation:* `estimator.test.ts` currently resides in the repository root, whereas all other module unit tests reside inside `lib/*.test.ts`.
   * *Planned Action:* Relocate `estimator.test.ts` to `lib/estimator.test.ts` and update test runner path configurations accordingly.
2. **Bug Hunt Remediation (`bughunt/RELATORIO.md` & `docs/testing/verification.md`):**
   * *Observation:* Exploratory testing documented non-critical edge cases in `bughunt/RELATORIO.md` and `docs/testing/verification.md`.
   * *Planned Action:* Convert each open finding into a triaged `P2`/`P3` Modification Request with an accompanying regression test.
3. **Automated CI Pipeline Enforcement:**
   * *Observation:* Linting (`eslint.config.mjs`) and test suites (`tests/`) are currently executed manually or via local scripts.
   * *Planned Action:* Configure automated CI workflows to block merges into `main` on lint warnings, type errors, or test failures.
4. **Password Migration Script Retirement (`prisma/migrate-passwords.ts`):**
   * *Observation:* Legacy plaintext-to-hashed password migration utility remains in `prisma/`.
   * *Planned Action:* Verify all environments have completed migration and archive or guard the script against accidental execution in production.