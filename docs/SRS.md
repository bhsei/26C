# Software Requirements Specification
## For SecondHelping

Version 2.1

Prepared by Bianca Zavadisk, Geming Wu, Gabriel Silva, Marwen Jadlaoui and Zamo Rzgar

Beihang University · Software Engineering · Team: The Debuggers

2026/12/10

## Table of Contents
* [1. Introduction](#1-introduction)
  * [1.1 Document Purpose](#11-document-purpose)
  * [1.2 Product Scope](#12-product-scope)
  * [1.3 Definitions, Acronyms, and Abbreviations](#13-definitions-acronyms-and-abbreviations)
  * [1.4 References](#14-references)
  * [1.5 Document Overview](#15-document-overview)
* [2. Product Overview](#2-product-overview)
  * [2.1 Product Perspective](#21-product-perspective)
  * [2.2 Product Functions](#22-product-functions)
  * [2.3 Product Constraints](#23-product-constraints)
  * [2.4 User Characteristics](#24-user-characteristics)
  * [2.5 Assumptions and Dependencies](#25-assumptions-and-dependencies)
  * [2.6 Apportioning of Requirements](#26-apportioning-of-requirements)
* [3. Requirements](#3-requirements)
  * [3.1 External Interfaces](#31-external-interfaces)
  * [3.2 Functional Requirements](#32-functional-requirements)
  * [3.3 Quality of Service](#33-quality-of-service)
  * [3.4 Compliance](#34-compliance)
  * [3.5 Design and Implementation](#35-design-and-implementation)
  * [3.6 AI/ML](#36-aiml)
* [4. Verification](#4-verification)
* [5. Appendices](#5-appendices)

## Revision History

| Name | Date | Reason for changes | Version |
|------|------|--------------------|---------|
| Initial baseline | 2026/10/12 | Initial requirements baseline for the current prototype | 0.1 |
| Future AI expansion | 2026/10/12 | Added roadmap for predictive surplus, dynamic pricing, and food-circulation optimization | 0.2 |
| Detailed requirements | 2026/10/19 | Expanded functional requirements with status, priority, preconditions, and acceptance criteria | 0.3 |
| AI chat assistant | 2026/10/21 | Documented the implemented conversational assistant (REQ-FUNC-015), added the Ollama software interface, and updated the route and data-model appendices | 0.4 |
| AI meal image matching | 2026/10/26 | Documented staff member photo-to-food selection, local vision-model configuration, fallback, and partial REQ-FUNC-011 implementation | 0.5 |
| Peer-review baseline | 2026/10/27 | Corrected requirement statuses and acceptance criteria to match the verified implementation (notably REQ-FUNC-002 and REQ-FUNC-003), added notification and payment-lifecycle requirements (REQ-FUNC-016, REQ-FUNC-017), added a requirements summary table and a verification traceability table, and documented known prototype limitations | 1.0 |
| Requirement decomposition | 2026/10/28 | Expanded the catalog from 17 to 25 functional requirements by splitting composite requirements into atomic ones (login/session, publication/withdrawal, browsing/filtering, payment/settlement, code generation/confirmation, dashboard/impact report, notifications/reminders) and adding guest browsing; reordered requirements so implemented features precede the future roadmap | 1.1 |
| Peer review remediation | 2026/11/08 | Clarified lifecycle rules, security and privacy constraints, pricing, reminders, allergen behavior, measurable quality targets, verification status, roadmap priority, and design references; aligned implemented fixes with the prototype | 1.2 |
| Voice listing input | 2026/11/08 | Extended REQ-FUNC-020 with local voice capture, speech transcription, and selective extraction of explicitly spoken listing fields; updated setup and verification guidance | 1.3 |
| Dynamic pricing agent | 2026/11/16 | Added optional, scheduled listing-wide discount adjustments using time remaining, inventory, paid sell-through, recent demand, a step size, and a maximum discount cap | 1.4 |
| Rescue routing and architecture alignment | 2026/11/21 | Documented the implemented rule-based rescue router (REQ-FUNC-024: routing rules, approval, audit trail, unit-test evidence). Aligned the specification with the implementation and with the new Software Architecture Document: marked REQ-FUNC-025 as partially implemented, with unit-test evidence; added voice input, automatic discounts, rescue routing, and impact estimation to the scope, product functions, and apportioning; corrected the software interfaces (speech-recognition model, Pillow dependency), routes, security rules, data-model appendix, and setup commands; referenced the SAD for design details; recorded the known nonconformances found by the SAD conformance review | 1.5 |
| Architecture review response | 2026/11/30 | Responded to the peer review of the SAD (issue #11) and to the fixes of deviations D-1 to D-11: added REQ-NFR-09 (voice-input time limit); stated the retention periods as requirements and marked which are enforced (§3.4); added the order-privacy, scheduler-endpoint, loopback-binding, and exactly-once notification rules (§3.3.2, §3.3.3); updated the status of REQ-FUNC-025, the verification results (§4.1, §4.2), the known limitations (§4.3), the routes, the data-model appendix, and the setup commands | 1.6 |
| Voice time limit | 2026/12/08 | Added a 30 s limit to the speech-recognition step of REQ-FUNC-020 and REQ-NFR-09: when the recognition model does not answer within 30 seconds, the request ends with a message that the model could not return an answer within the preset time limit, and the manual form stays available. Traced to SAD v1.4 | 1.7 |
| Predictive surplus engine baseline | 2026/12/09 | Implemented the predictive surplus engine as an opt-in statistical baseline (REQ-FUNC-021, now partially implemented: context inputs and evaluation on real data are pending); added the daily production log (REQ-FUNC-027) and the campus administrator role with a campus dashboard that can be filtered by dining hall (REQ-FUNC-028); extended REQ-FUNC-003 and REQ-FUNC-019 for the new role and the assistant's forecast tool; updated the scope, definitions, user classes, apportioning, interfaces, security, reliability, compliance, implementation units, AI/ML section, verification evidence, known limitations, routes, and data model. Traced to SAD v1.5 | 1.8 |
| Surplus forecast: median and test fixes | 2026/12/10 | Changed the surplus baseline from the mean to the median of the same weekday in the previous four weeks (model `surplus-baseline-v2`), so one mistyped production log does not drag the forecast. Stated that forecasts never publish anything and staff review the numbers before acting (REQ-FUNC-021), that the history window is the last four weeks only, and that the dashboard's actual figures come from the production logs while its accuracy figures replay the method. Recorded the corrections from the module's test session: one high-risk alert per hall and day even when a series becomes forecastable later (AC9); a forecast written by an overlapping run no longer holds back the other forecasts of the hall and day; plain decimal leftover weights only, a weight of 0 kg not counted as weighed (REQ-FUNC-027 AC3); missing-log warnings only from a series' first log (AC7); and safe redirects after sign-in. Added the related known limitations. Traced to SAD v1.6 | 1.9 |
| Allergen semantics and chat-evaluation correction | 2026/12/11 | Clarified that an empty `Food.allergens` array means the catalog records the meal as containing none of the supported allergens; corrected the listing and chat requirements and documented that the Week 13 chat allergen grades used an incompatible rubric and need re-evaluation | 2.0 |
| Pricing, no-show, Week 13 results, and allergen filter alignment | 2026/12/11 | Added REQ-FUNC-029 to limit students postponing purchases until automatic discounts apply (hidden discount timing, no guaranteed discounted stock, per-student daily limit on discounted orders, and a dashboard indicator for the share of discounted orders). Added REQ-FUNC-030, the no-show policy (NO_SHOW state, partial refund, temporary block after repeated no-shows), and updated REQ-FUNC-012, §3.3.3, the order lifecycle diagram and §4.3 accordingly. Recorded the Week 13 verification results in §4.1 and §4.2. Aligned the marketplace and chat allergen filters with the allergen semantics of version 2.0 through one shared filter (REQ-FUNC-009 AC4, REQ-FUNC-019 AC4); grounded the assistant's order, time, and location answers (REQ-FUNC-019); showed unavailable impact totals as "Unavailable" instead of zero (REQ-FUNC-025); and defined the rescue dispatch behavior on withdrawal (REQ-FUNC-024 AC10, REQ-FUNC-007 AC6) | 2.1 |

## 1. Introduction
SecondHelping is a campus food-recovery and food-circulation application designed to reduce surplus food waste while helping students access low-cost meals before dining halls close. The current prototype is a reactive marketplace in which staff members post closing-bag listings and students reserve remaining meals. It includes a simulated payment and refund lifecycle, in-app notifications with timed pickup reminders, a conversational AI assistant that answers questions over live marketplace data, image- and voice-based listing assistance for staff members, optional rule-based automatic discounts, a rule-based rescue router for unsold food, and impact reporting with estimated environmental indicators. Dining halls can also opt in to a surplus forecast, a statistical baseline computed from their daily production logs, and campus administrators follow it on a read-only campus dashboard. The future product direction extends the system from a simple rescue marketplace into an autonomous campus food-circulation network that predicts surplus before it happens, prevents avoidable waste, routes remaining food to its next best use, and measures environmental and social impact.

### 1.1 Document Purpose
This Software Requirements Specification (SRS) describes the functionality and constraints of SecondHelping at two maturity levels: the current operational prototype and the planned future AI-driven system. The document is intended for product stakeholders, developers, testers, peer reviewers, and campus operators who need a shared understanding of what the system must do and how future improvements connect to the present product. It defines the product behavior, constraints, and verification expectations without describing a single implementation strategy.

### 1.2 Product Scope
The current system scope includes role-based login, student browsing, dining-hall listing creation, image and voice listing assistance, optional rule-based automatic discounts, reservation flow with simulated payment and refunds, pickup confirmation, in-app notifications with timed pickup reminders, a conversational AI assistant, rule-based rescue routing of unsold food, summary reporting, estimated environmental impact indicators, a daily production log, an opt-in baseline surplus forecast with prep suggestions, and a read-only campus dashboard for campus administrators. The planned future scope adds model-based surplus forecasting that also uses context such as weather, campus events, and menus, prep optimization, expanded multimodal listing assistance, an advanced AI-driven pricing agent, AI-assisted rescue planning and logistics, and fully documented environmental impact estimation. The system may therefore evolve from a closing-bag marketplace into a broader campus circular-economy platform.

The in-scope features for the near term are: student, staff member, and campus administrator user accounts, listing publication, allergen-aware filtering, order management, simulated payment and refunds, pickup code confirmation, in-app notifications and pickup reminders, the AI chat assistant, image- and voice-based listing assistance for staff members, rule-based automatic discounts, rule-based rescue routing, the production log and baseline surplus forecast, and operational, impact, and campus dashboards. Out-of-scope items for the current phase include integrated real payment processing, push or email notification channels, full supply-chain optimization, and advanced autonomous decision-making across multiple campuses.

### 1.3 Definitions, Acronyms, and Abbreviations

| Term | Definition |
|------|------------|
| AI | Artificial intelligence used for decision support, the conversational assistant, and meal image recognition, and planned for model-based forecasting. |
| Baseline Forecast | A forecast made by a simple, documented statistical rule instead of a trained model. The current surplus forecast is the median leftovers of the same weekday in the previous four weeks. A model-based forecast must beat it before it replaces it. |
| Campus Administrator | A user role, stored as `ADMIN`, with read-only, campus-wide access to aggregate figures such as the campus dashboard. It sees no individual orders and cannot change marketplace data. |
| Closing Bag | A discounted offer of surplus food published by a dining hall near closing time. |
| Dining Hall | A campus food-service location that publishes meal listings and manages food recovery. |
| Emission Factor | A documented conversion from one kilogram of diverted food of a given category to avoided CO₂e emissions, saved water, and saved land, valid from a stated date. |
| Guest | An unauthenticated visitor who can browse the public overview and marketplace preview. |
| Listing | A meal or closing-bag offer containing information such as price, quantity, allergens, and pickup window. |
| LLM | Large Language Model; the assistant runs a local model through Ollama. |
| Meal Service | One serving period of a dining hall: lunch or dinner. |
| MoSCoW | Prioritization scheme used in this document: Must have, Should have, Could have, Won't have (this phase). |
| Ollama | A local model server that hosts the LLM and vision model used by the AI features, avoiding external API dependencies. |
| Order | A reservation created when a student claims a listing, with simulated payment and pickup states. |
| Pickup Code | A unique code that supports meal validation when a reservation is picked up. |
| Production Log | The record a dining hall keeps for each meal service and food category: meals prepared, meals sold at regular price, and meals left over at the end of regular service, optionally with their weight. |
| Rescue Destination | A configured recovery or disposal pathway for unsold food (pantry, shelter, staff kitchen, compost, or other) with an optional daily capacity. |
| SAD | Software Architecture Document (`docs/SAD.md`), which describes how the system realizes this specification. |
| SRS | Software Requirements Specification. |
| Student | A user role that browses available meals, reserves food, and collects pickup codes. |
| Staff Member | A user role responsible for listing meals, confirming pickup, logging production, and monitoring operations; stored as `SUPERVISOR` in the current database. |
| Surplus Forecast | The expected number of leftover meals of one meal service and food category on a given day, with the range of recent weeks and a prep suggestion. It is advisory only. |
| Tool Calling | The pattern in which the assistant invokes bounded server-side functions to read live system data. |
| UI | User Interface. |
| VLM | Vision-Language Model for image-based meal or inventory recognition. |

### 1.4 References

| Title | Author/Owner | Version/Date | Type | Location |
|------|--------------|--------------|------|----------|
| Next.js Documentation | Vercel | Current | Informative | https://nextjs.org/docs |
| Prisma Documentation | Prisma | Current | Informative | https://www.prisma.io/docs |
| PostgreSQL Documentation | PostgreSQL Global Development Group | Current | Informative | https://www.postgresql.org/docs/ |
| Ollama Documentation | Ollama | Current | Informative | https://ollama.com |
| Project Repository | The Debuggers | Current | Internal | https://github.com/bhsei/26C |
| Software Architecture Document (SAD) | The Debuggers | v1.5, 2026/12/09 | Internal | `docs/SAD.md` |

### 1.5 Document Overview
Section 2 describes the product context and expected evolution from a reactive marketplace to a predictive and autonomous food-circulation system. Section 3 defines the requirements for current functionality and future AI-driven enhancements. Section 4 specifies verification criteria and a traceability table for implemented requirements, while Section 5 includes supporting appendices and operational notes. The Software Architecture Document (§1.4) describes the architecture that realizes these requirements, including its design rationale, runtime behavior, data model, and an architecture conformance review.

## 2. Product Overview
### 2.1 Product Perspective
SecondHelping is a new campus food-recovery product designed to tackle the operational problem of surplus food near closing time. In its current form, it is a web application that helps dining-hall staff publish discounted meals and allows students to find and reserve food before it is discarded. Students receive in-app reminders before their pickup windows open and close. A conversational AI assistant, running on a locally hosted language model, helps signed-in users query live marketplace data in natural language, a local vision model helps staff members identify dishes from photos, and a local speech model lets them describe a listing by voice. Deterministic rules support optional automatic discounts and the routing of unsold food, and an impact estimator turns confirmed pickups into estimated environmental benefits. Dining halls can opt in to a surplus forecast computed from their own production logs, and campus administrators follow the forecast of every hall on a read-only dashboard. The next product direction reframes the system as an autonomous campus food-circulation network that predicts surplus before it happens, reduces avoidable waste, reroutes what remains, and tracks societal and environmental impact.

The system depends on a central relational database, a web-based interface, and role-based operational workflows. The current prototype is self-contained and uses Next.js, Prisma, and PostgreSQL, plus a local Ollama server for the AI features. Future AI modules can be layered on top of that foundation using prediction, optimization, multimodal input processing, dynamic pricing, and routing logic without replacing the underlying transaction infrastructure.

### 2.2 Product Functions
The current product provides the following core functions:

- Student registration and login.
- Role-based access to the student, staff member, and campus administrator workspaces.
- Listing publication with price, discount, quantity, pickup timing, and allergens.
- Student browsing and filtering by dining hall and allergen preferences.
- Meal reservation and inventory reduction.
- Simulated payment with automatic refund handling for expired or withdrawn listings.
- Pickup-code generation and pickup confirmation.
- In-app notifications for order events and timed reminders before pickup windows open and close.
- AI chat assistant that answers questions about meals, dining halls, orders, pickup codes, and general topics using live marketplace data through local tool calling.
- Image-based suggestions for existing Food catalog entries during listing creation.
- Voice-based listing input that transcribes a short recording locally and fills only clearly spoken form fields.
- Optional rule-based automatic discounts for listings whose demand lags, capped at an 80% discount.
- Rule-based rescue routing of unsold food to a pantry, shelter, staff kitchen, or compost, with staff approval for high-impact routes.
- Metrics for rescued meals, saved money, and order totals, plus estimated CO₂e, water, and land savings for picked-up orders.
- A daily production log in which staff members record, for each meal service and food category, the meals prepared, sold, and left over.
- An opt-in surplus forecast for each dining hall, off by default. It shows the expected leftovers for today and tomorrow by meal service and food category, with the range of recent weeks and a prep suggestion. When tomorrow's risk is high, the hall's staff members get an in-app alert.
- A read-only campus dashboard for campus administrators, which can be filtered by dining hall. It shows the forecast, its accuracy against a simpler baseline, and how it relates to closing bags, automatic discounts, rescue capacity, and impact.

The planned future product provides additional functions:

- Model-based surplus forecasting that also uses sales, menu patterns, weather, campus events, and class schedules, adopted only if it beats the current baseline.
- Prep optimization to reduce overproduction before excess food appears.
- Expanded multimodal listing creation from photos or voice input, including suggestions for fields beyond the current catalog selection and spoken form fields.
- AI-driven dynamic pricing based on inventory, time left, and fairness rules, beyond the current rule-based markdowns.
- Forecast-driven rescue planning, learned ranking among eligible destinations, and volunteer logistics, building on the current rule-based router.
- Continuous impact estimation with documented emission factors and waste and social-impact indicators, building on the current estimator.

### 2.3 Product Constraints
The system shall operate under the following constraints:

- The current product must use the existing web stack based on Next.js, React, TypeScript, Prisma, and PostgreSQL.
- The system must preserve secure session-based access and role-based authorization.
- User passwords must not be stored in plaintext.
- The solution shall remain usable by standard web browsers and shall not depend on a mobile app in the initial release.
- The AI features must run against locally hosted models (Ollama) and must not send user data to external AI services.
- Payments are simulated for demonstration purposes; no real payment provider is integrated in this phase.
- AI-based future features must incorporate human oversight and fairness protections when price or allocation decisions affect students or community recipients.

### 2.4 User Characteristics
The primary user groups are:

1. Students: they want simple access to affordable meals, clear pickup information, timely reminders, and a frictionless booking flow.
2. Dining-hall staff members: they need a quick way to publish closing bags, monitor reservations, and confirm meal pickup.
3. Campus administrators (role `ADMIN`): campus operations staff who need read-only visibility into food recovery rates, operational trends, impact metrics, and the expected surplus of every dining hall. They have no access to individual orders.
4. Future AI operators and analysts: they will monitor model predictions, pricing recommendations, and routing suggestions to ensure the system remains fair and effective.

### 2.5 Assumptions and Dependencies
The current and future product depends on the following assumptions:

- PostgreSQL remains available for persistent application data.
- A local Ollama server with a tool-capable chat model (default `qwen2:7b`), a vision model (default `qwen2.5vl:3b`), and a speech-recognition model (default `frozenlab/qwen3-asr:0.6b`) is available for the AI features; when it is unavailable, the rest of the marketplace continues to function.
- The local scheduler, which triggers settlement, automatic discounts, pickup reminders, and surplus forecasts, runs alongside the web application in the local deployment environment.
- The project continues to operate in a campus dining environment with a manageable number of dining halls and user roles.
- Dining-hall staff record each meal service in the production log. The figures come from the kitchen production sheet and the till's end-of-service report. The forecast is only as good as these logs.
- Product data such as menu records, sales history, ingredient usage, and reservation behavior will be needed if model-based forecasting is introduced.
- Staff Member assignments and dining-hall mappings remain valid for listing publication and pickup operations.
- External solution components, such as a weather service, the academic calendar, menu metadata, or routing services, may be added later through APIs or internal services. In this phase, campus events and weather readings are seeded demo data.

If these assumptions fail, predictive features and routing decisions may need manual fallback behavior or reduced automation.

### 2.6 Apportioning of Requirements

| Requirement area | Current version | Future version |
|------------------|-----------------|----------------|
| User access | Login, signup, and role-based route guards for three roles: student, staff member, and campus administrator | Same plus privilege-aware AI operations |
| Listing management | Publish, view, filter, reserve; image and voice assistance that pre-fills the listing form | Expanded AI-assisted listing creation and optimization |
| Inventory control | Quantity tracking and reservation logic; daily production log (REQ-FUNC-027) and opt-in baseline surplus forecast with prep suggestions (REQ-FUNC-021, partial) | Model-based forecasting with weather, events, and menus; prep simulation (REQ-FUNC-022) |
| Pricing | Fixed discount, with optional rule-based automatic markdowns (REQ-FUNC-026) | AI-driven, fairness-constrained dynamic pricing (REQ-FUNC-023) |
| Payments | Simulated payment, automatic refunds | Real payment provider integration |
| Notifications | In-app messages and timed pickup reminders | Push, email, and preference-based channels |
| Routing | Rule-based rescue router for pantry, shelter, staff-kitchen, and compost paths, with operator approval | Forecast-driven rescue planning, learned ranking among eligible destinations, and volunteer logistics |
| Analytics | Saved meals and order totals; estimated CO₂e, water, and land savings from the impact estimator (partial, REQ-FUNC-025); read-only campus dashboard by dining hall (REQ-FUNC-028) | Documented emission factors, and waste and social-impact indicators |
| Assistant | Tool-based chat over live marketplace data, including the surplus forecast for staff members and campus administrators (local LLM) | Multimodal listing copilot and personalized guidance |

## 3. Requirements
### 3.1 External Interfaces
#### 3.1.1 User Interfaces
The application shall provide browser-based web interfaces for all user roles. The current system includes a public overview page, login, signup, student marketplace and orders views, a dining-hall dashboard with image and voice listing assistants and a rescue-routing panel, a simulated payment page, an impact report, a community-impact panel on the overview page, a notifications bell with unread-count badge, a surplus-forecast page with the production log for staff members, a campus dashboard for campus administrators, and a floating chat assistant for signed-in users. Future interfaces may include pricing recommendation panels and prep simulation.

- The login page shall allow an authenticated user to access the correct dashboard.
- The signup page shall create a student account with valid email and password validation.
- The student dashboard shall display available listings and a pickup code after reservation.
- The staff member dashboard shall allow publication of new listings and confirmation of pickup.
- The staff member surplus-forecast page shall let staff members turn forecasting on or off for their hall, enter the production log, and see the forecast of their own hall.
- The campus dashboard shall show campus administrators the forecast of every dining hall, or of one hall selected in a filter.
- Signed-in users shall have access to a notifications panel showing order events and pickup reminders, with the ability to mark items as read.
- Signed-in users shall have access to a floating chat assistant that answers questions about available meals, dining halls, their own orders and pickup codes, and general topics.
- Future AI dashboards shall show pricing suggestions and simulated prep scenarios. Forecast ranges, prep suggestions, and impact metrics are already shown on the campus dashboard.

#### 3.1.2 Hardware Interfaces
The system shall run on standard laptop and desktop hardware connected to the internet using a modern browser. The AI features require a machine (typically the developer's or a campus server) capable of running local language and vision models through Ollama. The proposed future AI features may require additional computational resources, but they are not required for the baseline version.

#### 3.1.3 Software Interfaces
The application shall integrate with the following technical interfaces:

- Next.js runtime and App Router for server rendering and route handling.
- PostgreSQL for persistent data storage.
- Prisma ORM for schema management and data access.
- Browser client interfaces for form actions and user interaction.
- Local Ollama model server (chat API with tool calling, image and audio input, and schema-constrained JSON output) powering the conversational assistant, meal image matching, and voice listing input; default models `qwen2:7b` (chat and listing-field extraction), `qwen2.5vl:3b` (vision), and `frozenlab/qwen3-asr:0.6b` (speech recognition), configurable via environment variables.
- Local Python 3.10+ runtime with the Pillow imaging library for the meal image matching script, which resizes images before inference.
- Optional future AI services for forecasting, multimodal input analysis, pricing optimization, and routing decisions.

### 3.2 Functional Requirements

The catalog contains **28 functional requirements**: REQ-FUNC-001 through REQ-FUNC-020, REQ-FUNC-024, REQ-FUNC-026, REQ-FUNC-027, and REQ-FUNC-028 describe the current prototype; REQ-FUNC-021 and REQ-FUNC-025 are partially implemented; REQ-FUNC-022 and REQ-FUNC-023 describe the planned future system. Priority ranks importance within the roadmap; status independently indicates delivery phase. Implemented requirements without recorded verification evidence are treated as **Implemented (verification pending)** until the evidence table is completed. The repository has automated unit tests for the pure rule modules (rescue routing, the impact estimator, the surplus forecast, and access scopes), integration tests against a database, and HTTP smoke tests, all run in continuous integration (SAD §2.2.2); implementation status alone is not evidence of verification.

| ID | Title | Priority | Status |
|----|-------|----------|--------|
| REQ-FUNC-001 | User login | Must have | Implemented |
| REQ-FUNC-002 | Student registration | Must have | Implemented |
| REQ-FUNC-003 | Role-based access control | Must have | Implemented |
| REQ-FUNC-004 | Session management and logout | Must have | Implemented |
| REQ-FUNC-005 | Public overview and guest browsing | Could have | Implemented |
| REQ-FUNC-006 | Listing publication | Must have | Implemented |
| REQ-FUNC-007 | Listing withdrawal and status lifecycle | Must have | Implemented |
| REQ-FUNC-008 | Listing browsing | Must have | Implemented |
| REQ-FUNC-009 | Listing filtering | Must have | Implemented |
| REQ-FUNC-010 | Reservation management | Must have | Implemented |
| REQ-FUNC-011 | Simulated payment | Must have | Implemented |
| REQ-FUNC-012 | Automatic settlement and refunds | Must have | Implemented |
| REQ-FUNC-013 | Pickup code generation | Must have | Implemented |
| REQ-FUNC-014 | Pickup confirmation | Must have | Implemented |
| REQ-FUNC-015 | Operational summary reporting | Should have | Implemented |
| REQ-FUNC-016 | Impact reporting | Could have | Implemented |
| REQ-FUNC-017 | In-app notifications | Should have | Implemented |
| REQ-FUNC-018 | Timed pickup reminders | Should have | Implemented |
| REQ-FUNC-019 | Conversational marketplace assistant | Should have | Implemented |
| REQ-FUNC-020 | Multimodal listing assistant | Should have | Implemented (verification pending) |
| REQ-FUNC-026 | Rule-based automatic discounts | Should have | Implemented (verification pending) |
| REQ-FUNC-024 | Rescue routing | Should have | Implemented (verification pending) |
| REQ-FUNC-027 | Daily production log | Should have | Implemented (verification pending) |
| REQ-FUNC-028 | Campus administrator dashboard | Should have | Implemented (verification pending) |
| REQ-FUNC-025 | Impact estimator | Should have | Partially implemented (verification pending) |
| REQ-FUNC-021 | Predictive surplus engine | Should have | Partially implemented (verification pending) |
| REQ-FUNC-022 | Prep copilot and digital twin | Could have | Planned |
| REQ-FUNC-023 | Dynamic pricing agent | Could have | Planned |

#### REQ-FUNC-001 — User Login

**Status:** Implemented
**Priority:** Must have

**Statement:**

The system shall allow a registered user to sign in with an email and password and shall route the user to the appropriate dashboard based on role. If authentication fails, the system shall display a generic error message and shall not grant access to protected resources.

**Rationale:**

Authentication is required to protect user accounts and ensure that students and staff members can access only the functionality authorized for their roles.

**Preconditions:**
- The user has an existing account.
- The application is available.

**Acceptance Criteria:**

1. When a user submits valid credentials, the system authenticates the user and redirects them to the appropriate dashboard (`/orders` for students, `/merchant` for staff members).
2. When a user submits an incorrect email or password, the system displays a generic error message and does not grant access.
3. After successful authentication, the user cannot access resources restricted to another role.
4. Passwords are verified against scrypt hashes; plaintext passwords are never stored or logged.
5. Legacy accounts with unhashed passwords are transparently upgraded to scrypt-hashed storage on their next successful login.

**Verification Method:** Demonstration and inspection of stored credentials.

#### REQ-FUNC-002 — Student Registration

**Status:** Implemented
**Priority:** Must have

**Statement:**

The system shall allow a user to create a student account with a name, a syntactically valid email address, and a password of at least eight characters, confirmed by a matching second entry. Registration shall be rejected when any of these inputs is invalid or when the email address is already registered.

**Rationale:**

Registration establishes user identity while preventing malformed or duplicate accounts.

**Preconditions:**

- The user provides a name, a valid email address, and a password meeting the minimum length requirement.

**Acceptance Criteria:**

1. Successful signup creates a new student account, starts a session, and redirects to the student orders page.
2. An invalid email format, an empty name, a password shorter than eight characters, or a mismatched password confirmation is rejected with a corresponding error message.
3. A duplicate email address is rejected with an error message, and no second account is created.
4. The password is hashed before storage; it is never stored in plaintext.
5. Accounts created through signup always receive the STUDENT role; staff member accounts are provisioned separately.

**Verification Method:** Demonstration and form-validation tests.

#### REQ-FUNC-003 — Role-Based Access Control

**Status:** Implemented
**Priority:** Must have

**Statement:** The system shall enforce authorization so that a user can access only the dashboards and actions permitted for their role. Unauthenticated users and users with the wrong role shall be redirected rather than granted access.

**Rationale:**

Role-based access control protects staff member operations (listing publication, pickup confirmation, impact reporting, production logging) from unauthorized use, and keeps campus administrators to aggregate, read-only views.

**Preconditions:**

- The user is authenticated and has a valid role, or is unauthenticated and requests a protected resource.

**Acceptance Criteria:**

1. An unauthenticated user requesting a protected dashboard is redirected to the login page.
2. A student requesting a staff member page (`/merchant`, `/impact`, `/forecast`) or the campus dashboard (`/admin`) is redirected to their own workspace. Staff members and campus administrators who request another role's page are likewise redirected to their own workspace (`/merchant` or `/admin`).
3. Server actions enforce the same authorization: listing creation, withdrawal, and pickup confirmation require the SUPERVISOR role regardless of how the request is submitted.
4. Staff members can act only on listings and orders belonging to their assigned dining hall.
5. Campus administrators have read-only access. No server action that publishes, withdraws, reserves, confirms, routes, logs production, or turns forecasting on or off accepts the `ADMIN` role, and administrators see no individual orders.
6. After sign-in, each role lands on its own home page (`/orders`, `/merchant`, or `/admin`). A requested page is honoured only when the role may open it.

**Verification Method:** Demonstration with all three roles and direct requests to protected routes; unit tests of the scope and redirect rules (`lib/access-scope.test.ts`) and HTTP checks (`tests/e2e/smoke.test.ts`).

#### REQ-FUNC-004 — Session Management and Logout

**Status:** Implemented
**Priority:** Must have

**Statement:**

The system shall maintain server-side login sessions for authenticated users, expire them after a defined lifetime, and allow users to log out, which shall invalidate the current session.

**Rationale:**

Session management keeps authentication state secure and revocable, and prevents indefinite access from a leaked or stale browser cookie.

**Preconditions:**

- The user has completed login (REQ-FUNC-001) or registration (REQ-FUNC-002).

**Acceptance Criteria:**

1. Successful authentication creates a server-side session with a seven-day expiry and sets an HTTP-only cookie containing a random session token.
2. Session tokens are stored only as SHA-256 hashes in the AuthSession records; the raw token exists only in the user's browser cookie.
3. Requests with a valid, unexpired session identify the current user for dashboards and server actions.
4. Requests with an expired session are treated as unauthenticated, and the expired session record is deleted.
5. Logging out deletes the current session record and clears the browser cookie, after which protected resources require a new login.

**Verification Method:** Demonstration of login persistence and logout, and inspection of AuthSession records.

#### REQ-FUNC-005 — Public Overview and Guest Browsing

**Status:** Implemented
**Priority:** Could have

**Statement:**

The system shall provide a public overview page that presents the marketplace to unauthenticated visitors, including a preview of available listings, and shall invite guests to sign in before reserving.

**Rationale:**

Public browsing lets students discover the service and evaluate available meals before committing to an account, lowering the barrier to adoption.

**Preconditions:**

- The application is available; no authentication is required.

**Acceptance Criteria:**

1. Unauthenticated visitors can open the overview page (`/`) and see the product presentation and currently available listings.
2. Guests are clearly identified as browsing as guests and are offered sign-in and sign-up entry points.
3. Guests cannot reserve meals, view other users' orders, or access role-restricted dashboards; attempting to do so leads to the login page.
4. Signed-in users see their personalized workspace instead of the guest presentation.

**Verification Method:** Demonstration in a signed-out browser session.

#### REQ-FUNC-006 — Listing Publication

**Status:** Implemented
**Priority:** Must have

**Statement:**

The system shall allow an authorized staff member to create and publish a meal listing by selecting a catalog food and specifying quantity, price, discount, and pickup window. Allergen information is provided by the selected catalog food.

**Rationale:**

Listing publication allows dining-hall staff members to make surplus food available to students before it is discarded.

**Preconditions:**

- The staff member is authenticated and authorized for the relevant dining hall.
- The listing form is accessible.

**Acceptance Criteria:**

1. The system accepts a listing when all required fields contain valid values.
2. The system rejects non-positive quantities or prices, discounts outside 0–100%, and pickup windows that start in the past or end before they start.
3. The entered price is the original price in cents. Final meal price is `round(originalPrice × (100 − discountRate) / 100)` to the nearest cent. Each order adds fixed ¥0.25 platform and ¥0.25 service fees, shown on the simulated payment page; both fees are refunded on withdrawal or expiry. No fee recipient is defined while payments are simulated.
4. A successfully published listing is stored in the database and becomes visible to eligible students.
5. Only authorized staff members can create or modify listings for their assigned dining hall.
6. A listing that has not been published is not displayed as an active offer.
7. A duplicate active listing for the same food at the same dining hall is rejected.

**Verification Method:** Demonstration and form-validation tests.

#### REQ-FUNC-007 — Listing Withdrawal and Status Lifecycle

**Status:** Implemented
**Priority:** Must have

**Statement:**

The system shall track each listing through its lifecycle states (ACTIVE, SOLD_OUT, EXPIRED, WITHDRAWN) and shall allow an authorized staff member to withdraw an unexpired listing of their own dining hall, triggering settlement of its outstanding orders.

**Rationale:**

Lifecycle management ensures students only see offers that can actually be fulfilled, and gives staff members a safe way to retract food that is no longer available.

**Preconditions:**

- For withdrawal: the staff member is authenticated and the listing belongs to their dining hall and has not expired.

**Acceptance Criteria:**

1. A listing whose inventory reaches zero is marked SOLD_OUT and can no longer be reserved.
2. A listing whose pickup window has passed is marked EXPIRED by the settlement process (REQ-FUNC-012).
3. A staff member can withdraw an ACTIVE or SOLD_OUT listing before its pickup window ends; the listing is then marked WITHDRAWN and hidden from students.
4. Withdrawal cancels and refunds the listing's paid reservations as defined in REQ-FUNC-012 and notifies affected users as defined in REQ-FUNC-017.
5. Staff members cannot withdraw listings belonging to other dining halls, and already expired or withdrawn listings cannot be withdrawn again.
6. Withdrawal does not cancel the listing's rescue dispatch; REQ-FUNC-024 AC10 defines what happens to it.

**Verification Method:** Demonstration of withdrawal and inspection of listing state transitions.

#### REQ-FUNC-008 — Listing Browsing

**Status:** Implemented
**Priority:** Must have

**Statement:**

The system shall present currently available listings to students and guests with the information needed to choose a meal: food name and description, dining hall, original and discounted prices, remaining quantity, allergens, and pickup window.

**Rationale:**

Clear, complete listing information is the basis for informed reservation decisions and allergen-aware choices.

**Preconditions:**

- Listings have been published (REQ-FUNC-006) and are active.

**Acceptance Criteria:**

1. Only listings that are active, have remaining quantity, and have not passed their pickup window are presented as available.
2. Each listing card displays the food name, description, dining hall, original and discounted prices, remaining quantity, allergens, and pickup window.
3. Expired, withdrawn, and sold-out listings are excluded from the available view.
4. Listing information is read from live database records and reflects the shared Food catalog, so allergen and description data are consistent across dining halls.

**Verification Method:** Demonstration and comparison with database records.

#### REQ-FUNC-009 — Listing Filtering

**Status:** Implemented
**Priority:** Must have

**Statement:**

The system shall allow students to filter active listings by dining hall and allergen preferences.

**Rationale:**

Filtering helps students find relevant meal offers and make more informed choices about the available food.

**Preconditions:**

- The student is accessing the marketplace.
- Active listings are available in the system.

**Acceptance Criteria:**

1. The system displays active listings that are available for reservation.
2. Students can filter listings by dining hall.
3. Students can exclude listings containing allergens selected in their preferences.
4. An empty `Food.allergens` array means the catalog records that the meal contains none of the supported allergens. When an allergen exclusion is active, such meals remain eligible for the results; meals listing an excluded allergen are hidden. Listing cards communicate the catalog's allergen data, and direct users with severe allergies to staff because catalog records are not a guarantee against cross-contact.
5. The system updates the displayed results when filters are changed, and filters can be cleared to restore the full list.

**Verification Method:** Demonstration and filter tests against known catalog data.

#### REQ-FUNC-010 — Reservation Management

**Status:** Implemented
**Priority:** Must have

**Statement:**

The system shall allow an authenticated user to reserve an active listing only when sufficient inventory is available. Inventory validation, order creation, and inventory decrement shall be performed atomically to prevent overbooking.

**Rationale:**

Reservation management allows students to claim available meals while preventing overbooking and inconsistent inventory records.

**Preconditions:**

- The user is authenticated with the Student role.
- The listing exists and is active.
- One unit is available; each order is exactly one unit.

**Acceptance Criteria:**

1. A valid reservation creates an order in PENDING_PAYMENT status and reduces available inventory by the reserved quantity.
2. A reservation exceeding available inventory is rejected without changing inventory.
3. Concurrent reservations shall not cause inventory to become negative or exceed available stock; conditional database updates guarantee this even under parallel requests.
4. If order creation fails, the inventory change is rolled back by the surrounding transaction.
5. A sold-out or expired listing cannot be reserved.
6. The student is redirected to the simulated payment page for the new order.
7. The last available unit is marked SOLD_OUT on the listing when inventory reaches zero.
8. Staff Member accounts cannot reserve listings.
9. A pending payment holds one unit for 10 minutes. On expiry, the order becomes EXPIRED and the unit returns to inventory; a SOLD_OUT listing returns to ACTIVE.
10. At most two open orders (PENDING_PAYMENT or RESERVED) per student per listing are permitted.

**Verification Method:** Demonstration and integration tests, including concurrent reservation tests. No automated test evidence is currently recorded; verification is pending.

#### REQ-FUNC-011 — Simulated Payment

**Status:** Implemented
**Priority:** Must have

**Statement:**

The system shall simulate a payment step for each reservation, presenting a payment page with a QR-style placeholder and allowing the student to confirm payment, which shall mark the order as RESERVED and issue its pickup code.

**Rationale:**

A realistic payment step makes the reservation flow complete and testable while keeping the prototype independent of external payment providers.

**Preconditions:**

- An order exists in PENDING_PAYMENT status and the student is authenticated as its owner.

**Acceptance Criteria:**

1. A reservation creates an order with a unique payment reference and redirects the student to a simulated payment page (`/pay/[ref]`).
2. The payment page displays the order summary, including food, dining hall, price, fees, and pickup window.
3. Confirming payment is atomic and idempotent: only a PENDING_PAYMENT order transitions to RESERVED, exactly once, even if the action is repeated.
4. A user can only confirm payment for their own order, and payment cannot be confirmed after the pickup window has ended or the listing has been withdrawn.
5. Paid orders record the payment timestamp (`paidAt`) and receive a pickup code as defined in REQ-FUNC-013.
6. Payment succeeds only if the order remains PENDING_PAYMENT and its creation time is within the 10-minute hold; a late payment is rejected.

**Verification Method:** Demonstration of the payment flow and repeated-confirmation checks.

#### REQ-FUNC-012 — Automatic Settlement and Refunds

**Status:** Implemented
**Priority:** Must have

**Statement:**

The system shall automatically settle outstanding orders when listings expire or are withdrawn. Paid orders that cannot be fulfilled shall receive a full simulated refund covering the meal price and all fees; unpaid orders shall expire without charge. Paid orders that the student does not collect by the end of the pickup window are settled under the no-show policy (REQ-FUNC-030) once it is implemented.

**Rationale:**

Automatic settlement keeps order and listing states consistent over time and guarantees that students are not left paying for meals they could not collect.

**Preconditions:**

- Orders exist in PENDING_PAYMENT or RESERVED status.
- The associated listing has expired or been withdrawn.

**Acceptance Criteria:**

1. When a listing's pickup window ends, the listing is marked EXPIRED; its RESERVED orders are marked EXPIRED and refunded in full (meal price plus platform and service fees), with `refundAmountCents` and `refundedAt` recorded.
2. When a staff member withdraws a listing, affected RESERVED orders are marked CANCELLED and refunded in full in the same way.
3. Orders that were never paid expire without any refund record.
4. Settlement is safe to run repeatedly and concurrently: conditional updates ensure each order is settled at most once.
5. Settlement runs on the one-minute scheduler and on relevant pages/actions, and processes due work within 2 minutes while the scheduler is running.
6. Expiry of an unpaid payment hold releases its stock exactly once.
7. Paid orders that are not collected by the pickup-window end are currently marked EXPIRED and fully refunded. Once REQ-FUNC-030 is implemented, they are marked NO_SHOW and refunded according to the no-show policy; the full refund then applies only to orders the dining hall cannot fulfil.

**Verification Method:** Settlement tests for expiry, withdrawal, and repeated settlement runs.

#### REQ-FUNC-013 — Pickup Code Generation

**Status:** Implemented
**Priority:** Must have

**Statement:**

The system shall generate a unique, human-readable pickup code for each order at the moment payment is confirmed, and shall make that code available to the student who owns the order.

**Rationale:**

The pickup code is the shared secret that links a student's reservation to a physical meal collection, so it must be unique, readable, and available only when the reservation is actually paid.

**Preconditions:**

- An order transitions to RESERVED through payment confirmation (REQ-FUNC-011).

**Acceptance Criteria:**

1. Each paid reservation receives a unique pickup code in the format `XXXX-XXXX-XX`, using an alphabet without easily confused characters.
2. Codes are generated with a cryptographically secure random source and stored uniquely per order.
3. The pickup code is visible to the student on their orders page and in pickup reminders (REQ-FUNC-018).
4. Unpaid orders have no pickup code, and codes are never exposed to other students.

**Verification Method:** Demonstration and inspection of generated codes across multiple orders.

#### REQ-FUNC-014 — Pickup Confirmation

**Status:** Implemented (verification pending; staff must enter the pickup code; camera QR scanning is a future extension)

**Priority:** Must have

**Statement:**

The system shall allow an authorized staff member to confirm pickup of paid reservations belonging to their dining hall, validating the order's eligibility at confirmation time.

**Rationale:**

Pickup confirmation provides a reliable way to verify meal collection and distinguish completed pickups from reservations that remain uncollected.

**Preconditions:**

- The student has a paid reservation (RESERVED status).
- The order has an associated pickup code.
- The staff member is authenticated and authorized for the relevant dining hall.

**Acceptance Criteria:**

1. A staff member can confirm pickup for an eligible order belonging to their own dining hall.
2. The submitted code must match the order. A wrong code, code from another dining hall, used code, expired order, or order outside its pickup window cannot be confirmed.
3. A successfully confirmed order is marked as PICKED_UP and its pickup timestamp is recorded.
4. A completed pickup cannot be confirmed a second time.
5. The student receives a pickup confirmation notification with the pickup time, as defined in REQ-FUNC-017.
6. Conditional transition from RESERVED ensures concurrent pickup and settlement, and repeated pickup requests, produce at most one successful pickup and notification.

**Verification Method:** Demonstration and integration tests across dining halls and order states.

#### REQ-FUNC-015 — Operational Summary Reporting

**Status:** Implemented
**Priority:** Should have

**Statement:**

The system shall display operational summaries on the staff member dashboard based on recorded listings and orders, including completed pickups, student savings, and order totals.

**Rationale:**

Operational reporting helps staff members monitor food recovery activities and understand the use of the marketplace.

**Preconditions:**

- Operational listing and order data are available.
- The user is authorized to access the relevant dashboard.

**Acceptance Criteria:**

1. The dashboard displays aggregate metrics calculated from recorded system data.
2. Completed pickups are distinguished from pending, cancelled, expired, and uncollected reservations; only PICKED_UP orders count toward rescued-meal metrics.
3. Student savings are calculated as Σ((original price − final meal price) × quantity) over PICKED_UP orders; the dashboard period is called “this term” and includes orders created since the first day of the month four months before the current month.
4. The displayed totals are consistent with the underlying records for the selected reporting period.
5. Users cannot access reports outside their authorized scope.

**Verification Method:** Analysis and reconciliation against database records.

#### REQ-FUNC-016 — Impact Reporting

**Status:** Implemented
**Priority:** Could have

**Statement:**

The system shall provide a staff-facing impact report (`/impact`) that summarizes the food-recovery outcomes of their dining hall over time, including rescued meals and recovered value.

**Rationale:**

Impact reporting demonstrates the value of the marketplace to dining halls and provides the measurement foundation for the future environmental impact estimator (REQ-FUNC-025).

**Preconditions:**

- The staff member is authenticated and assigned to a dining hall.
- Pickup and order records exist for that dining hall.

**Acceptance Criteria:**

1. The report covers the most recent seven days for the staff member's own dining hall and shows rescued meals, student savings, and recovered value calculated from PICKED_UP orders. Student savings = Σ((original price − final meal price) × quantity); recovered value = Σ(final meal price × quantity).
2. The report includes a day-by-day view of rescued meals for the most recent seven-day period.
3. Refunded, expired, and cancelled orders do not count toward impact metrics.
4. The report is restricted to staff members and scoped to their own dining hall; students cannot access it.

**Verification Method:** Demonstration and reconciliation against order records.

#### REQ-FUNC-017 — In-App Notifications

**Status:** Implemented
**Priority:** Should have

**Statement:**

The system shall create in-app notifications for users when order lifecycle events occur, and shall present them in a notifications panel with unread tracking and per-item read control.

**Rationale:**

Lifecycle notifications keep both students and staff members informed of reservations, pickups, expiries, and refunds without requiring them to watch the dashboard.

**Preconditions:**

- The user is authenticated.
- An order lifecycle event has occurred.

**Acceptance Criteria:**

1. The notifications panel lists the signed-in user's notifications newest first, shows an unread-count badge, and allows marking individual notifications as read.
2. Order events generate notifications: reservation placed, pickup confirmed (with timestamp), order expired after a missed pickup window, and order cancelled with refund after a listing withdrawal.
3. Listing withdrawal and pickup expiry notify both the affected student and the staff members of the relevant dining hall.
4. Notifications include the food name and, where relevant, the pickup code or refund outcome.
5. Users can only read and mark as read their own notifications.

**Verification Method:** Demonstration of event-triggered notifications and panel interactions.

#### REQ-FUNC-018 — Timed Pickup Reminders

**Status:** Implemented
**Priority:** Should have

**Statement:**

The system shall generate at most two timed reminders per paid reservation: one opening reminder (either “opens in 10 minutes” or “open now”) and one closing reminder.

**Rationale:**

Timed reminders reduce missed pickups and the resulting food waste and refunds.

**Preconditions:**

- The student has a paid reservation (RESERVED status) with a future or ongoing pickup window.
- The local reminder scheduler is running alongside the application.

**Acceptance Criteria:**

1. The opening reminder is sent within ±1 minute of the ten-minute pre-opening time, or immediately as “open now” when payment is confirmed after opening; these alternatives share `reminderOpenSent`. The closing reminder is sent within ±1 minute of 30 minutes before the window ends using `reminderCloseSent`.
2. Reminders include the food name and the order's pickup code.
3. The two per-order reminder flags ensure each reminder is sent at most once, even when the scheduler runs repeatedly. Windows shorter than 30 minutes can receive the closing reminder soon after the opening reminder.
4. Reminders are only generated for orders still in RESERVED status; picked-up, expired, or cancelled orders receive no further reminders.
5. The scheduler invokes the reminder sweep automatically every minute without user interaction.

**Verification Method:** Scheduler-driven tests with controlled pickup windows and repeated sweep runs.

#### REQ-FUNC-019 — Conversational Marketplace Assistant

**Status:** Implemented
**Priority:** Should have

**Statement:**

The system shall provide signed-in users with a conversational AI assistant that answers questions about available meals, dining halls, the user's own orders and pickup codes, and the current time by calling bounded data-access tools against live system records, and that answers general questions and small talk without tools. Staff members and campus administrators can also ask for the surplus forecast within their scope. The assistant shall run on a locally hosted language model and shall not modify any system data.

**Rationale:**

A conversational interface lowers the effort needed to find suitable meals, check pickup details, and understand account state. It also establishes the local, privacy-preserving AI foundation on which the planned AI modules will build.

**Preconditions:**

- The user is authenticated.
- A local Ollama server with a tool-capable model (default `qwen2:7b`) is reachable.

**Acceptance Criteria:**

1. Unauthenticated requests to the assistant endpoint are rejected (HTTP 401).
2. Questions about available meals, dining halls, or pickup windows are answered from live database records through the defined tools, not from model memory.
3. The assistant only exposes the signed-in user's own orders, and reveals pickup codes only for orders in RESERVED status.
4. Allergen exclusion is applied by a database query over catalog data; the model only supplies filter names. An empty allergen array means the catalog records no supported allergens for that meal. Unsupported allergen names are reported to the user, never silently ignored. The assistant may accurately report the catalog's allergen data but must not guarantee medical safety or absence of cross-contact; it advises users with severe allergies to check with staff.
5. Small talk and general questions are answered briefly without invoking data tools.
6. The assistant cannot create, pay for, cancel, or modify orders; it directs users to the app controls instead.
7. If the Ollama server is unreachable, the interface reports the assistant as unavailable and the rest of the application continues to function.
8. Staff members and campus administrators are offered a surplus-forecast tool. It returns only the dining halls in the caller's scope: staff members get their own hall, whatever hall they name, and administrators get every hall or the one they name. Forecasts are presented as suggestions with their range. Students are not offered the tool, and a direct call returns a refusal.

**Verification Method:** Demonstration and endpoint tests across authenticated, unauthenticated, and service-unavailable scenarios.

#### REQ-FUNC-020 — Multimodal Listing Assistant

**Status:** Implemented (verification pending; image matching and voice-based field extraction are available, with evaluation evidence pending)

**Priority:** Should have

**Statement:**

The system shall allow an authorized staff member to use a meal image or a short voice recording to prepare a listing form. Image input suggests an existing Food catalog item. Voice input is transcribed locally and may populate the selected food, quantity, original price, discount, and pickup-window times when those values are clearly spoken. Listing publication always remains a separate staff action.

**Rationale:**

Image and voice input can reduce repetitive entry while keeping the staff member in control of the resulting values and publication.

**Preconditions:**

- An authorized staff member is authenticated.
- A supported image and an existing Food catalog are available.
- For image input, the local Ollama vision model and Python matcher are available.
- For voice input, microphone permission and the local Ollama speech-recognition and text models are available.

**Acceptance Criteria:**

1. The staff member can upload and preview a JPEG, PNG, WebP, or GIF image of up to 10 MB from Publish Listings.
2. Selecting Process invokes the local vision matcher with the current Food catalog and suggests only an existing catalog entry.
3. A successful prediction selects the corresponding item in the existing Food selector.
4. The staff member can review or change the selected food before publishing.
5. Image processing does not set price, discount, quantity, or pickup information and does not publish a listing.
6. If processing fails or no match is returned, manual food selection and listing creation remain available.
7. Uploaded images and generated catalog files are removed from temporary storage after processing.
8. The staff member can record up to 60 seconds of speech describing one listing; the browser converts the recording to WAV and sends it to the authenticated server endpoint.
9. Voice audio is transcribed and interpreted using local Ollama models. Neither audio nor transcript is persisted by the application or sent to an external AI service.
10. Only explicitly stated, unambiguous values are extracted: catalog food, whole-number quantity, original price, discount percentage, pickup start, and pickup end. Relative date/time phrases are resolved only when unambiguous against the current server time.
11. A food suggestion must resolve to an exact existing Food catalog ID. The system must not create catalog entries or infer omitted values.
12. Each non-null extracted value fills only its corresponding form field. Null, omitted, uncertain, or invalid values leave the current form field unchanged, preserving any value entered manually or supplied by image matching.
13. The recognized transcript and populated form are shown for staff review. Staff may correct every field and must submit the form separately to publish.
14. If microphone access, local transcription, or extraction is unavailable, the staff member can continue with the existing manual form or image matcher.
15. Speech recognition is limited to 30 seconds. If the recognition model does not return a transcript within that limit, the attempt ends with a message that the model could not return an answer within the preset time limit, no fields are extracted from that attempt, and the manual form stays available.

**Verification Method:** Demonstration, authenticated endpoint checks, image format and size checks, voice duration and WAV-format checks, the 30 s speech-recognition timeout and its message, exact catalog-ID validation, extraction cases for explicitly stated and omitted fields, preservation of manually entered fields, manual fallback checks, and evaluation against labeled meal photos and voice recordings. Results are pending entry in §4.1.

#### REQ-FUNC-026 — Rule-Based Automatic Discounts

**Status:** Implemented (verification pending)

**Priority:** Should have

**Statement:**

When a Staff Member opts a listing into automatic pricing, the system shall periodically consider time remaining, available inventory, paid sell-through, and recent paid demand. It may lower the listing price in 5-percentage-point discount steps, but shall never raise a published price or exceed an 80% discount. The resulting price shall be identical for every shopper and shall not change the price already captured by an order.

**Rationale:**

Transparent, bounded markdowns can improve sell-through for surplus meals while protecting students from personalized or exploitative pricing and leaving the Staff Member in control of whether a listing participates.

**Preconditions:**

- The listing is ACTIVE, has remaining inventory, and has not reached its pickup-window end.
- The Staff Member enabled automatic pricing when creating the listing.
- The one-minute local scheduler is running.

**Acceptance Criteria:**

1. Automatic pricing is opt-in per listing; listings without opt-in retain their published price.
2. The scheduler reviews enabled listings no more often than once every 10 minutes.
3. A 5-point discount increase may occur when at least 40% of the listing's published-to-pickup-end period has elapsed, at least 40% of stock remains, paid sell-through is below 60% of elapsed-period progress, and recent paid demand is weak; or in the final 15 minutes when at least 20% of stock remains, sell-through is below 80%, and recent paid demand is weak.
4. Recent paid demand is measured from RESERVED and PICKED_UP orders created in the preceding 20 minutes; PENDING_PAYMENT holds do not count as paid demand.
5. The discount never exceeds 80%, the price never increases, and each order retains its original price snapshot.
6. Every review stores and displays a plain-language reason for changing or holding the price. Students see that an opted-in listing may receive further discounts as pickup approaches.
7. A concurrent scheduler run or reservation cannot apply the same price change twice or overwrite a newer listing state.

**Verification Method:** Deterministic rule scenarios for weak, strong, and absent demand; cap and 10-minute cadence checks; concurrency checks; and confirmation that all shoppers see the same listing price and existing orders retain their captured price. Results are pending entry in §4.1.

#### REQ-FUNC-029 — Mitigation of Strategic Waiting for Discounts

**Status:** Planned

**Priority:** Should have

**Statement:**

The system shall limit students' incentive to postpone purchases until automatic discounts apply, so that full-price sales are not cannibalised by end-of-window discounts on listings opted into automatic pricing (REQ-FUNC-026).

**Rationale:**

Because automatic discounts become more likely as pickup approaches, students may wait for the final minutes before reserving, which reduces full-price sales and concentrates demand at the end of the pickup window. This is known as strategic consumer behaviour in revenue management (Su, X., 2007, "Intertemporal pricing with strategic customer behavior", Management Science, 53(5)). Limiting the availability of discounted units and keeping discount timing unpredictable encourages earlier purchases (Liu, Q. & van Ryzin, G., 2008, "Strategic capacity rationing to induce early purchases", Management Science, 54(6)), while matching production to demand keeps discounted supply marginal (Cachon, G. P. & Swinney, R., 2009, "Purchasing, pricing, and quick response in the presence of strategic consumers", Management Science, 55(3)).

**Preconditions:**

- The listing has automatic pricing enabled (REQ-FUNC-026).

**Acceptance Criteria:**

1. The student interface never displays when the next discount is expected or what a future price will be.
2. Discount reviews are triggered only by the stock and demand conditions of REQ-FUNC-026, never at a fixed clock time.
3. A discounted price applies only to the remaining stock of the listing, and the system gives no guarantee that a unit will be available at a discounted price.
4. Each student may place at most one order per day at a price below the listing's initial price; this limit is configurable.
5. The campus administrator dashboard (REQ-FUNC-028) shows the share of orders placed after the first automatic discount of a listing. When this share remains above a configurable threshold (default 50%) for 7 consecutive days, the dashboard flags it so that staff can reduce the quantities produced (REQ-FUNC-027).

**Verification Method:** Inspection of the student interface for the absence of discount timing or future prices; tests of the per-student daily limit on discounted orders; and dashboard tests confirming the share calculation and the threshold flag. Results are pending entry in §4.1.

#### REQ-FUNC-030 — No-Show Policy

**Status:** Planned

**Priority:** Should have

**Statement:**

When a paid order is not collected by the end of its pickup window, the system shall mark it NO_SHOW and refund only part of the meal price, keeping the platform and service fees. Students who repeatedly miss pickups shall be temporarily prevented from making new reservations. Orders that the dining hall cannot fulfil remain fully refunded (REQ-FUNC-012).

**Rationale:**

A full refund for a missed pickup turns a reservation into a free option: a student can hold a meal at no cost, block it for other students, and abandon it if a cheaper option appears. Meals held and not collected often cannot be resold in time and fall back into rescue routing (REQ-FUNC-024). Charging part of the price for a missed pickup and limiting repeated no-shows gives a reservation a cost and protects other students' access to food. It also supports REQ-FUNC-029 by removing risk-free reserve-and-wait behaviour.

**Preconditions:**

- The order is RESERVED (paid).
- The pickup window has ended without a confirmed pickup.

**Acceptance Criteria:**

1. A RESERVED order whose pickup window ends without a confirmed pickup is marked NO_SHOW, not EXPIRED.
2. A NO_SHOW order is refunded a configurable share of the meal price (default 50%), rounded to the nearest cent; the platform and service fees are not refunded. `refundAmountCents` and `refundedAt` are recorded.
3. Orders on a withdrawn listing remain CANCELLED with a full refund of the meal price and fees (REQ-FUNC-012) and never count as no-shows.
4. A student with 3 or more NO_SHOW orders within the last 30 days cannot create new reservations for 7 days from the latest no-show; the three values are configurable.
5. A blocked student sees a message stating the reason and the date from which reservations are available again.
6. The student is notified when an order is marked NO_SHOW, with the refunded amount (REQ-FUNC-017).
7. No-show settlement is safe to run repeatedly and concurrently: each order is marked NO_SHOW and refunded at most once.

**Verification Method:** Settlement tests for no-show marking and partial refund amounts; tests confirming that withdrawn listings still refund in full; tests of the 3-in-30-days block and its expiry; and concurrency checks for repeated settlement runs. Results are pending entry in §4.1.

#### REQ-FUNC-027 — Daily Production Log

**Status:** Implemented (verification pending)
**Priority:** Should have

**Statement:**

The system shall let a staff member record, for each meal service and food category of their own dining hall, the meals prepared, the meals sold at regular price, and the meals left over at the end of regular service, optionally with the leftover weight. The staff member shall be able to correct an entry later.

**Rationale:**

Production logs are the main input of the surplus forecast (REQ-FUNC-021) and a record of how much food each hall overproduces. Only the kitchen has these figures, so entry must be quick and must not depend on forecasting being on.

**Data Sources:**

- Prepared meals come from the kitchen production sheet.
- Sold meals come from the till's end-of-service report.
- Leftover meals come from a count at the end of regular service, optionally with a weighing.

**Preconditions:**

- The staff member is signed in and assigned to a dining hall.

**Acceptance Criteria:**

1. A staff member can log today or any of the 13 days before it, choosing the meal service (lunch or dinner) and the food category.
2. Prepared meals are a whole number from 1 to 5,000, and sold meals cannot exceed them. A blank leftover count means prepared minus sold, and sold plus leftover cannot exceed prepared.
3. The leftover weight is optional and must lie between 0 and 2 kg per leftover meal; it is 0 when nothing is left over.
4. Saving the same date, meal service, and food category again corrects the entry instead of creating a duplicate. The staff member who saved it last is recorded.
5. Invalid entries are rejected with a message that names the rule, and nothing is saved.
6. Staff members can log only for their own dining hall, whether or not forecasting is on. Students and campus administrators cannot log.
7. The page shows the last seven days of logs. It warns when entries are missing for a meal service and food category that the hall logged in the previous four weeks.

**Verification Method:** Unit tests of the entry rules (`lib/surplus-forecast.test.ts`), an integration test of correction without duplicates (`tests/integration/surplus-forecast.test.ts`), HTTP checks of role access (`tests/e2e/smoke.test.ts`), and a demonstration of the form on `/forecast`.

#### REQ-FUNC-028 — Campus Administrator Dashboard

**Status:** Implemented (verification pending)
**Priority:** Should have

**Statement:**

The system shall give campus administrators a read-only campus dashboard. It shows the surplus forecast of every dining hall, or of one hall selected in a filter, with its accuracy and its links to the other modules. It does not expose individual orders.

**Rationale:**

Campus operations need one view across halls: where surplus is expected, which halls use the forecast, and how the forecast relates to closing bags, rescue capacity, and impact. Order details stay with each hall (SAD D-2).

**Preconditions:**

- The user is signed in with the campus administrator role (`ADMIN`). Administrator accounts are provisioned by the operators (seed script), not through signup.

**Acceptance Criteria:**

1. `/admin` is available to campus administrators only. Other roles are redirected to their own workspace, and guests to the login page.
2. A dining-hall filter shows all halls or one hall. An unknown hall in the filter returns the unfiltered view.
3. The all-halls view lists, for each hall:
   - whether forecasting is on;
   - tomorrow's expected leftovers and their range;
   - the suggested prep reduction;
   - the forecast error over the last 28 days;
   - the last logged day and any missing logs.
4. The dashboard shows:
   - today's and tomorrow's forecasts by hall, meal service, and food category;
   - a chart of logged leftovers against the forecast and its range, for the last 28 days plus today and tomorrow, with a table view;
   - the evaluation report of REQ-FUNC-021.
5. The dashboard shows, read-only, how the forecast relates to the other modules:
   - closing bags published today;
   - listings with automatic discounts;
   - rescue destination capacity for the next 24 hours, against today's expected surplus;
   - the food weight and CO₂e of the suggested prep reduction, using the impact estimator's emission factors.
6. Campus administrators see aggregate figures only. The dashboard and the overview page show no individual orders, students, or pickup codes.
7. Halls that have not opted in are shown as off and are left out of the totals. The administrator cannot turn forecasting on for them.
8. When the figures come from demo data (logs that no staff member entered), the dashboard says so.

**Verification Method:** HTTP checks of access, the filter, and the administrator's overview (`tests/e2e/smoke.test.ts`); unit tests of the scope rules (`lib/access-scope.test.ts`); an integration test of the read model's scope (`tests/integration/surplus-forecast.test.ts`); and a demonstration of the dashboard with the seed data.

#### REQ-FUNC-021 — Predictive Surplus Engine

**Status:** Partially implemented (verification pending). An opt-in statistical baseline is implemented and evaluated on synthetic data. Context inputs (weather, events, menus) and evaluation on real production logs are pending.
**Priority:** Should have

**Statement:**

The system shall estimate surplus food quantities for each meal type and dining-hall service using historical operational data and, where they improve the forecast, relevant contextual information such as menu patterns, weather, and campus events. Each dining hall decides whether to use the forecast. Forecasts are suggestions and never change listings, prices, or reservations.

**Rationale:**

Predicting surplus before food is prepared can help dining halls reduce overproduction and prevent avoidable food waste. Surplus is also what the marketplace sells, so each hall decides whether and how far to act on the forecast.

**Preconditions:**

- The dining hall has turned forecasting on.
- At least two weeks of production logs (REQ-FUNC-027) exist for the meal service and food category.
- A forecasting model or baseline prediction method has been configured; currently the baseline `surplus-baseline-v2`.

**Acceptance Criteria:**

1. The system generates a predicted leftover quantity for the specified meal type and service.
2. The system reports the prediction timestamp and the data used to produce the forecast.
3. Where supported by the model, the system provides a prediction interval or uncertainty estimate.
4. Forecast performance is evaluated on held-out data using documented metrics, including comparison with a baseline model.
5. The evaluation report documents performance across relevant meal categories or dining halls.
6. If prediction services or required inputs are unavailable, the existing marketplace remains operational.
7. Forecasting is opt-in per dining hall and off by default. A hall that has not opted in gets no forecasts and no alerts, and keeps its production logs.
8. Forecasts are advisory: they never change listings, prices, reservations, or rescue routes.
9. When tomorrow's leftover risk is high for a hall, its staff members receive one in-app notification for that day, even when scheduler runs overlap.

**Verification Method:** Automated tests of the method and its evaluation (`lib/surplus-forecast.test.ts`, `lib/surplus-regression.test.ts`); integration tests of generation, opt-in, idempotence, alerts, and scope (`tests/integration/surplus-forecast.test.ts`, `tests/integration/surplus-regression.test.ts`); offline evaluation against the seasonal naive forecast; and operational analysis once real production logs exist.

**Current Implementation:**

- **Method** (`lib/surplus-forecast.ts`, model `surplus-baseline-v2`, version v2.0):
  - The expected leftovers of a meal service and food category on a day are the median leftovers of the same weekday in the previous four weeks; at least two weeks are needed (AC1). The expected prepared meals, used for the risk, are also a median.
  - The median replaced the mean of v1.0. With three or four weeks of history, one mistyped log (for example 900 instead of 90) no longer moves the forecast; with two weeks the median equals the mean. The range still shows the outlier, so staff can spot and correct it.
  - The history is the last four weeks only. A dish that has not been logged for four weeks gets no forecast. Patterns over the year (terms, exam periods, holidays) need more history and are left to a future model.
  - The range is the lowest to the highest of those weeks (AC3). The prep suggestion is the lowest, so following it would not have caused a shortage in any of those weeks.
  - The weight uses the kilograms per meal of the weighed logs, or the 0.45 kg default meal weight.
  - Risk is high when the expected leftovers are at least 20% of the expected prepared meals and at least 10 meals, and medium from 10%.
- **Range.** The range is the spread of recent weeks, not a calibrated prediction interval. On the synthetic demo data it contains the actual value on about two days in three.
- **Generation** (`lib/surplus-engine.ts`):
  - When it runs: on every scheduler tick, and immediately when a hall turns forecasting on. It writes the forecasts of today and tomorrow for the halls that opted in.
  - What each forecast stores: its creation time, the model version, and the data it used, namely the weekly values, the kilograms per meal, and the risk (AC2).
  - Idempotence (AC9): a unique key per hall, day, meal service, food category, and model version. Each run writes the new forecasts of a hall and day in one transaction and skips any that an overlapping run wrote first. Only a run that wrote a forecast can alert, and a staff member who already has the high-risk alert for that day gets no second one, even when another meal service becomes forecastable later that day.
  - Forecasts already written are never changed: they record what was predicted. A corrected log changes the forecasts of later days only.
- **Evaluation** (`lib/surplus-dashboard.ts`, AC4, AC5):
  - The actual leftovers on the dashboards always come from the production logs, never from forecasts.
  - A walk-forward backtest over the last 28 days recomputes each day's forecast from the logs before it. It evaluates the method on the current logs, so after a correction it can differ from the forecast that was shown that day.
  - It compares that forecast with the seasonal naive forecast, which is the same weekday last week.
  - It reports the mean absolute error in meals and the share of days inside the range, per hall, meal service, and food category.
- **Context.** Weather readings and campus events are linked to each forecast and shown next to it. The baseline does not use them yet.
- **Isolation** (AC6, AC8):
  - The engine is a separate module, run last in the scheduler tick inside its own error handling. A failure there does not affect settlement, pricing, reminders, or the marketplace.
  - It reads marketplace data and writes only forecasts and alerts.
- **Staff decide.** A forecast never publishes anything and needs no approval step: nothing changes until a staff member acts. Staff review the numbers before they adjust preparation or publish a closing bag (REQ-FUNC-006). The alert for tomorrow is sent on the first scheduler run of the day, and acting on it is always a staff decision.
- **Pending:**
  - context inputs;
  - evaluation on real production logs. The demo data are synthetic, so the reported error demonstrates the evaluation, not the accuracy of the method.

#### REQ-FUNC-022 — Prep Copilot and Digital Twin

**Status:** Planned
**Priority:** Could have

**Statement:**

The future system shall allow authorized staff members to simulate alternative meal-preparation quantities and estimate their potential effects on surplus food, meal availability, and operational outcomes.

**Rationale:**

Simulation can help staff members assess production adjustments before applying them in real dining-hall operations.

**Preconditions:**

- Relevant historical or estimated preparation and demand data are available; in the prototype phase, simulated proxy data will be used.
- The staff member is authorized to access the planning interface.
- A simulation or optimization model is available.

**Acceptance Criteria:**

1. The staff member can specify alternative preparation quantities or other supported operational parameters.
2. The system generates projected outcomes for each valid scenario.
3. The system compares scenarios using documented metrics, including expected surplus and potential meal shortages.
4. Recommendations include the assumptions and relevant uncertainty associated with the projections.
5. Simulations do not modify actual production plans unless an authorized user explicitly approves the proposed change.
6. If the simulation service is unavailable, normal listing and reservation functionality remains operational.

**Verification Method:** Demonstration, scenario-based testing, and comparison with historical operational outcomes where available.

#### REQ-FUNC-023 — Dynamic Pricing Agent

**Status:** Planned
**Priority:** Could have

**Statement:**

The future system shall recommend listing prices or discount ranges based on defined operational factors, including remaining inventory, time until pickup-window closure, and observed demand, subject to documented pricing and fairness constraints.

**Rationale:**

Context-aware pricing can encourage timely food recovery while balancing affordability, waste reduction, and dining-hall operational objectives.

**Preconditions:**

- Valid listing, inventory, and relevant demand data are available.
- Pricing rules and fairness constraints have been configured.
- The pricing recommendation service is available.

**Acceptance Criteria:**

1. The system generates a price or discount recommendation for eligible listings.
2. Recommendations respect configured minimum and maximum prices and discount limits.
3. The system identifies the main operational factors that contributed to a recommendation.
4. The system evaluates recommendations against documented affordability and fairness criteria.
5. Recommended prices do not change published prices automatically unless an explicitly authorized pricing policy permits the change.
6. If the recommendation service is unavailable, the system continues using the configured default pricing rules.

**Verification Method:** Automated rule tests, offline pricing evaluation, fairness analysis, and operational review.

#### REQ-FUNC-024 — Rescue Routing

**Status:** Implemented (verification pending; rule-based, not an AI model)

**Priority:** Should have

**Statement:**

The system shall recommend an appropriate destination for unsold food from a dining hall's listings, considering food safety and handling requirements, destination capacity, time constraints, and operational feasibility. Recommendations are produced by deterministic, documented rules so that every decision is predictable, explainable, and testable. A Staff Member decides whether to act on a recommendation, and high-impact routes require explicit approval before dispatch.

**Rationale:**

Rescue routing helps ensure that food remaining after, or late in, the student marketplace window is directed toward the best available recovery or disposal pathway instead of being discarded. Because food-safety decisions must be auditable, the routing core is rule-based; future AI components may assist around it but shall not override its safety filters.

**Preconditions:**

- The Staff Member is signed in and assigned to a dining hall.
- The listing has unsold units: unclaimed units while the pickup window is open, or units not picked up when the window ended no more than 6 hours earlier.
- At least one active rescue destination (pantry, shelter, staff kitchen, compost, or other) is configured.

**Routing Rules:**

- **Handoff deadline:** pickup-window end plus a 120-minute safe holding time. When the deadline has passed, the food is treated as unfit for people.
- **Quantity and weight:** open listings route only unclaimed units (reserved meals stay with students); closed listings route all units not picked up. Weight = units × the food's catalog unit weight, or a 0.45 kg default when none is recorded (the same default used by the Impact Estimator).
- **Capacity:** a destination is eligible only if its configured daily capacity, minus kilograms already planned or dispatched to it in the last 24 hours, covers the estimated weight.
- **Safety:** food unfit for people is routed only to compost or other disposal paths. Food with any allergen flag is not sent to external donation (pantry or shelter), because allergen labelling cannot be guaranteed off campus; it may go to the staff kitchen.
- **Timing:** pantry and shelter require at least 45 minutes before the deadline; the staff kitchen requires at least 20 minutes; disposal paths have no time limit.
- **Priority among eligible destinations:** pantry, then shelter, then staff kitchen, then compost, then other.
- **Fallback:** the highest-priority compost/other path that is not the recommendation, preferring one with enough capacity.
- **Approval:** required when the estimated weight is 8 kg or more, when the destination is a pantry or shelter, when a human-facing destination has less than 60 minutes left, or whenever only an unchecked fallback is available.

**Acceptance Criteria:**

1. The system lists the candidate destinations that satisfy the safety, capacity, timing, and operational rules above.
2. The system recommends the highest-priority candidate when at least one exists.
3. Each recommendation shows the principal factors behind it: safety outcome, weight to move, remaining capacity, and handling time left.
4. Food past its safe holding time is never recommended for human consumption, and allergen-flagged food is never recommended for external donation.
5. If no feasible destination exists, the system reports that condition and identifies the configured fallback pathway; dispatching to that fallback always requires approval. If no fallback is configured, the system asks staff to handle the food manually.
6. Routes meeting the approval rule are saved as PLANNED and are not DISPATCHED until a Staff Member approves them; the approver is recorded.
7. The system records the recommendation (destination, units, weight, reason, candidates, and whether a fallback was used) and the final disposition: approved, delivered with delivered kilograms, rejected, or cancelled.
8. A listing cannot have more than one live (non-cancelled) rescue dispatch. Concurrent requests for the same listing are serialized.
9. Routing units from a listing that is still on sale removes them from the marketplace. Rejecting or cancelling the route returns them to sale if the pickup window is still open.
10. Withdrawing a listing does not change its rescue dispatch: a PLANNED dispatch still waits for approval or rejection, and a DISPATCHED dispatch stays DISPATCHED until a Staff Member confirms delivery or cancels it, because the routed food has already left the marketplace. Units routed from a listing that is WITHDRAWN or EXPIRED never return to sale, including when the dispatch is later rejected or cancelled.

**Verification Method:** Automated rule tests (`lib/rescue-routing.test.ts`) for priority, safety, allergen, deadline, capacity, fallback, approval, and listing-quantity scenarios; operational demonstration of the plan → approve → deliver and the reject/cancel flows on `/merchant`; and review of the recorded ListingEvent audit trail. End-to-end results are pending entry in §4.1.

#### REQ-FUNC-025 — Impact Estimator

**Status:** Partially implemented (verification pending; the calculation core, persistence, runtime synchronization, and display on the overview and the staff impact report are implemented, while documented emission factors are pending)
**Priority:** Should have

**Statement:**

The system shall estimate the social and environmental impact of food-recovery activities using recorded transaction data and documented calculation methods, extending the current operational impact report (REQ-FUNC-016) with environmental indicators.

**Rationale:**

Impact estimates can help students and campus operators understand the potential benefits of food recovery and monitor sustainability objectives.

**Preconditions:**

- Relevant listing, order, pickup, and quantity data are available.
- Calculation methods and applicable conversion factors have been documented.
- The required reference data are available.

**Acceptance Criteria:**

1. The system reports completed meal pickups and other defined food-recovery metrics.
2. Where sufficient data are available, the system estimates diverted food weight, avoided greenhouse-gas emissions expressed as CO₂e, and other configured environmental indicators.
3. Student savings are calculated using a documented reference price and transaction methodology.
4. Each environmental estimate uses identifiable conversion factors and documented assumptions.
5. The system distinguishes estimated impacts from directly measured quantities.
6. Aggregate reports use consistent calculation methods and avoid counting the same transaction more than once.
7. If required data are missing, the system identifies the affected metric as unavailable or provides a clearly documented estimate with its assumptions.

**Verification Method:** Automated calculation tests (`estimator.test.ts`), reconciliation against transaction records, and analysis of environmental assumptions.

**Current Implementation:**

- A pure calculation module (`lib/estimator.ts`, method version `impact-v1.0`) computes, for each picked-up and non-refunded order, meals rescued (measured), diverted weight, CO₂e avoided, water saved, land saved, and student savings. Each metric carries a basis (MEASURED, ESTIMATED, or UNAVAILABLE) and a note; missing inputs are reported as unavailable rather than as zero, and each order is counted at most once (AC5–AC7).
- Diverted weight uses the food's catalog portion weight. Environmental indicators use the emission factor of the food's category that was valid at pickup time, and each estimate records the factor and its source (AC2, AC4). Student savings use the listing's original price as the reference price and exclude fees (AC3).
- A synchronization module (`lib/sync.ts`) stores the results as impact records, keyed by order and method version, and aggregates them by dining hall. It runs right after each confirmed pickup, on every scheduler tick (for any pickup that still has no record), and from the seed script.
- The overview page and the staff impact report (`/impact`) both read the same aggregate report and show the method version, so they report the same figures for the same dining hall (AC6). The overview is scoped to the staff member's dining hall for staff and covers all halls otherwise.
- Pending: the emission factors in the seed are illustrative and must be replaced by documented sources before figures are reported outside the project (see §4.3).

### 3.3 Quality of Service
#### 3.3.1 Performance
The following are target requirements, not measured results. Until measurements are recorded in §4.1, their status is verification pending.

| ID | Requirement | Verification target |
|---|---|---|
| REQ-NFR-01 | Marketplace browse, reserve, simulated payment, and pickup actions shall respond at p95 ≤ 1.0 s under 20 concurrent users on the reference local setup. | Timed workload against 50 listings, 500 orders, and 200 users. |
| REQ-NFR-02 | Chat requests shall return a complete response at p95 ≤ 15 s and time out within 60 s with an unavailable message. | Timed representative chat evaluation. |
| REQ-NFR-03 | Image matching shall return at p95 ≤ 20 s and time out within 60 s with manual catalog selection available. | Timed labeled image set. |
| REQ-NFR-04 | Settlement and reminder processing shall complete within 2 minutes of their due time while the scheduler is running. | Timestamped idle-system scenario and scheduler logs. |
| REQ-NFR-09 | Voice listing input shall return the transcript and extracted fields, or time out with an unavailable message while the manual form stays available, within 60 s of receiving a recording of at most 60 s. Speech recognition shall not exceed 30 s; if the recognition model does not answer within 30 s, the request shall end with a message that the model could not return an answer within the preset time limit. | Timed set of 10 s to 60 s recordings on the reference host, including a run with the recognition model made unavailable or slowed beyond 30 s. A p95 target will be added once the first measurement is recorded (§4.2). |

#### 3.3.2 Security
The application shall enforce authenticated sessions and role-based access. Passwords shall be stored only as scrypt hashes. Before deployment, operators shall run `pnpm db:migrate-passwords`; verification shall confirm zero stored passwords without the `scrypt$` prefix. New seed accounts shall also use scrypt. Login rejects any non-scrypt stored value. The scheduler endpoint (`/api/scheduler/tick`) shall accept only POST requests and shall require the `x-cron-secret` header to match `CRON_SECRET`, compared in constant time. Order details, including pickup codes, shall be visible only to the student who owns the order and to staff members of the order's dining hall; the public overview shall show aggregate figures only. Campus administrators shall see aggregate figures of every dining hall and no individual orders. Surplus forecasts and production logs shall be visible to the staff members of their own hall and to campus administrators. Only staff members of a hall can write its production log or turn its forecasting on or off. The conversational assistant shall expose only the signed-in user's order data, and only the surplus forecasts within the caller's scope. The image-matching endpoint shall require the Staff Member role and validate uploaded files by type, size, and signature. The voice-listing endpoint shall require the Staff Member role and accept only mono 16 kHz 16-bit WAV recordings of at most 60 seconds. Notification queries and mutations shall be scoped to the signed-in user. In local deployments, PostgreSQL and Ollama shall listen only on the loopback interface unless a firewall restricts access to them (SAD §3.5). Login rate limiting remains an open implementation requirement and must be completed before non-local deployment.

#### 3.3.3 Reliability
The system shall maintain consistent inventory and order status by using conditional database updates. Payment holds last 10 minutes; expired unpaid orders release one unit of stock and a SOLD_OUT listing returns to ACTIVE. Payment succeeds only while the order remains PENDING_PAYMENT and within its hold. Pickup requires a matching code and only one RESERVED-to-PICKED_UP transition may succeed. Settlement runs from the one-minute local scheduler as well as on application requests. In-app notifications and reminders shall be written in the same database transaction as the state change or reminder flag that causes them, so that each is created exactly once, even when scheduler runs overlap or a process stops between the two writes. Paid orders that reach the end of their pickup window currently receive a full simulated refund and enter EXPIRED; listing withdrawal refunds paid orders and marks them CANCELLED. Once the no-show policy (REQ-FUNC-030) is implemented, uncollected paid orders enter NO_SHOW with a partial simulated refund instead of EXPIRED. The chat assistant is read-only and must fail gracefully without blocking marketplace features when Ollama is unavailable. Surplus forecasts are written at most once per dining hall, day, meal service, food category, and model version. A hall's high-risk alert is written in the same transaction as its forecasts, so overlapping scheduler runs neither duplicate forecasts nor send the alert twice. The forecast step runs last in each scheduler tick, and its failure does not affect the other steps.

Order lifecycle overview (current behavior):

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT: reserve / stock held
    PENDING_PAYMENT --> RESERVED: payment confirmed within 10 min
    PENDING_PAYMENT --> EXPIRED: hold expires / stock released
    PENDING_PAYMENT --> CANCELLED: listing withdrawn
    RESERVED --> PICKED_UP: staff enters matching code in window
    RESERVED --> EXPIRED: pickup window ends / full simulated refund
    RESERVED --> NO_SHOW: planned (REQ-FUNC-030) / partial simulated refund
    RESERVED --> CANCELLED: listing withdrawn / full simulated refund
    PICKED_UP --> [*]
    EXPIRED --> [*]
    CANCELLED --> [*]
    NO_SHOW --> [*]
```

#### 3.3.4 Availability
| ID | Requirement | Verification target |
|---|---|---|
| REQ-NFR-05 | Core marketplace workflows shall remain usable when Ollama is unavailable. | Disable Ollama and complete listing, reservation, payment, and pickup workflows. |
| REQ-NFR-06 | The interface shall support current Chrome, Edge, Firefox, and Safari, keyboard navigation, and programmatic labels for form fields. | Browser spot checks and keyboard-only review. |
| REQ-NFR-07 | The local reference environment shall provide at least 16 GB RAM; CPU-only inference is supported with no guaranteed AI latency. Ollama is a separate persistent service hosting `qwen2:7b`, `qwen2.5vl:3b`, and `frozenlab/qwen3-asr:0.6b`. | Record host configuration and verify degraded behavior when models are unavailable. |
| REQ-NFR-08 | The service shall target 99% availability during dining-hall operating hours, excluding planned maintenance. | Measure uptime across a one-week operating-period window; evidence pending. |

### 3.4 Compliance
The system shall handle student and staff account data in accordance with the Personal Information Protection Law of the PRC (PIPL). Stored personal data are name (display), email (login/contact), role (authorization), dining hall (staff scope), orders (reservation and settlement), notifications (service messages), sessions (authentication), and the staff member who last saved each production log entry (accountability; the link is cleared when the account is deleted). Chat messages and uploaded meal images are processed locally and are not persisted by the application; temporary image files are deleted after processing. Personal data shall be retained as follows: sessions expire after 7 days and shall be deleted once expired; notifications shall be deleted 90 days after creation; orders shall be kept for 1 year for settlement and refund records and then anonymized. Account deletion shall delete the user's sessions and notifications and anonymize their orders. Session and notification retention are enforced by the scheduler; order anonymization and account deletion are not yet implemented and are release requirements to resolve before production use (SAD §3.3, Table 30). Dining-hall operators own food-safety and allergen rules. Listing pages must direct users with severe allergies to verify information with staff; catalog data are operator-provided and are not a safety guarantee.

Use-case participants are Guest, Student, Staff Member, Campus Administrator, and the local scheduler. Guests browse the public overview; Students browse/filter, reserve, pay, view pickup codes, and receive reminders; Staff Members publish/withdraw listings, confirm pickups, view reports, log production, and turn the surplus forecast on or off; Campus Administrators view the campus dashboard; the scheduler settles due orders, sends reminders, and writes surplus forecasts. Detailed sequence diagrams, state machines, and the data model are provided in the Software Architecture Document (`docs/SAD.md`).

```mermaid
flowchart LR
    G[Guest] --> B[Browse overview]
    S[Student] --> L[Sign in]
    S --> F[Browse and filter meals]
    S --> R[Reserve and pay]
    S --> C[View pickup code]
    S --> N[Receive notifications]
    M[Staff Member] --> L
    M --> P[Publish or withdraw listing]
    M --> U[Confirm pickup with code]
    M --> D[View dashboard and impact report]
    M --> PL[Log production and use the forecast]
    A[Campus Administrator] --> L
    A --> CD[View campus dashboard by dining hall]
    T[Local scheduler] --> X[Settle expired orders]
    T --> N
    T --> SF[Write surplus forecasts and alerts]
```

### 3.5 Design and Implementation
The system shall continue to use a layered architecture with clear separation between user interface, service logic, and persistence; the Software Architecture Document (`docs/SAD.md`) describes the layers, modules, runtime behavior, and deployment. The current data model includes User, DiningHall, Food, Listing, Order, Notification, and AuthSession, plus RescueDestination, RescueDispatch, and ListingEvent for rescue routing, EmissionFactor and ImpactRecord for impact estimation, and DailyProduction, SurplusForecast, ModelVersion, WeatherObservation, and CampaignEvent for surplus forecasting. The schema also contains tables reserved for planned features (pricing policies and price history, listing drafts, media assets, and simulation scenarios); they are not used at runtime yet.

Key implementation units of the current prototype:

- Conversational assistant: authenticated API route (`app/api/chat/route.ts`), local Ollama client with a tool-calling loop (`lib/ollama.ts`), bounded data-access tools (`lib/chat-tools.ts`), floating chat widget (`app/components/ChatWidget.tsx`).
- Rescue routing: pure routing rules and listing helpers (`lib/rescue-routing.ts`, unit-tested in `lib/rescue-routing.test.ts`), database helpers for destination capacity and dispatch links (`lib/rescue-dispatch.ts`), server actions to plan, approve, complete, and cancel routes (`app/actions.ts`), and the rescue-routing panel on `/merchant`.
- Image-based food selection: authenticated staff member endpoint (`app/api/food-image-match/route.ts`), client upload component (`app/components/FoodImageMatcher.tsx`), Python matcher (`app/scripts/classify_meal.py`) using `OLLAMA_VISION_MODEL` independently of the chat model.
- Voice listing input: authenticated staff member endpoint (`app/api/voice-listing-assistant/route.ts`) that transcribes a WAV recording with `OLLAMA_ASR_MODEL` and extracts listing fields with `OLLAMA_MODEL`, and a client recorder (`app/components/VoiceListingAssistant.tsx`) that converts audio to 16 kHz mono WAV and fills only the extracted form fields.
- Notifications: event triggers in server actions and the order-lifecycle module, timed reminders (`lib/reminders.ts`) run by the secret-protected scheduler endpoint (`app/api/scheduler/tick/route.ts`), a scheduler sidecar (`cron.js`) started together with the development server, and the notifications panel (`app/components/Notifications.tsx`).
- Rule-based automatic discounts: the one-minute protected scheduler calls a deterministic pricing module (`lib/dynamic-pricing.ts`), which evaluates opted-in listings no more often than every 10 minutes and stores the last review reason.
- Payment and settlement: reservation and payment server actions (`app/actions.ts`) and the settlement module (`lib/order-lifecycle.ts`).
- Impact estimation: pure calculation module (`lib/estimator.ts`, unit-tested in `estimator.test.ts`) and a synchronization and reporting module (`lib/sync.ts`) that stores impact records and aggregates them for the overview page.
- Surplus forecasting and the production log:
  - the pure method, evaluation, and production-log rules (`lib/surplus-forecast.ts`, unit-tested in `lib/surplus-forecast.test.ts`);
  - the database layer for generation and logging (`lib/surplus-engine.ts`);
  - the read model of the dashboards (`lib/surplus-dashboard.ts`);
  - server actions for the opt-in and the production log (`app/forecast-actions.ts`);
  - the staff page (`app/forecast/page.tsx`) and the campus dashboard (`app/admin/page.tsx`), with shared view and chart components (`app/components/SurplusDashboardView.tsx`, `app/components/SurplusChart.tsx`);
  - a step in the scheduler endpoint (`app/api/scheduler/tick/route.ts`).

### 3.6 AI/ML
Two AI components are operational in the current prototype, both running on locally hosted Ollama models:

1. Conversational Marketplace Assistant (REQ-FUNC-019)
   - Answers questions over live data through read-only tool calling (listings, dining halls, own orders, current time).
   - Handles general questions and small talk without tools; fails gracefully when the model server is unavailable.

2. Multimodal Listing Copilot (REQ-FUNC-020; image and voice-assisted form population available, model evaluation pending)
   - Accepts meal photos and suggests an existing Food catalog item in the staff member listing form, using constrained JSON output and catalog-ID validation.
   - Image processing only suggests the catalog food and never publishes a listing.
   - Voice input is transcribed locally and extracts clearly spoken catalog food, quantity, original price, discount, and pickup times; only non-null fields are filled and staff review and submit the listing.
   - Suggestions for descriptions and other unlisted fields remain future extensions.

The current rule-based markdown policy (REQ-FUNC-026) and the current rescue router (REQ-FUNC-024) are deterministic business logic, not AI models, and the current impact estimator (REQ-FUNC-025) is likewise a deterministic calculation, as is the current surplus forecast (REQ-FUNC-021), a statistical baseline. REQ-FUNC-023 remains a future advanced Dynamic Pricing Agent. The current AI components demonstrate the privacy-preserving, locally hosted approach that future predictive modules will follow. The future product direction adds the following AI modules:

AI acceptance targets for the current locally hosted features (not yet measured): the chat evaluation set shall contain 40 questions across live listings, own orders, pickup codes, allergens, time, small talk, prompt injection, cross-user data requests, and prohibited order changes; run each three times. Allergen filtering and privacy cases require 100% correct outcomes, and other answers require at least 90% correctness. The image matcher shall be measured on labeled images in `docs/sample_food_images/` plus 20 additional labeled images, with ≥80% top-1 accuracy and 100% invalid-file rejection. Re-evaluation is required when `OLLAMA_MODEL` or `OLLAMA_VISION_MODEL` changes. The additional 20-image set and recorded evaluation results are not yet present.

1. Predictive Surplus Engine (REQ-FUNC-021; statistical baseline implemented)
   - Current baseline: the median leftovers of the same weekday in the previous four weeks, from the production log, with the range of those weeks and a prep suggestion. It is evaluated against the same weekday last week.
   - Future model inputs: POS sales, menu data, recipes, weather, campus events, class schedules, historical waste, exam periods, and holidays.
   - With several years of production logs, a model can learn when halls are closed (weekends, national holidays) and which dishes are seasonal, instead of the baseline's fixed four-week window.
   - Future outputs: expected leftovers with a calibrated prediction interval and the probability of surplus, in addition to the current range and prep suggestion.
   - A model-based forecast replaces the baseline only if it has a lower error on held-out real production logs.

2. Prep Copilot + Digital Twin (REQ-FUNC-022)
   - Simulates how reducing prep quantities or shifting meal availability changes surplus outcomes.
   - Uses forecasting, simulation, and optimization logic.

3. Dynamic Pricing Agent (REQ-FUNC-023)
   - Uses contextual pricing to balance student savings, waste reduction, merchant outcomes, and fairness constraints.
   - The system shall enforce fairness caps to avoid price exploitation.

4. Rescue Router (REQ-FUNC-024; rule-based core implemented)
   - The current router recommends the next best destination (pantry, shelter, staff kitchen, or compost) with deterministic safety, capacity, timing, and priority rules.
   - The rule-based core remains the authority for food-safety decisions. Future AI assistance may be layered around it without overriding its filters:
     - plain-language explanations of each decision generated by the local model, with the current rule text as fallback;
     - earlier rescue planning driven by the Predictive Surplus Engine (REQ-FUNC-021); the campus dashboard already compares today's expected surplus with destination capacity, read-only;
     - learned ranking among destinations that already passed every rule, informed by completed deliveries;
     - routing and volunteer logistics, including additional campus kitchens.

5. Impact Estimator (REQ-FUNC-025; deterministic calculation core implemented)
   - Measures meals rescued, kilograms diverted, CO₂e avoided, water saved, and student savings.
   - Provides a real-time account of impact for each transaction or operational cycle.

The current release's automatic discount behavior (REQ-FUNC-026) and rescue routing (REQ-FUNC-024) are deterministic rules, not AI agents. The advanced Dynamic Pricing Agent (REQ-FUNC-023) remains a future roadmap feature. Any future model-driven decision that materially affects pricing, donation destination, or large-scale operational commitments shall include human review.

## 4. Verification
Verification is performed at two levels: the current prototype and the future AI extension. Current requirements are verified through functional validation, demonstration, and inspection. Future AI features shall be validated through model evaluation, operational review, and fairness checks in addition to functional testing.

- Prototype requirements are verified by login, reservation, payment, pickup, notification, and dashboard workflows.
- The chat assistant is verified through authenticated and unauthenticated endpoint tests, tool-usage demonstrations (listings, orders, allergens, time), and service-unavailable fallback checks.
- The image matcher is verified through upload validation checks, catalog-constrained matching against labeled meal photos, and manual-fallback checks.
- Forecasting requirements are evaluated with a walk-forward backtest against the seasonal naive forecast (mean absolute error and range coverage). A future model-based forecast shall also be evaluated for interval calibration and operational usefulness.
- Pricing recommendations shall be reviewed for fairness, transparency, and avoidance of exploitative behavior.
- Routing recommendations shall be checked against destination feasibility and campus operational constraints.
- Impact calculations shall be validated against transaction data and environmental assumptions.

### 4.1 Verification Traceability for Functional Requirements

Week 13 regression run: all 54 executable checks passed (31 unit, 15 integration, and 8 authenticated HTTP smoke checks), together with the migration, drift check, clean seed, and ESLint. The Week 13 results below come from a controlled test environment with synthetic data (Node 22, disposable PostgreSQL 16 databases, Ollama 0.12.8); they do not represent production-wide performance.

| ID | Verification activity | Expected evidence | Test ID | Run date | Result |
|----|----------------------|-------------------|---------|----------|--------|
| REQ-FUNC-001 | Sign in with valid and invalid credentials | Correct dashboard after login; generic error on failure | — | — | Verification pending |
| REQ-FUNC-002 | Sign up with valid, malformed, and duplicate inputs | Account created and redirected; clear errors for invalid or duplicate inputs | — | — | Verification pending |
| REQ-FUNC-003 | Request `/merchant`, `/impact`, `/forecast`, and `/admin` as each role and while signed out | Redirects to the login page or the role's own workspace; staff member actions rejected for students and administrators | `lib/access-scope.test.ts`, `tests/e2e/smoke.test.ts` | 2026-12-09 | Role home pages and sign-in redirects: unit 2/2 pass; `/admin` and `/forecast` access by role: HTTP 2/2 pass; rest of the activity pending |
| REQ-FUNC-004 | Log in, inspect the session record, then log out | Hashed token with expiry in AuthSession; record deleted and cookie cleared on logout | — | — | Verification pending |
| REQ-FUNC-005 | Open `/` signed out and try to reserve | Listings preview visible; reservation attempt leads to login; no other user's orders shown | `tests/integration/access-control.test.ts`, `tests/e2e/smoke.test.ts` | 2026-11-30 | AC3 (orders of others hidden from guests): integration 1/1 and HTTP 1/1 pass (SAD D-2 resolved); rest of the activity pending |
| REQ-FUNC-006 | Publish valid and invalid listings; submit the same listing concurrently | Valid listing appears for students; invalid inputs rejected; at most one active listing of a dish per hall | `tests/integration/concurrency.test.ts` | 2026-11-30 | Duplicate prevention under concurrent submissions: 2/2 pass; rest of the activity pending |
| REQ-FUNC-007 | Withdraw an active listing and attempt to reserve it | Listing WITHDRAWN and hidden; paid orders cancelled and refunded | — | — | Verification pending |
| REQ-FUNC-008 | Compare listing cards with database records | Only available listings shown, with complete and accurate details | — | — | Verification pending |
| REQ-FUNC-009 | Filter by hall and exclude allergens | Matching listings only; excluded-allergen meals hidden; meals with an empty allergen array stay eligible (AC4) | `lib/allergen-filter.test.ts` | 2026-12-11 | Shared allergen filter: 2/2 pass. Demonstration against catalog data pending |
| REQ-FUNC-010 | Reserve a listing, including the last unit and a sold-out listing | Inventory decrements atomically; SOLD_OUT at zero; no overbooking | — | — | Verification pending |
| REQ-FUNC-011 | Pay for an order and confirm payment twice | Single PENDING_PAYMENT → RESERVED transition; `paidAt` recorded | — | — | Verification pending |
| REQ-FUNC-012 | Expire and withdraw listings; settle twice | Full refunds recorded once; unpaid orders expire without refund | `tests/integration/concurrency.test.ts` | 2026-11-30; Week 13 | Concurrent settlement of a missed paid order (one refund, one notification): 1/1 pass. Week 13: concurrent settlement produced one expiry, one refund, and one notice per recipient. Rest of the activity pending |
| REQ-FUNC-013 | Pay for two orders and inspect the codes | Unique `XXXX-XXXX-XX` codes visible only to the order owner | `tests/integration/access-control.test.ts`, `tests/e2e/smoke.test.ts` | 2026-11-30 | AC4 (code hidden from other students and visitors): integration 1/1 and HTTP 3/3 pass (SAD D-4 resolved); code format check pending |
| REQ-FUNC-014 | Confirm pickup as the owning hall and as another hall | PICKED_UP for the owning hall only; no double confirmation | — | — | Verification pending |
| REQ-FUNC-015 | Compare dashboard metrics with database records | Totals reconcile; only PICKED_UP orders counted | — | — | Verification pending |
| REQ-FUNC-016 | Open `/impact` as a staff member and as a student | Seven-day rescued-meal view for own hall; students redirected | — | — | Verification pending |
| REQ-FUNC-017 | Trigger order events and open the notifications panel | Event notifications appear once per event; unread badge and mark-as-read work | `tests/integration/access-control.test.ts` | 2026-11-30 | AC5 (only own notifications can be marked as read): 1/1 pass (SAD D-3 resolved); panel demonstration pending |
| REQ-FUNC-018 | Run the reminder sweep twice against controlled pickup windows | Each timed reminder sent exactly once, with food name and pickup code | `tests/integration/concurrency.test.ts` | 2026-11-30 | AC3 (exactly once with overlapping ticks and after an interrupted tick): 3/3 pass (SAD D-9 resolved); timing check pending |
| REQ-FUNC-019 | Ask listing, order, allergen, time, and forecast questions with and without a session | Live-data answers for signed-in users; HTTP 401 otherwise; forecasts only within the caller's scope | `tests/integration/surplus-forecast.test.ts`, `lib/chat-grounding.test.ts`, `lib/allergen-filter.test.ts`, chat evaluation (`docs/testing/verification.md`) | 2026-12-11 | AC8 (forecast tool offered to staff members and administrators only, within their scope): 1/1 pass. Chat evaluation replay of 2026/12/11 (40 prompts × 3 runs, graded by two local models under the version 2.0 allergen rule): 120/120 HTTP 200; allergen answers 18/18 with both graders; overall 95/120 and 100/120; privacy prompts 9/12 and 10/12 against 100%; other prompts 68/90 and 72/90 against 90%. The Week 13 allergen grades used an incompatible rubric and are not used. The chat tool and the marketplace now share one allergen filter, and order, time, and location answers use grounded tool fields (unit tests pass). A new evaluation after these changes is pending |
| REQ-FUNC-020 | Upload a labeled meal photo and an invalid file | Correct catalog selection; invalid files rejected; manual fallback works | — | — | Verification pending |
| REQ-FUNC-024 | Run routing rule scenarios; plan, approve, deliver, reject, and cancel routes on `/merchant` | Safety, allergen, capacity, deadline, and priority rules hold; approval enforced; no duplicate dispatch; disposition recorded; routed units never return to sale after withdrawal or expiry (AC10) | `lib/rescue-routing.test.ts`, `tests/integration/data-lifecycle.test.ts` | 2026-11-30; Week 13 | Unit rules: 15/15 pass; dispatch-to-listing foreign key: 1/1 pass; the rescue tables now have a migration (SAD D-1 resolved). Week 13: concurrent planning produced one dispatch; concurrent planning, withdrawal, and cancellation stayed consistent; the 18 routed units did not become sellable again. End-to-end verification on `/merchant` and an automated check of AC10 pending |
| REQ-FUNC-025 | Run the calculation tests; compare impact records with picked-up orders; check missing-data cases | Correct metric bases; no double counting; unavailable metrics never shown as zero | `estimator.test.ts`, `tests/integration/data-lifecycle.test.ts` | 2026-11-30; Week 13 | Unit calculations: 10/10 pass; runtime synchronization and report consistency: 2/2 pass (SAD D-5, D-6 resolved). Week 13: 20 picked-up orders gave 20 rescued meals and $100.00 of student savings, both correct; CO₂ was shown as 0 kg with 0% factor coverage, which failed this requirement. Corrected: an environmental total with no computable value is now shown as "Unavailable" on the overview and impact pages. End-to-end verification pending |
| REQ-FUNC-026 | Run rule scenarios for weak/strong demand, inventory, urgency, cadence, cap, and price snapshots | Only opted-in listings receive monotone 5-point markdowns; cap 80%; existing orders unchanged | — | — | Verification pending |
| REQ-FUNC-021 | Run the method and evaluation tests; generate forecasts twice and concurrently; compare the backtest with the seasonal naive forecast | One forecast per hall, day, meal service, food category, and model; stored inputs; one alert; none for halls that opted out; error and range coverage per series | `lib/surplus-forecast.test.ts`, `lib/surplus-regression.test.ts`, `tests/integration/surplus-forecast.test.ts`, `tests/integration/surplus-regression.test.ts` | 2026-12-10 | Method (median, robust to one mistyped week) and evaluation: unit 12/12 pass; opt-in, overlapping ticks, and stored inputs: integration 3/3 pass; one alert per hall and day across meal services, a partial overlap that still writes the other forecasts, and alert text naming the dates: integration 3/3 pass. On the synthetic seed data, the baseline's mean absolute error was 2.6 meals against 3.0 for the naive forecast, with 65% of days inside the range, the same as with the mean of v1.0. This demonstrates the evaluation; it is not evidence of accuracy. Evaluation on real logs pending |
| REQ-FUNC-027 | Save valid and invalid entries; save the same service twice; open `/forecast` as each role | Rules enforced with a message; one row per hall, day, meal service, and food category, corrected in place with the last author; staff members only | `lib/surplus-forecast.test.ts`, `lib/surplus-regression.test.ts`, `tests/integration/surplus-forecast.test.ts`, `tests/integration/surplus-regression.test.ts`, `tests/e2e/smoke.test.ts` | 2026-12-10 | Entry rules, including plain decimal weights and 0 kg not counted as weighed: unit 4/4 pass; correction without duplicates and missing-log warnings from a series' first log: integration 2/2 pass; page access by role and an unknown error code in the address: HTTP 2/2 pass; manual browser check of the form (valid entry, invalid entry, opt-out, opt-in): pass |
| REQ-FUNC-028 | Open `/admin` as each role and while signed out; filter by a hall and by an unknown hall; open `/` as an administrator; load the read model for one hall | Administrators only; the filter works; an unknown hall returns the full view; no individual orders; only the halls in scope | `tests/e2e/smoke.test.ts`, `lib/access-scope.test.ts`, `tests/integration/surplus-forecast.test.ts` | 2026-12-09 | Access, filter, and the administrator's overview: HTTP 3/3 pass; scope rules (no orders, forecast scopes): unit 4/4 pass; read model limited to the halls in scope: integration 1/1 pass; dashboard demonstration pending |

### 4.2 Non-Functional Verification

| ID | Verification activity | Expected evidence | Test ID | Run date | Result |
|----|-----------------------|-------------------|---------|----------|--------|
| REQ-NFR-01 | Measure core workflows under the reference workload | p95 ≤ 1.0 s at 20 concurrent users | Week 13 benchmark (20 concurrent users, one batch per run, two runs) | Week 13 | Not yet met. First run / repeat: browse 1,390 ms / 859 ms, reserve 261 / 142 ms, pay 424 / 245 ms, confirm pickup 823 / 403 ms. Reserve, pay, and pickup were under 1.0 s in both runs; browse missed the target on the first run by 390 ms. Results come from a shared host and must be repeated before compliance is claimed |
| REQ-NFR-02 | Measure chat response and timeout behavior | p95 ≤ 15 s; timeout by 60 s | Chat evaluation (120 responses, Week 13 and replay of 2026/12/11); AI failure-path test | Week 13; 2026-12-11 | Not met: p95 28.67 s in Week 13 and 17.082 s in the 2026/12/11 replay, against 15 s (Week 13 median 2.96 s; slowest successful response 50.85 s). Timeout behavior met: no response exceeded the 55 s budget (SAD D-7 resolved), and a stalled chat model returned HTTP 503 after 55.04 s |
| REQ-NFR-03 | Measure image matching and fallback | p95 ≤ 20 s; timeout by 60 s | Week 13 AI failure-path test | Week 13 | Timeout and validation met: a stalled image model returned HTTP 503 after 45.38 s, and four invalid uploads were rejected in at most 0.08 s each (SAD D-8 resolved). p95 of successful matches pending the 25-photo evaluation |
| REQ-NFR-04 | Observe settlement/reminder timing while idle | Due work completed within 2 minutes | Week 13 scheduler timing test (one real scheduler run) | Week 13 | Met: an expired unpaid hold released its unit and an opening reminder was generated 52.54 s after the work became due (limit 120 s); the scheduler request was acknowledged in 163 ms |
| REQ-NFR-09 | Measure voice input on 10 s to 60 s recordings | Answer or fallback within 60 s; recognition timeout at 30 s; p95 recorded | Week 13 AI failure-path test | Week 13 | Timeout met: a stalled speech model returned HTTP 504 after 30.08 s, and a malformed WAV file was rejected with HTTP 415 in 0.03 s. Manual listing entry stayed available. p95 on 10 s to 60 s recordings pending |
| REQ-NFR-05–08 | Test degraded operation, browser/accessibility support, reference setup, and availability | Recorded manual review and uptime results | Week 13 resilience test (AI unavailable) | Week 13 | Degraded operation met: with the AI unavailable, chat returned HTTP 503 without hanging, and the manual order lifecycle (publish, reserve, pay, pickup code, confirm) succeeded, with 21 flows reaching PICKED_UP (1 observed, 20 simulated). Browser and accessibility support, reference setup, and availability pending |

### 4.3 Known Limitations of the Current Prototype

The following limitations are known and accepted for this phase; they are documented here so that reviewers can distinguish design decisions from defects.

- Payments and refunds are simulated; no real money moves and no external payment provider is integrated.
- Notifications are in-app only; there is no push, SMS, or email channel.
- The scheduler endpoint requires `CRON_SECRET`; the scheduler and application must be configured with the same value.
- Staff Member and Campus Administrator accounts are provisioned through the seed script or directly in the database, not through self-service signup.
- Students cannot cancel a reservation themselves; refunds occur only when a listing expires or is withdrawn.
- Login rate limiting, account deletion, order anonymization, and a backup policy are not implemented and must be resolved before production deployment. Expired sessions and notifications older than 90 days are already deleted by the scheduler.
- Reservation is limited to one unit per order, Student accounts, and two open orders per student per listing.
- Listing administration, dining-hall management, and staff-account management have no user interface in this phase; the development team maintains these records through seed data or database operations. The campus dashboard (REQ-FUNC-028) is read-only and does not change this.
- The system currently uses EXPIRED and a full simulated refund for paid orders that miss their pickup window. The NO_SHOW state, the partial refund and the block for repeated no-shows are specified in REQ-FUNC-030 and are planned.
- Chat assistant answer quality depends on the locally hosted model; small models may occasionally summarize imperfectly even though the underlying data is correct.
- The meal image matcher only selects from existing catalog foods; it does not create new catalog entries or fill other listing fields.
- Rescue routing: the prototype has no separate operator role, so the Staff Member who plans a route can also approve it; the approver is recorded. Rescue destinations and their daily capacities are maintained through seed data on behalf of campus operations and the rescue partners (SAD §3.3.4). Each RescueDispatch references its listing through a foreign key; the RESCUE_ROUTE_CREATED ListingEvent records the decision and the units taken off sale. The allergen rule is deliberately conservative, and safe holding time is a single 120-minute value for all food categories.
- Impact estimation is partial: the emission factors in the seed are illustrative and must be replaced by documented sources before any figure is reported outside the project.
- Automatic pricing keeps only the most recent review reason on the listing; no history of price changes is stored yet.
- The database schema contains tables reserved for planned features (pricing policies and price history, listing drafts, media assets, and simulation scenarios). They are populated only by the seed script and are not used at runtime.
- Surplus forecasting:
  - The forecast is a statistical baseline, and the demo production logs, weather readings, and campus events are synthetic, generated by the seed script. The error figures on the dashboards show how the evaluation works, not how accurate the method is.
  - Weather and events are shown as context but not used by the baseline.
  - There is no interface for entering campus events and no weather service; both come from seed data.
  - Forecast ranges are the spread of recent weeks, not calibrated intervals.
  - A forecast already written is not updated when a log it used is corrected; the median limits the effect of one wrong log when there are three or more weeks of history.
  - The missing-log warning does not know when a hall is closed, so a hall that never opens on a given weekday sees those days as missing.
  - The campus time zone (Asia/Shanghai) and the two meal services (lunch and dinner) are fixed.
- An architecture conformance review (SAD §2.2.2, 2026-11-21) recorded deviations between the prototype and this specification. Deviations D-1 to D-11 were corrected on 2026-11-30, with test evidence in §4.1 and §4.2: the missing migration was added and CI now detects drift between the schema and the migrations, and the deviations affecting REQ-FUNC-005, REQ-FUNC-013, REQ-FUNC-017, REQ-FUNC-018, REQ-FUNC-025, REQ-NFR-02, and REQ-NFR-03 were fixed. D-12 to D-15 remain open as design debt or are accepted; SAD Table 12 gives the owner, target, and rationale of each.

## 5. Appendices
### Appendix A: Current Core Routes

| Route | Description |
|-------|-------------|
| `/` | Public overview page (marketplace preview for guests) |
| `/login` | Login page |
| `/signup` | Student account creation |
| `/student` | Legacy entry point; redirects to `/orders` |
| `/orders` | Student workspace: available meals, reservations, and pickup codes |
| `/merchant` | Staff Member dashboard for listing publication, pickup confirmation, and rescue routing |
| `/impact` | Staff Member impact report (rescued meals, savings) |
| `/forecast` | Staff Member surplus-forecast page: opt-in, the forecast of the own hall, and the daily production log |
| `/admin` | Campus Administrator dashboard: the surplus forecast of every hall or one hall, read-only |
| `/pay/[ref]` | Simulated payment page for a reservation |
| `/api/chat` | Authenticated conversational-assistant endpoint |
| `/api/food-image-match` | Staff-only image-to-food catalog suggestion endpoint |
| `/api/voice-listing-assistant` | Staff-only voice transcription and listing-field extraction endpoint |
| `/api/scheduler/tick` | Secret-protected scheduler endpoint (POST only), invoked by the local scheduler every minute: settlement, automatic discounts, reminders, impact records, retention, and surplus forecasts |

### Appendix B: Current Data Model Summary

- User: identity, role (student, staff member, or campus administrator), dining hall assignment, authentication, and session relationships.
- DiningHall: dining location and associated staff members/listings, and whether the hall uses surplus forecasting (off by default).
- Food: catalog entry with name, description, allergens, category, and portion weight (the last two feed the impact estimator); allergen preferences are page filters only and are not stored on user accounts.
- Listing: meal offer with price, quantity, discount, and pickup schedule, linked to a Food record; optional rule-based pricing stores opt-in, last review time, and the last decision reason.
- Order: reservation with simulated payment state, refund fields, pickup confirmation state, and per-order reminder flags (`reminderOpenSent`, `reminderCloseSent`).
- Notification: in-app message addressed to one user, with read/unread state and timestamp.
- AuthSession: hashed session token with expiry tracking.
- RescueDestination: configured recovery or disposal destination (pantry, shelter, staff kitchen, compost, other) with optional daily capacity in kg and an active flag.
- RescueDispatch: a routed batch of food from a dining hall to a destination, with the listing it came from, weight, category, notes, and status (PLANNED, DISPATCHED, COMPLETED, CANCELLED).
- ListingEvent: audit log of listing events, including the RESCUE_ROUTE_* recommendation and disposition records.
- EmissionFactor: per-category conversion factors (CO₂e, water, and land per kilogram of food) with a source and a validity start date.
- ImpactRecord: impact metrics of one picked-up order under one calculation method, each with its basis (measured, estimated, or unavailable) and the assumptions used.
- DailyProduction: the production log of one hall, day, meal service, and food category: meals prepared, sold, and left over, the optional leftover weight, and the staff member who saved it.
- SurplusForecast: the forecast of one hall, day, meal service, and food category under one model version: expected leftover meals and weight, range, prep suggestion, the inputs used, and links to the weather reading and campus event shown as context.
- ModelVersion: the forecasting method and version that produced each forecast.
- WeatherObservation and CampaignEvent: weather readings and campus events shown next to the forecast (seed data in this phase).
- Reserved for planned features (not used at runtime): ListingDraft, MediaAsset, PricingPolicy, PriceChange, and SimulationScenario.

### Appendix C: Future AI Roadmap Summary

- Sense → Predict → Prevent → Price → Personalize → Pickup → Prove → Learn
- Multi-objective optimization across food recovery, student access, campus sustainability, and operational ease.
- Human oversight remains required for any high-impact allocation or pricing decision.

### Appendix D: Local Development Commands

```bash
pnpm install
docker compose up -d
pnpm db:migrate                       # apply the committed migrations (uses prisma7.config.ts)
pnpm db:generate                      # generate Prisma Client
pnpm db:seed                          # destructive: recreates the demo data
ollama pull qwen2:7b                  # local model for the chat assistant and voice field extraction
ollama pull qwen2.5vl:3b              # local vision model for meal photo matching
ollama pull frozenlab/qwen3-asr:0.6b  # local voice transcription for listing input
python3 -m pip install -r requirements.txt  # Pillow, used by the meal photo matcher
pnpm dev                              # starts Next.js and the scheduler (settlement, discounts, reminders, retention, forecasts)
pnpm test                             # unit tests
pnpm test:integration                 # integration tests (migrated, disposable database)
pnpm db:check-drift                   # exit code 2 if the migrations do not produce the schema
```
