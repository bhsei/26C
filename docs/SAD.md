# Software Architecture Document
## For SecondHelping

Version 1.6

Prepared by Bianca Zavadisk, Geming Wu, Gabriel Silva, Marwen Jadlaoui and Zamo Rzgar

Beihang University · Software Engineering · Team: The Debuggers

| Content owner | Document number | Release/Revision | Release/Revision date |
|---------------|-----------------|------------------|-----------------------|
| The Debuggers | SH-SAD-001 | 1.6 | 2026/12/10 |

*All future revisions to this document shall be approved by the content owner prior to release.*

This document follows the SEI "Views and Beyond" Architecture Documentation Template of 05 February 2006 [SEI 2006]. It describes the architecture of the SecondHelping prototype on branch `main` at the revision baseline stated in Section 1.1, and traces it to the Software Requirements Specification v1.8 [SRS].

## Table of Contents
* [Revision History](#revision-history)
* [1. Documentation Roadmap](#1-documentation-roadmap)
  * [1.1 Document Management and Configuration Control Information](#11-document-management-and-configuration-control-information)
  * [1.2 Purpose and Scope of the SAD](#12-purpose-and-scope-of-the-sad)
  * [1.3 How the SAD Is Organized](#13-how-the-sad-is-organized)
  * [1.4 Stakeholder Representation](#14-stakeholder-representation)
  * [1.5 Viewpoint Definitions](#15-viewpoint-definitions)
    * [1.5.1 Module Decomposition Viewpoint Definition](#151-module-decomposition-viewpoint-definition)
    * [1.5.2 Layered Viewpoint Definition](#152-layered-viewpoint-definition)
    * [1.5.3 Data Model Viewpoint Definition](#153-data-model-viewpoint-definition)
    * [1.5.4 Runtime Component-and-Connector Viewpoint Definition](#154-runtime-component-and-connector-viewpoint-definition)
    * [1.5.5 Deployment Viewpoint Definition](#155-deployment-viewpoint-definition)
  * [1.6 How a View Is Documented](#16-how-a-view-is-documented)
  * [1.7 Relationship to Other SADs](#17-relationship-to-other-sads)
  * [1.8 Process for Updating this SAD](#18-process-for-updating-this-sad)
* [2. Architecture Background](#2-architecture-background)
  * [2.1 Problem Background](#21-problem-background)
    * [2.1.1 System Overview](#211-system-overview)
    * [2.1.2 Goals and Context](#212-goals-and-context)
    * [2.1.3 Significant Driving Requirements](#213-significant-driving-requirements)
  * [2.2 Solution Background](#22-solution-background)
    * [2.2.1 Architectural Approaches](#221-architectural-approaches)
    * [2.2.2 Analysis Results](#222-analysis-results)
    * [2.2.3 Requirements Coverage](#223-requirements-coverage)
    * [2.2.4 Summary of Background Changes Reflected in Current Version](#224-summary-of-background-changes-reflected-in-current-version)
  * [2.3 Product Line Reuse Considerations](#23-product-line-reuse-considerations)
* [3. Views](#3-views)
  * [3.1 Module Decomposition View](#31-module-decomposition-view)
    * [3.1.1 View Description](#311-view-description)
    * [3.1.2 View Packet Overview](#312-view-packet-overview)
    * [3.1.3 Architecture Background](#313-architecture-background)
    * [3.1.4 Variability Mechanisms](#314-variability-mechanisms)
    * [3.1.5 View Packets](#315-view-packets)
      * [3.1.5.1 View Packet 3.1-A: Top-Level Decomposition](#3151-view-packet-31-a-top-level-decomposition)
      * [3.1.5.2 View Packet 3.1-B: Presentation and Application Entry Points](#3152-view-packet-31-b-presentation-and-application-entry-points)
      * [3.1.5.3 View Packet 3.1-C: Domain Logic and Infrastructure](#3153-view-packet-31-c-domain-logic-and-infrastructure)
  * [3.2 Layered View](#32-layered-view)
    * [3.2.1 View Description](#321-view-description)
    * [3.2.2 View Packet Overview](#322-view-packet-overview)
    * [3.2.3 Architecture Background](#323-architecture-background)
    * [3.2.4 Variability Mechanisms](#324-variability-mechanisms)
    * [3.2.5 View Packets](#325-view-packets)
      * [3.2.5.1 View Packet 3.2-A: Layers of SecondHelping](#3251-view-packet-32-a-layers-of-secondhelping)
  * [3.3 Data Model View](#33-data-model-view)
    * [3.3.1 View Description](#331-view-description)
    * [3.3.2 View Packet Overview](#332-view-packet-overview)
    * [3.3.3 Architecture Background](#333-architecture-background)
    * [3.3.4 Variability Mechanisms](#334-variability-mechanisms)
    * [3.3.5 View Packets](#335-view-packets)
      * [3.3.5.1 View Packet 3.3-A: Core Marketplace](#3351-view-packet-33-a-core-marketplace)
      * [3.3.5.2 View Packet 3.3-B: Rescue Routing and Audit](#3352-view-packet-33-b-rescue-routing-and-audit)
      * [3.3.5.3 View Packet 3.3-C: Impact Measurement](#3353-view-packet-33-c-impact-measurement)
      * [3.3.5.4 View Packet 3.3-D: Surplus Forecasting and Forward-Provisioned Entities](#3354-view-packet-33-d-surplus-forecasting-and-forward-provisioned-entities)
  * [3.4 Runtime Component-and-Connector View](#34-runtime-component-and-connector-view)
    * [3.4.1 View Description](#341-view-description)
    * [3.4.2 View Packet Overview](#342-view-packet-overview)
    * [3.4.3 Architecture Background](#343-architecture-background)
    * [3.4.4 Variability Mechanisms](#344-variability-mechanisms)
    * [3.4.5 View Packets](#345-view-packets)
      * [3.4.5.1 View Packet 3.4-A: Runtime Topology](#3451-view-packet-34-a-runtime-topology)
      * [3.4.5.2 View Packet 3.4-B: Marketplace Transactions](#3452-view-packet-34-b-marketplace-transactions)
      * [3.4.5.3 View Packet 3.4-C: Scheduled Background Processing](#3453-view-packet-34-c-scheduled-background-processing)
      * [3.4.5.4 View Packet 3.4-D: Local AI Services](#3454-view-packet-34-d-local-ai-services)
      * [3.4.5.5 View Packet 3.4-E: Rescue Routing Workflow](#3455-view-packet-34-e-rescue-routing-workflow)
  * [3.5 Deployment View](#35-deployment-view)
    * [3.5.1 View Description](#351-view-description)
    * [3.5.2 View Packet Overview](#352-view-packet-overview)
    * [3.5.3 Architecture Background](#353-architecture-background)
    * [3.5.4 Variability Mechanisms](#354-variability-mechanisms)
    * [3.5.5 View Packets](#355-view-packets)
      * [3.5.5.1 View Packet 3.5-A: Reference Local Deployment](#3551-view-packet-35-a-reference-local-deployment)
      * [3.5.5.2 View Packet 3.5-B: CI and Quality Environment](#3552-view-packet-35-b-ci-and-quality-environment)
* [4. Relations Among Views](#4-relations-among-views)
  * [4.1 General Relations Among Views](#41-general-relations-among-views)
  * [4.2 View-to-View Relations](#42-view-to-view-relations)
* [5. Referenced Materials](#5-referenced-materials)
* [6. Directory](#6-directory)
  * [6.1 Index](#61-index)
  * [6.2 Glossary](#62-glossary)
  * [6.3 Acronym List](#63-acronym-list)
* [Appendix A: Configuration Parameters and Business-Rule Constants](#appendix-a-configuration-parameters-and-business-rule-constants)
  * [A.1 Configuration Parameters](#a1-configuration-parameters)
  * [A.2 Business-Rule and Operational Constants](#a2-business-rule-and-operational-constants)

## List of Figures
* [Figure 1: System context of SecondHelping](#211-system-overview)
* [Figure 2: Module decomposition of SecondHelping (outline notation; each leaf shows its source location)](#31511-primary-presentation)
* [Figure 3: Context of packet 3.1-B](#31523-context-diagram)
* [Figure 4: Layer diagram. Solid arrows are allowed uses; dashed arrows are documented bridges or deviations](#32511-primary-presentation)
* [Figure 5: Core marketplace data model (timestamps `createdAt` and `updatedAt` omitted except where they carry meaning)](#33511-primary-presentation)
* [Figure 6: Listing lifecycle](#33512-element-catalog)
* [Figure 7: Order lifecycle (consistent with the diagram in SRS §3.3.3)](#33512-element-catalog)
* [Figure 8: Rescue routing and audit data model. The dotted line is a logical link held in JSON metadata, not a foreign key](#33521-primary-presentation)
* [Figure 9: Rescue dispatch lifecycle](#33522-element-catalog)
* [Figure 10: Impact measurement data model](#33531-primary-presentation)
* [Figure 11: Surplus-forecasting and forward-provisioned entities and their associations (attributes omitted; see `prisma/schema.prisma`)](#33541-primary-presentation)
* [Figure 12: Runtime components and connectors. Boxes are components, cylinders are data stores, and arrows point from the initiator of each connector](#34511-primary-presentation)
* [Figure 13: Reservation and simulated payment](#34521-primary-presentation)
* [Figure 14: Pickup confirmation](#34521-primary-presentation)
* [Figure 15: One scheduler tick](#34531-primary-presentation)
* [Figure 16: Conversational assistant with tool calling](#34541-primary-presentation)
* [Figure 17: Meal image matching](#34541-primary-presentation)
* [Figure 18: Voice listing input](#34541-primary-presentation)
* [Figure 19: Rescue routing workflow](#34551-primary-presentation)
* [Figure 20: Reference local deployment. N4 runs on the application host by default; `OLLAMA_BASE_URL` can place it on another host](#35511-primary-presentation)
* [Figure 21: Continuous-integration environment](#35521-primary-presentation)

## List of Tables
* [Table 1: Suggested reading paths](#1-documentation-roadmap)
* [Table 2: Stakeholder roles and their principal concerns](#14-stakeholder-representation)
* [Table 3: Stakeholder-concern matrix](#14-stakeholder-representation)
* [Table 4: Stakeholders and relevant viewpoints](#15-viewpoint-definitions)
* [Table 5: Relationship to other project documents](#17-relationship-to-other-sads)
* [Table 6: Architectural goals](#212-goals-and-context)
* [Table 7: Architectural constraints](#212-goals-and-context)
* [Table 8: Quality-attribute scenarios that drive the architecture](#213-significant-driving-requirements)
* [Table 9: Summary of architectural approaches](#221-architectural-approaches)
* [Table 10: Automated test evidence](#222-analysis-results)
* [Table 11: Degradation analysis](#222-analysis-results)
* [Table 12: Deviations found by the architecture conformance review](#222-analysis-results)
* [Table 13: Requirements coverage](#223-requirements-coverage)
* [Table 14: Architecture evolution before baseline 1.0](#224-summary-of-background-changes-reflected-in-current-version)
* [Table 15: Views presented in this SAD](#3-views)
* [Table 16: View packets of the Module Decomposition view](#312-view-packet-overview)
* [Table 17: Top-level modules](#31512-element-catalog)
* [Table 18: External software the modules depend on](#31513-context-diagram)
* [Table 19: Leaf modules of M1 and M2](#31521-primary-presentation)
* [Table 20: Server-action interface (M2.1, M2.2, M2.3, M2.8)](#31522-element-catalog)
* [Table 21: HTTP API interface (M2.4 to M2.7)](#31522-element-catalog)
* [Table 22: Leaf modules of M3 and M4](#31531-primary-presentation)
* [Table 23: Exported interfaces of the library modules](#31532-element-catalog)
* [Table 24: Layers](#32512-element-catalog)
* [Table 25: Observed uses, by module](#32512-element-catalog)
* [Table 26: Documented layer bridges](#32512-element-catalog)
* [Table 27: View packets of the Data Model view](#332-view-packet-overview)
* [Table 28: Core marketplace entities](#33512-element-catalog)
* [Table 29: Core marketplace invariants](#33512-element-catalog)
* [Table 30: Personal data stored](#33512-element-catalog)
* [Table 31: Rescue-routing events and their metadata](#33522-element-catalog)
* [Table 32: Surplus-forecasting and forward-provisioned entities](#33542-element-catalog)
* [Table 33: View packets of the Runtime C&C view](#342-view-packet-overview)
* [Table 34: Runtime components](#34512-element-catalog)
* [Table 35: Runtime connectors](#34512-element-catalog)
* [Table 36: Concurrency-control mechanism of every state transition](#34522-element-catalog)
* [Table 37: Guardrails of the AI integrations](#34542-element-catalog)
* [Table 38: View packets of the Deployment view](#352-view-packet-overview)
* [Table 39: Environment elements](#35512-element-catalog)
* [Table 40: Allocation of software elements](#35512-element-catalog)
* [Table 41: Mapping of modules to layers, runtime components, and deployment nodes](#42-view-to-view-relations)
* [Table 42: Access matrix (modules × entities)](#42-view-to-view-relations)
* [Table 43: Referenced materials](#5-referenced-materials)
* [Table 44: Index of architectural elements, relations, and properties](#61-index)
* [Table 45: Glossary](#62-glossary)
* [Table 46: Acronyms](#63-acronym-list)
* [Table 47: Environment variables](#a1-configuration-parameters)
* [Table 48: Business-rule and operational constants](#a2-business-rule-and-operational-constants)

## Revision History

| Name | Date | Reason for changes | Version |
|------|------|--------------------|---------|
| Initial baseline | 2026/11/21 | First release: documentation roadmap, architecture background, five views (module decomposition, layered, data model, runtime component-and-connector, deployment), relations among views, and an architecture conformance review of the prototype at commit `9bf5f5b` | 1.0 |
| SRS alignment | 2026/11/21 | Traced to SRS v1.5. Updated the coverage of REQ-FUNC-025 and the status of deviations D-10 and D-15, whose SRS parts were corrected by SRS v1.5; removed the corresponding known inconsistency. The architecture is unchanged | 1.1 |
| Editorial changes | 2026/11/23 | Shortened the introduction of Section 1 and removed the commit reference from the front matter (Section 1.1 states the baseline). No change to the views or to the conformance review | 1.2 |
| Peer-review response | 2026/11/30 | Responds to the 17 findings of Team E's review of version 1.2 (issue #11) and records the fixes of deviations D-1 to D-12. Added rescue partners and reference-data stewards as stakeholders; updated the standards references (ISO/IEC/IEEE 42010:2022); added status, owner, target, and closure evidence to the deviation register and applied one severity rule; documented the three test levels and the new CI steps, the new modules M3.9 to M3.12, the POST scheduler endpoint, exactly-once notifications, serialized listing creation, the rescue-dispatch foreign key, the AI time budgets, the retention schedule, and the deployment profiles. Traced to SRS v1.6. Section 2.2.4 maps each finding to its changes | 1.3 |
| Documentation corrections and voice time limit | 2026/12/08 | Addresses the documentation findings raised in the week-12 peer review and records one small code change: the speech-recognition call of the voice-listing endpoint is now capped at 30 s (REQ-NFR-09, SRS v1.7), so a hung speech model answers with an explicit time-limit message instead of consuming the shared budget. Pins the implementation baseline to commit `1b59d6c`; allows and documents L4-to-L4 use with the session-to-data arrow; clarifies authorization for server-side reads and the scope of lazy settlement; adds `ListingEvent` and `RescueDispatch` to the personal-data table; and removes the unreachable refund-after-pickup example from the impact section. The remaining review documentation items (access-table reconciliation, P3 prerequisites, restricted-import assessment) stay open. No other architectural change | 1.4 |
| Surplus forecasting and campus administrator | 2026/12/09 | Records the first slice of the predictive surplus engine (REQ-FUNC-021, partially implemented in SRS v1.8) and the read-only campus administrator (REQ-FUNC-003, 027, 028). Adds modules M1.9, M2.8, and M3.13 to M3.15; a sixth, isolated step of the scheduler tick; a fifth assistant tool; the `ADMIN` role; and the additive migration that brings five of the forward-provisioned tables into use. Evaluates QAS-9 against the change: the core transaction modules are unchanged. Traced to SRS v1.8 | 1.5 |
| Surplus forecast median and test-session fixes | 2026/12/10 | Records the change of the surplus baseline from the mean to the median (`surplus-baseline-v2`) and the corrections from the module's test session: alert deduplication per hall and day, insertion that skips forecasts written by an overlapping run, stricter leftover-weight parsing, missing-log warnings from a series' first log, the assistant's hall lookup, and control characters in the post-login redirect. Adds the regression suites to the test evidence. No change to the module structure or the dependencies. Traced to SRS v1.9 | 1.6 |

## 1. Documentation Roadmap

New readers should start with this Documentation Roadmap.

- Section 1.1 ("Document Management and Configuration Control Information") gives the revision history. Use it to check that you are reading the correct version of the SAD.
- Section 1.2 ("Purpose and Scope of the SAD") explains what the SAD covers and what it leaves out. Use it to decide whether the information you need is likely to be here.
- Section 1.3 ("How the SAD Is Organized") summarizes each section, pointing you to the one most likely to hold what you need.
- Section 1.4 ("Stakeholder Representation") lists the stakeholders the SAD is written for and the concerns of each. Use it to see how the SAD can support your role.
- Section 1.5 ("Viewpoint Definitions") defines the five viewpoints used in this SAD, in the sense of IEEE Standard 1471-2000. Section 1.5 also relates that standard to the current one, ISO/IEC/IEEE 42010:2022. Each viewpoint has a matching view in Section 3, so this section shows how the architectural information is divided up.
- Section 1.6 ("How a View Is Documented") gives the standard outline used for every view. Use it to find the part of a view that holds what you need.
- Section 1.7 ("Relationship to Other SADs") and Section 1.8 ("Process for Updating this SAD") relate this document to other project documents and explain how to report a problem in it.

*Table 1: Suggested reading paths.*

| If you are… | Read first | Then |
|-------------|------------|------|
| A course instructor, teaching assistant, or peer reviewer | Section 2 (Architecture Background) | Sections 3.1 and 3.4, then the conformance review in Section 2.2.2 |
| A developer adding or changing a feature | Sections 3.1 (Module Decomposition) and 3.2 (Layered) | Section 3.3 (Data Model) and the behavior of the packet you touch in Section 3.4 |
| A tester | Section 3.4 (sequence diagrams and consistency mechanisms) | Section 3.3 (invariants and state machines) and Section 2.1.3 (quality-attribute scenarios) |
| Deploying or operating the system | Section 3.5 (Deployment) | Appendix A (configuration and constants) and Section 3.4.4 (variability) |
| Reviewing security or privacy | Section 2.1.3 (QAS-3 and QAS-5) and the trust boundary in Section 3.4.5.1 | The personal-data classification and retention schedule in Section 3.3.5.1, the deployment profiles in Section 3.5.4, and the deviations in Section 2.2.2 |
| A reference-data steward or a rescue partner | Section 3.3.4 (reference data and their stewards) | Section 3.4.5.5 (rescue routing and handoff) |

### 1.1 Document Management and Configuration Control Information

- **Revision number:** 1.6
- **Revision release date:** 2026/12/10
- **Purpose of revision:** This revision changes the surplus baseline from the mean to the median of the same weekday over the previous four weeks, so that one mistyped production log does not drag a forecast, and records the corrections made after a test session of the surplus modules (Section 2.2.4). Version 1.5 recorded the first slice of the predictive surplus engine (REQ-FUNC-021, now partially implemented) and the read-only campus administrator (SRS v1.8: REQ-FUNC-003 AC5–6, REQ-FUNC-027, REQ-FUNC-028). Dining halls opt in to a statistical baseline forecast of tomorrow's leftovers, which staff see as a suggestion next to the production log they keep; a campus administrator sees every hall on one dashboard, with a filter by hall. The revision adds the new modules, the sixth step of the scheduler tick, the fifth assistant tool, and the `ADMIN` role to the views, brings five forward-provisioned tables into use, and evaluates QAS-9 against the change (Section 2.2.2). Version 1.4 closed most of the documentation findings left open by version 1.3 and records one small code change. The speech-recognition step of the voice-listing endpoint is now capped at 30 s, so a speech model that does not answer fails with an explicit time-limit message instead of consuming the budget reserved for field extraction (REQ-NFR-09, SRS v1.7). The revision also pins the implementation baseline to a commit, allows and documents L4-to-L4 use, clarifies authorization for server-side reads and the scope of lazy settlement, adds the rescue audit entities to the personal-data table, and removes an unreachable refund-after-pickup example. Version 1.3 was the response to Team E's peer review of version 1.2 (GitHub issue `bhsei/26C#11`, 17 findings) and recorded the corrections made to the code at the same time, which resolve deviations D-1 to D-12. Version 1.0 was the initial baseline: it recorded the as-built architecture of the prototype and stated the architectural rules the code is expected to follow, so that later deviations can be detected and tracked.
- **Scope of revision:** Version 1.6 covers the front matter, Sections 1.1, 2.2, 3.1, 3.4, 6, and Appendix A, and the revision history. Version 1.5 covered the front matter and Sections 1.1, 1.2, 1.4, 2.1, 2.2, 3.1 to 3.4, 4, 5, 6, and Appendix A, plus the revision history; Section 2.2.4 summarizes the changes. Version 1.4 covered Sections 1.1, 3.2, 3.3, 3.4, 3.5, 4, and 6. Version 1.3 covered Sections 1.1, 1.2, 1.4, 1.5, 1.7, 1.8, 2.1, 2.2, 3.1 to 3.5, 4, 5, 6, and Appendix A, and Section 2.2.4 maps each of its review findings to the sections it changed. The views keep their structure; modules M3.9 to M3.12 are new in 1.3, and M1.9, M2.8, and M3.13 to M3.15 in 1.5.
- **Baseline:** Source code on `main` at the commit that introduces this revision, which follows `cb0f25c` (2026-12-09, the test-session fixes of the surplus engine); requirements in SRS v1.9 (2026/12/10). Version 1.5 followed `d30b35f` (2026-12-08, the 30 s speech-recognition cap) and SRS v1.8. Version 1.4 described commit `1b59d6c` (2026-11-30, "SAD responses + fixes") and SRS v1.7. Earlier baselines follow. The conformance review of version 1.0 was made at commit `9bf5f5b` (2026-11-21); Section 2.2.2 states the scope of both reviews.
- **Location and control:** This SAD is stored as `docs/SAD.md` in the project repository (`bhsei/26C`) and is version-controlled with Git together with the code. All diagrams are embedded as Mermaid source, so diagrams and text are versioned and reviewed together. The file name carries no version; the version is the one stated here and on the cover.
- **Status:** Baseline for course and peer review; responds to review issue #11.

### 1.2 Purpose and Scope of the SAD

This SAD specifies the software architecture of **SecondHelping**, the campus surplus-food marketplace developed by The Debuggers. It covers the operational prototype: the web application, the scheduler, the persistent data model, and the local AI integrations. It also covers the baseline surplus forecast, the first slice of the predictive surplus engine (REQ-FUNC-021), the architectural provisions already made for the rest of the AI roadmap (REQ-FUNC-021 to REQ-FUNC-023), and the completion of the partially implemented impact estimator (REQ-FUNC-025). All information about the software architecture can be found in this document, although much of it is incorporated by reference to other documents, chiefly the SRS v1.8 [SRS].

**What is software architecture?** The software architecture of a system is the structure or structures of that system, which comprise software elements, the externally visible properties of those elements, and the relationships among them [Bass 2003]. "Externally visible" properties are the assumptions other elements can make about an element, such as its provided services, performance characteristics, fault handling, and shared resource usage. This definition is the basic test for deciding what is included in this SAD and what is left to the source code and other documents.

**Elements, relationships, and multiple structures.** An architecture is an abstraction: it suppresses the details of elements that do not affect how they use, are used by, relate to, or interact with other elements. No single structure is *the* architecture. A code-oriented structure (how functionality is divided into modules), a runtime structure (which processes run and how they communicate), and an allocation structure (where the software runs) each answer different questions. Following [Clements 2010], this SAD documents the architecture as a set of views, one per relevant structure, plus information that applies to more than one view (Sections 2 and 4).

**Behavior.** The behavior of an element is part of the architecture insofar as other elements can observe it. Such behavior is documented in the "Behavior" part of each element catalog, using sequence diagrams and state machines.

**Criteria for architectural decisions.** For this SAD, a design decision is *architectural* if it does at least one of the following:

1. It affects how two or more modules, processes, or external services interact.
2. It affects a quality attribute named in SRS §3.3 (performance, security, reliability, availability) or the privacy constraint of SRS §2.3 and §3.4.
3. It constrains the persistent data model shared by several modules.
4. It is visible to someone who deploys or operates the system.

Decisions internal to a single module are *not* architectural and are left to the source code and the SRS. Examples include visual design and CSS classes, the wording of notification messages, and the internal state of a React component. The business rules of automatic pricing and rescue routing are summarized here because they are part of the externally visible behavior of their modules. Their authoritative statement remains in the SRS.

**Out of scope.** Source-level class design; the project-management process; and the features the SRS places out of scope for the current phase, namely real payment processing, push and e-mail notifications, and multi-campus operation (SRS §1.2).

### 1.3 How the SAD Is Organized

This SAD is organized into the following sections:

- **Section 1 ("Documentation Roadmap")** describes this document and its intended audience, and gives the roadmap and document overview. Every reader should begin here. Section 1 also defines the viewpoints the SAD uses to communicate the architecture.
- **Section 2 ("Architecture Background")** explains why the architecture is what it is. It gives a system overview and establishes the goals, context, constraints, and driving requirements. It describes the major architectural approaches and the alternatives that were rejected. It presents the analysis performed so far, including automated test evidence and a conformance review of the code against this architecture, and it maps every requirement to the architectural elements that address it.
- **Sections 3 ("Views") and 4 ("Relations Among Views")** specify the architecture. Section 3 contains five views: module decomposition, layered, data model, runtime component-and-connector, and deployment. Section 4 maps elements across views and lists known inconsistencies.
- **Sections 5 ("Referenced Materials") and 6 ("Directory")** provide reference information: citations, an index of architectural elements, a glossary, and an acronym list.
- **Appendix A** lists the configuration parameters and the business-rule constants that act as variability mechanisms.

### 1.4 Stakeholder Representation

This section lists the stakeholder roles considered in developing and documenting the architecture, and the concerns of each that this SAD can address. ANSI/IEEE 1471-2000, whose terms the template uses (Section 1.5), requires at least users, acquirers, developers, and maintainers to be considered. All four are represented below: students, staff members, and campus administrators as users, course staff and campus operations as acquirers, the development team as developers, and future contributors as maintainers. Two more roles are included because the system depends on them: the external rescue partners that receive routed food, and the stewards who own the reference data that drives routing and impact figures (Section 3.3.4).

*Table 2: Stakeholder roles and their principal concerns.*

| Stakeholder role | Description | Principal concerns addressed by this SAD |
|------------------|-------------|------------------------------------------|
| Students (end users) | Browse, reserve, pay for, and collect discounted meals | That reservations and refunds are never lost or duplicated; that personal data stays private; that the service stays available without the AI features |
| Dining-hall staff members (end users) | Publish listings, confirm pickups, route unsold food, read reports, log each service's production, and decide whether their hall uses surplus forecasting | Correct inventory and settlement; reliable pickup confirmation; safe, explainable rescue routing; trustworthy metrics; forecasts that stay suggestions, are explained, and can be turned off |
| Campus operations and administrators (acquirers, operators, and end users) | Would run SecondHelping as a campus service and rely on its impact figures. Campus administrators sign in with role `ADMIN` to a read-only campus dashboard of every hall's forecast | Deployment requirements; data integrity; privacy compliance (PIPL); accuracy and provenance of impact metrics and forecasts; a campus-wide view that shows no individual student's orders |
| Course instructors and teaching assistants (acquirers and evaluators) | Assess the project against the course's software-engineering criteria | Traceability from requirements to design; soundness of architectural decisions; evidence of analysis and verification |
| Peer reviewers | Other course teams that review the SRS and SAD | Completeness and internal consistency of the documentation; clarity of rationale |
| Development team (The Debuggers) | Implement new features and fixes | Module boundaries and interfaces; where new code belongs; data model; concurrency rules to follow |
| Maintainers and future contributors | Will extend the prototype, for example with the AI roadmap features | Modifiability; dependencies between modules; extension points; known design debt |
| Testers | Plan and run verification activities (SRS §4) | Testable units; state machines; consistency mechanisms; scenarios with measurable responses |
| Deployers and system administrators | Install and run the system on a host | Runtime processes; ports; configuration; external services (PostgreSQL, Ollama, Python) |
| Security and privacy reviewers | Check authentication, authorization, and data handling | Trust boundaries; authorization points; local-only AI processing; personal data stored |
| Future AI operators and analysts | Will monitor forecasting, pricing, and routing models (SRS §2.4) | Where AI modules plug in; human-oversight points; data available for models |
| Rescue partners (external) | Food pantries, shelters, the staff kitchen, and the compost operator that receive routed food. They have no access to the system: staff arrange each handoff and record its outcome | Dispatches that fit their capacity and receiving hours; enough handoff time; allergen-flagged food never sent to a pantry or shelter; a record of the delivered weight (Section 3.4.5.5) |
| Reference-data stewards | The owners of the food catalog and allergen data (dining-hall operators), of dining halls and rescue destinations (campus operations, with each partner), and of emission factors (campus operations, sustainability role) | Who may change each data set, how a change reaches the system (there is no administration interface; the development team applies it through the seed), and the accuracy of the routing decisions and impact figures that depend on it (Section 3.3.4) |

The matrix below rates how serious each concern is for each stakeholder role (**H** = high, **M** = medium, **L** = low). It motivates the choice of viewpoints in Section 1.5.

*Table 3: Stakeholder-concern matrix.*

| Stakeholder | Functional correctness and traceability | Data integrity and consistency | Security and privacy | Availability and graceful degradation | Performance | Modifiability and extensibility | Testability | Deployability and operability | Work allocation and effort |
|---|---|---|---|---|---|---|---|---|---|
| Students | H | H | H | M | M | L | L | L | L |
| Staff members | H | H | M | H | M | L | L | L | L |
| Campus operations | H | H | H | H | M | M | L | H | M |
| Instructors and TAs | H | M | M | L | L | H | H | M | H |
| Peer reviewers | H | M | M | L | L | M | H | L | L |
| Development team | H | H | M | M | M | H | H | M | H |
| Maintainers | M | H | M | M | M | H | H | H | M |
| Testers | H | H | M | M | H | L | H | M | L |
| Deployers | L | M | H | H | H | L | L | H | L |
| Security and privacy reviewers | M | M | H | L | L | L | M | M | L |
| Future AI operators | M | M | H | M | M | H | M | M | L |
| Rescue partners | H | H | L | M | L | L | L | L | L |
| Reference-data stewards | M | H | L | L | L | M | L | M | L |

### 1.5 Viewpoint Definitions

The SAD takes a stakeholder-focused, multiple-view approach to architecture documentation. Three sources should be kept apart:

- **The documentation approach.** This SAD instantiates the SEI Views and Beyond template [SEI 2006] and follows its method [Clements 2010]: one view per relevant structure, documented in view packets, plus information that applies to several views.
- **The terminology.** The template is built on ANSI/IEEE 1471-2000 [IEEE 1471], so this SAD uses that standard's terms: stakeholder, concern, viewpoint, and view.
- **The current standard.** IEEE 1471-2000 was superseded by ISO/IEC/IEEE 42010:2011, and that edition by ISO/IEC/IEEE 42010:2022 [ISO 42010], the current standard for architecture descriptions. The 2022 edition keeps the concepts used here but adds requirements that this SAD does not address. The SAD therefore does not claim formal conformance to ISO/IEC/IEEE 42010:2022.

As Section 1.2 explains, an architecture comprises several structures, each giving an engineering handle on different qualities. A *view* specifies one or more of these structures. A *viewpoint* specifies the conventions for constructing and using a view: the concerns it addresses, its element and relation types, its notation, and its analysis techniques. A view, then, is a viewpoint applied to a system. Together, the chosen views show the whole architecture and its relevant properties.

The remainder of Section 1.5 defines the viewpoints used in this SAD. The following table summarizes the stakeholders and the viewpoints that address their concerns.

*Table 4: Stakeholders and relevant viewpoints.*

| Stakeholder | Viewpoint(s) that apply to that class of stakeholder's concerns |
|-------------|------------------------------------------------------------------|
| Students and staff members | Represented through the requirements. Their concerns are addressed mainly by the Runtime C&C viewpoint (behavior, degradation) and the Data Model viewpoint (integrity rules) |
| Campus operations | Deployment, Runtime C&C, Data Model |
| Instructors, TAs, and peer reviewers | All five viewpoints, starting with Module Decomposition and Runtime C&C, together with Section 2 |
| Development team | Module Decomposition, Layered, Data Model, Runtime C&C |
| Maintainers and future contributors | Module Decomposition, Layered, Data Model, Deployment |
| Testers | Runtime C&C (behavior, consistency), Data Model (invariants, state machines), Module Decomposition (test units) |
| Deployers | Deployment, Runtime C&C |
| Security and privacy reviewers | Runtime C&C (connectors, trust boundary), Data Model (personal data), Deployment |
| Future AI operators | Layered (extension points), Data Model (forward-provisioned entities), Runtime C&C (AI packet) |
| Rescue partners | Runtime C&C (rescue routing workflow and handoff, packet 3.4-E), Data Model (rescue destinations and dispatches, packet 3.3-B) |
| Reference-data stewards | Data Model (reference data and their stewards, Section 3.3.4; packets 3.3-A to 3.3-C), Deployment (how seed data reaches the database) |

#### 1.5.1 Module Decomposition Viewpoint Definition

##### 1.5.1.1 Abstract

Views conforming to the module decomposition viewpoint partition the system into a unique, non-overlapping set of hierarchically decomposable implementation units (modules), each with an assigned responsibility.

##### 1.5.1.2 Stakeholders and Their Concerns Addressed

- Developers and maintainers: Where is the code that implements requirement X? Which modules does a change affect? What is the public interface of each module?
- Instructors and peer reviewers: Does the decomposition cover all requirements without overlapping responsibilities?
- Testers: Which modules are units of test, and which are pure enough to unit-test without a database?
- The team, for work allocation: Which units can be developed in parallel?

This viewpoint does not answer runtime questions (which processes exist, how they communicate) or deployment questions.

##### 1.5.1.3 Elements, Relations, Properties, and Constraints

- **Elements:** modules, which are directories, source files, or cohesive groups of files.
- **Relation:** *is-part-of*.
- **Properties:** name and identifier (M-number), responsibility, source location, allocated requirements, public interface, and purity (whether the module performs I/O).
- **Constraints:** every module has exactly one parent, and every source file belongs to exactly one leaf module.

##### 1.5.1.4 Language(s) to Model/Represent Conforming Views

Indented outline notation [Clements 2010] and tables.

##### 1.5.1.5 Applicable Evaluation/Analysis Techniques and Consistency/Completeness Criteria

Completeness and consistency criteria:

1. No module has more than one parent.
2. Every major responsibility is assigned to exactly one module.
3. Together, the modules' responsibilities cover the requirements (checked by the coverage table in Section 2.2.3).
4. Every source file in the repository maps to a module (generated code and static assets excepted).

Applicable analysis: requirements-to-module mapping, and change-impact analysis for the modification scenarios in Section 2.1.3.

##### 1.5.1.6 Viewpoint Source

[Clements 2010], decomposition style of the module viewtype.

#### 1.5.2 Layered Viewpoint Definition

##### 1.5.2.1 Abstract

Views conforming to the layered viewpoint group modules into layers, ordered by an *allowed-to-use* relation. They also document any exceptions to that relation (bridges).

##### 1.5.2.2 Stakeholders and Their Concerns Addressed

- Developers and maintainers: Which modules may a module depend on? Where does new logic belong?
- Future AI operators: Where do new AI modules plug in without touching the transaction core?
- Instructors and peer reviewers: Does the code follow the layered architecture required by SRS §3.5?

##### 1.5.2.3 Elements, Relations, Properties, and Constraints

- **Elements:** layers (L1 to L4), each containing modules from the decomposition view.
- **Relations:** *allowed-to-use*, which points downward, and *uses*, which is observed in the import graph.
- **Properties:** layer contents, layer responsibility, layer interface, and documented bridges with their justification.
- **Constraints:** no upward use; no dependency cycles between layers; every module belongs to exactly one layer.

##### 1.5.2.4 Language(s) to Model/Represent Conforming Views

A layer diagram (Mermaid flowchart with one subgraph per layer), a rules table, and a uses matrix.

##### 1.5.2.5 Applicable Evaluation/Analysis Techniques and Consistency/Completeness Criteria

- Compare the import graph with the allowed-to-use rules. Every use that skips a layer must be listed as a bridge with its justification.
- Check that pure rule modules import nothing but type definitions.

##### 1.5.2.6 Viewpoint Source

[Clements 2010], layered style and uses style of the module viewtype.

#### 1.5.3 Data Model Viewpoint Definition

##### 1.5.3.1 Abstract

Views conforming to the data model viewpoint describe the structure of the persistent data entities, their attributes, their relationships, the integrity rules that govern them, and the lifecycle of entities that have states.

##### 1.5.3.2 Stakeholders and Their Concerns Addressed

- Developers and maintainers: What data exists? Who writes it? Which invariants must every write preserve?
- Testers: Which state transitions are legal?
- Campus operations: Which records do the reports come from?
- Security and privacy reviewers: Which personal data is stored?
- Future AI operators: Which data is already available for models?

##### 1.5.3.3 Elements, Relations, Properties, and Constraints

- **Elements:** data entities (Prisma models, which are PostgreSQL tables), their attributes, and enumerations.
- **Relations:** associations with cardinality (one-to-many, optional or mandatory). Generalization is not used.
- **Properties:** keys, uniqueness constraints, indexes, invariants, lifecycle state machine, personal-data classification, and runtime status (*in use* or *forward-provisioned*).
- **Constraints:** each integrity rule is documented as enforced either by the database (foreign key, unique, cascade) or by the application (conditional updates, validation).

##### 1.5.3.4 Language(s) to Model/Represent Conforming Views

- Crow's-foot entity-relationship diagrams (Mermaid `erDiagram`).
- UML state machines (Mermaid `stateDiagram-v2`).
- Tables.

The authoritative definition of the data model is `prisma/schema.prisma`.

##### 1.5.3.5 Applicable Evaluation/Analysis Techniques and Consistency/Completeness Criteria

- The view must be consistent with `prisma/schema.prisma`, and the committed migrations must produce that schema.
- Every entity is either written by at least one runtime module or explicitly marked forward-provisioned.
- The create/read/update/delete matrix in Section 4.2 covers every entity in use.
- The data model is reviewed for normalization and for the deliberate denormalizations, which must be justified.

##### 1.5.3.6 Viewpoint Source

[Clements 2010], data model style of the module viewtype.

#### 1.5.4 Runtime Component-and-Connector Viewpoint Definition

##### 1.5.4.1 Abstract

Views conforming to the runtime component-and-connector (C&C) viewpoint show the components that exist at runtime (processes, services, and subprocesses), the connectors through which they interact, and the interaction behavior that matters to other elements: sequences, concurrency control, and failure handling.

##### 1.5.4.2 Stakeholders and Their Concerns Addressed

This viewpoint answers the following questions:

- What runs, and how do the parts communicate?
- How is inventory and order consistency maintained when requests run concurrently?
- What happens when Ollama, the scheduler, or Python is unavailable?
- Where is the trust boundary, and where is authorization checked?

These questions concern developers, testers, deployers, security reviewers, campus operations, instructors, and peer reviewers.

##### 1.5.4.3 Elements, Relations, Properties, and Constraints

- **Elements:** components (web client, application server, scheduler, database server, model server, classifier subprocess) and connectors (page request, server-action call, API call, database connection, inference call, process invocation, periodic trigger).
- **Relation:** *attachment* of component ports to connector roles.
- **Properties:** protocol and data exchanged, synchronous or asynchronous interaction, initiator, authentication, timeout, and failure behavior.
- **Constraints:**
  - AI components are never on the critical path of a marketplace transaction.
  - Every state change enters through an authorized server action or route handler.

##### 1.5.4.4 Language(s) to Model/Represent Conforming Views

- Boxes-and-lines diagrams with a key (Mermaid flowchart).
- UML sequence diagrams (Mermaid `sequenceDiagram`).
- Tables.

##### 1.5.4.5 Applicable Evaluation/Analysis Techniques and Consistency/Completeness Criteria

- Walk through the quality-attribute scenarios of Section 2.1.3.
- Every connector must have defined authentication and failure behavior.
- Every component must be allocated to an environment element in the deployment view.
- Every state transition must name its concurrency-control mechanism.

##### 1.5.4.6 Viewpoint Source

[Clements 2010]: component-and-connector viewtype (client-server, call-return, shared-data, and publish-subscribe styles), and the chapter on documenting behavior.

#### 1.5.5 Deployment Viewpoint Definition

##### 1.5.5.1 Abstract

Views conforming to the deployment viewpoint map runtime software elements to the hardware and execution environment. They also describe the continuous-integration environment in which the software is built and checked.

##### 1.5.5.2 Stakeholders and Their Concerns Addressed

- Deployers and campus operations: What must be installed, and on which machine? Which ports and configuration values are needed? What persists across restarts?
- Developers: How do I reproduce the environment locally?
- Security reviewers: Which network paths exist?
- Instructors: Can the system be run from the repository?

##### 1.5.5.3 Elements, Relations, Properties, and Constraints

- **Elements:** software elements (processes, containers, build artifacts) and environment elements (hosts, containers, external services, CI runners).
- **Relations:** *allocated-to* and *communicates-via* (network paths with ports).
- **Properties:** resource requirements, runtime versions, ports, configuration parameters, and persistent volumes.
- **Constraints:** co-location requirements and required software versions.

##### 1.5.5.4 Language(s) to Model/Represent Conforming Views

A deployment diagram (Mermaid flowchart with nested subgraphs for nodes) and allocation tables.

##### 1.5.5.5 Applicable Evaluation/Analysis Techniques and Consistency/Completeness Criteria

- Every runtime component of Section 3.4 is allocated to an environment element.
- Every configuration parameter read by the code is documented (Appendix A).
- A fresh environment can be built by following the documented steps (a reproducibility walkthrough).

##### 1.5.5.6 Viewpoint Source

[Clements 2010], deployment style of the allocation viewtype.

### 1.6 How a View Is Documented

Section 3 of this SAD contains one view for each viewpoint listed in Section 1.5. Each view is documented as a set of view packets. A view packet is the smallest bundle of architectural documentation that might be given to an individual stakeholder.

Each view is documented as follows, where *i* stands for the number of the view:

- **Section 3.i: Name of view.**
- **Section 3.i.1: View description.** Describes the purpose and contents of the view. It refers to, and matches, the viewpoint definition in Section 1.5 to which the view conforms.
- **Section 3.i.2: View packet overview.** Lists the view packets in the view, with a rationale for why the set is complete and non-duplicative.
- **Section 3.i.3: Architecture background.** Gives the background that applies to this view, including driving requirements, design approaches, patterns, and analysis results. Background that applies to the whole architecture is in Section 2.
- **Section 3.i.4: Variability mechanisms.** Describes any architectural variability mechanisms in the view, such as configuration parameters, constants, or data-driven configuration, with how and when each can be exercised.
- **Section 3.i.5: View packets.** Presents each view packet *j* using the following outline:
  - **3.i.5.j: View packet name.**
  - **3.i.5.j.1: Primary presentation.** The elements and relations of the packet, in a diagram or table.
  - **3.i.5.j.2: Element catalog.** Additional information needed to complete the architectural picture, organized into five parts: **Elements** (responsibilities and property values), **Relations** (additional relations, or specializations of those shown), **Interfaces** (the software interfaces that other elements may rely on), **Behavior** (significant behavior of elements or groups of elements), and **Constraints** (rules not otherwise described).
  - **3.i.5.j.3: Context diagram.** The context of the part of the system the packet represents.
  - **3.i.5.j.4: Variability mechanisms.** Variability specific to the packet.
  - **3.i.5.j.5: Architecture background.** Rationale for significant decisions whose scope is limited to the packet.
  - **3.i.5.j.6: Related view packets.** The parent, children, and siblings of the packet, in the same view or in other views.

No section is left blank. Where a subsection has nothing specific to add, it says so and refers to the place where the information is given.

### 1.7 Relationship to Other SADs

Not applicable. SecondHelping has a single SAD; there is no system-of-systems or subsystem SAD.

This SAD relates to the following project documents:

*Table 5: Relationship to other project documents.*

| Document | Relationship to this SAD |
|----------|--------------------------|
| Software Requirements Specification v1.8 (`docs/SRS.md`) | The requirements baseline. This SAD traces architectural elements to its requirement IDs (Section 2.2.3) and supplies the "detailed sequence and class diagrams" that SRS §3.4 assigns to a design document |
| `README.md` | Setup and operating instructions. Section 3.5 documents the same environment architecturally and notes where the README is incomplete |
| `docs/TEAM_LOG.md` | Record of who implemented what. Used as evidence for the architecture evolution in Section 2.2.4 |
| `docs/database/*.png`, `*.drawio` | Entity-relationship diagrams dated 2026-10-17. Superseded by Section 3.3 and `prisma/schema.prisma` (see deviation D-15) |
| `docs/ppts/*.pdf` | Progress-report slides presented during the course. Informative only |
| GitHub issue `bhsei/26C#11` | Team E's peer review of SAD version 1.2 (17 findings). Version 1.3 responds to it; Section 2.2.4 maps each finding to its changes |
| `tests/` and `lib/*.test.ts` | The automated test suites that provide the evidence of Table 10 (Section 2.2.2) |

### 1.8 Process for Updating this SAD

**Reporting a problem.** Report a discrepancy, error, inconsistency, or omission by opening an issue in the project repository (`bhsei/26C`) titled `SAD: <section number> – <short summary>`. The issue should give the section, a description of the problem, the evidence (file and line, or commit), and a proposed correction if one is known. A problem found while reviewing a pull request can be reported as a review comment instead.

**Mandatory updates.** A pull request must update this SAD in the same change when it does any of the following:

1. Changes `prisma/schema.prisma` or adds a migration: update Section 3.3 and the matrix in Section 4.2.
2. Adds or removes a page, server action, route handler, or library module: update Sections 3.1, 3.2, and 3.4.
3. Adds an external service, runtime dependency, or configuration parameter: update Section 3.5 and Appendix A.1.
4. Changes a business-rule constant: update Appendix A.2.
5. Changes a requirement in the SRS: update Section 2.2.3.
6. Adds or changes a test suite or a CI step: update Table 10 and Section 3.5.5.2.
7. Fixes, adds, or accepts a deviation: update its row in Table 12 (status, owner, target, and closure evidence or rationale).

**Approval and versioning.** Changes are made only through pull requests. At least one team member other than the author must review and approve, acting for the content owner. Each approved change adds a row to the revision history. Corrections and additions increase the minor version (1.1, 1.2, …). Adding, removing, or restructuring a view increases the major version.

**Disposition.** The submitter is notified through the issue, which is closed either with a reference to the pull request that resolved it or with an explanation of why no change was made. Open SAD issues, and the open and accepted deviations of Table 12, are reviewed at the team's progress reviews. Review findings submitted as a single issue (for example, issue #11) are answered finding by finding in that issue, each answer naming its disposition (accepted, partially accepted, or not accepted) and the changed sections.

## 2. Architecture Background

### 2.1 Problem Background

The subsections of Section 2.1 explain the constraints that most influenced the architecture: what the system is for, the goals and context of its development, and the requirements that drove the main design decisions.

#### 2.1.1 System Overview

SecondHelping is a campus food-recovery web application for Beihang University. It reduces surplus-food waste while helping students obtain low-cost meals before dining halls close. Dining-hall staff members publish discounted *closing bags* (listings) that reference a shared food catalog. Students browse and filter the listings by dining hall and allergen, reserve one unit at a time, and complete a simulated WeChat-style payment. Each paid reservation receives a pickup code that the student shows at the counter, and a staff member enters that code to confirm the pickup.

Time-based rules keep the marketplace consistent:

- Unpaid reservations release their unit after a 10-minute payment hold.
- Paid orders that cannot be fulfilled receive a full simulated refund.
- Students receive in-app reminders before their pickup window opens and closes.

The prototype adds five capabilities to this core:

- **Local AI assistance.** A chat assistant answers questions over live data. Staff members can also use a meal photo or a short voice recording to pre-fill the listing form. All inference runs on a locally hosted Ollama server.
- **Rule-based automatic discounts.** A deterministic policy can lower the price of opted-in listings in 5-point steps when demand lags.
- **Rule-based rescue routing.** Unsold food is directed to a pantry, a shelter, the staff kitchen, or compost under food-safety, capacity, and timing rules, with staff approval for high-impact routes.
- **Impact reporting.** Reports show rescued meals and student savings, and, through the Impact Estimator, estimated CO₂e, water, and land savings.
- **Surplus forecasting (opt-in).** Staff log what each service prepared, sold, and had left over. For the halls that opt in, a transparent statistical baseline forecasts today's and tomorrow's leftovers with a range and suggests how much less to prepare; staff decide. A campus administrator sees every hall on one read-only dashboard.

There are five actors: **Guest** (unauthenticated visitor), **Student**, **Staff Member** (stored as role `SUPERVISOR`), **Campus Administrator** (role `ADMIN`, read-only and campus-wide), and the **local scheduler**, a system actor that triggers time-based processing every minute. Figure 1 shows the system in its context.

```mermaid
flowchart LR
    guest(["Guest"])
    student(["Student"])
    staff(["Staff member"])
    admin(["Campus administrator"])
    subgraph sys["SecondHelping system boundary"]
        web["Next.js web application<br/>pages, server actions, API routes"]
        cron["Scheduler sidecar<br/>cron.js"]
        clf["Meal classifier script<br/>classify_meal.py"]
        db[("PostgreSQL 16 database")]
    end
    ollama["Ollama local model server<br/>chat, vision and speech models"]
    guest -->|browse overview and listings| web
    student -->|browse, filter, reserve, pay, chat| web
    staff -->|publish, confirm pickup, route rescue, view reports,<br/>log production, use forecast| web
    admin -->|read campus dashboard| web
    cron -->|every 60 s settle, reprice, remind, purge, forecast| web
    web -->|SQL| db
    web -->|inference requests| ollama
    web -->|spawns one process per image| clf
    clf -->|vision inference| ollama
```

*Figure 1: System context of SecondHelping.*

**Scale.** The system targets a single campus with a small number of dining halls (the demonstration data has two), tens of concurrent users, and the reference workload of REQ-NFR-01: 20 concurrent users, 50 listings, 500 orders, and 200 user accounts.

#### 2.1.2 Goals and Context

**Architectural goals.**

*Table 6: Architectural goals.*

| ID | Goal | Origin |
|----|------|--------|
| G1 | Deliver the reactive marketplace (all Must-have requirements), with strong consistency for inventory, orders, payments, and refunds | SRS §3.2 (REQ-FUNC-001 to 014) |
| G2 | Allow the product to evolve toward the AI-driven food-circulation network "without replacing the underlying transaction infrastructure" | SRS §1, §2.1 |
| G3 | Keep personal data on campus: AI features use only locally hosted models | SRS §2.3, §3.4 |
| G4 | Be buildable, testable, and operable by a five-person student team within one semester, on the mandated technology stack | Course context; SRS §2.3 |
| G5 | Keep decisions that affect students or recipients (price, donation destination) deterministic, explainable, and under human oversight | SRS §2.3, §3.6 |

**Role of the architecture in the life cycle.** The project followed evolutionary prototyping. The architecture grew with the code over roughly nine weeks (Section 2.2.4), while the SRS was baselined in parallel (v0.1 on 2026/10/12 to v1.8 on 2026/12/09). This SAD is therefore mainly *descriptive*: it documents the system as built. It is also *prescriptive* where it states rules the code must follow, such as the layering rules in Section 3.2 and the concurrency rules in Section 3.4. Where the code does not follow these rules, the deviation is recorded in Section 2.2.2 so that it can be resolved deliberately rather than silently.

**Technical constraints.** The following constraints were imposed rather than chosen.

*Table 7: Architectural constraints.*

| ID | Constraint | Source |
|----|------------|--------|
| CON-1 | Use the existing web stack: Next.js, React, TypeScript, Prisma, and PostgreSQL | SRS §2.3 |
| CON-2 | Keep secure, session-based access and role-based authorization | SRS §2.3 |
| CON-3 | Never store passwords in plaintext | SRS §2.3 |
| CON-4 | Run in standard web browsers; no mobile app in the initial release | SRS §2.3 |
| CON-5 | Run AI features against locally hosted models (Ollama); send no user data to external AI services | SRS §2.3 |
| CON-6 | Simulate payments; integrate no real payment provider in this phase | SRS §2.3 |
| CON-7 | Incorporate human oversight and fairness protections in AI-based features that affect prices or allocations | SRS §2.3 |
| CON-8 | Handle personal data in accordance with the Personal Information Protection Law of the PRC (PIPL) | SRS §3.4 |

**Organizational context.** The team has five part-time members, uses a single GitHub repository with continuous integration, and has no operations staff. This favors one deployable unit, minimal infrastructure (no message broker, cache, or job queue), and rules that can be verified by unit tests.

#### 2.1.3 Significant Driving Requirements

**Functional drivers.** The following functional requirements had the greatest influence on the structure of the system:

- **FD-1 Atomic reservation (REQ-FUNC-010).** Checking inventory, creating the order, and decrementing inventory must happen atomically under concurrent requests. This drives the database concurrency approach (AA-5).
- **FD-2 Time-driven lifecycle (REQ-FUNC-011, 012, 018, 026).** Payment holds, settlement and refunds, reminders, and automatic discounts all depend on the passage of time, not on user actions. This drives the scheduling approach (AA-6, AA-7).
- **FD-3 Authorization and dining-hall scoping (REQ-FUNC-003).** Every action must be authorized by role, and staff may act only within their own dining hall. This drives the per-entry-point authorization rule (AA-2).
- **FD-4 AI assistance over live data that never writes (REQ-FUNC-019, 020).** This drives the bounded, local AI integration (AA-8).
- **FD-5 Rule-based rescue routing with approval and audit (REQ-FUNC-024).** This drives the functional core (AA-4), human approval (AA-9), and the event log (AA-11).
- **FD-6 Impact measurement with an explicit estimation basis (REQ-FUNC-016, 025).** This drives the separation of the pure estimator from its persistence (AA-4) and the method versioning of impact records.

**Quality-attribute scenarios.** The scenarios below use the six-part form of the Quality Attribute Workshop [Barbacci 2003]: source, stimulus, artifact, environment, response, and response measure. The source and artifact are folded into the first two columns.

*Table 8: Quality-attribute scenarios that drive the architecture.*

| ID | Quality | Stimulus and environment | Response | Response measure | Traces to |
|----|---------|--------------------------|----------|------------------|-----------|
| QAS-1 | Integrity under concurrency | During normal operation, 20 students concurrently try to reserve the last unit of a listing through `claimListing` | Exactly one order is created; the other requests are rejected without changing inventory | `quantityRemaining` never becomes negative; the open orders of a listing never exceed `quantityTotal`; a student never has more than 2 open orders for the same listing | REQ-FUNC-010 AC2–3, AC10 |
| QAS-2 | Idempotent state transitions | A student submits the payment twice, a page render and a scheduler tick settle the same order at the same time, or two scheduler ticks overlap | Each transition is applied once, together with its notifications; repeating it has no effect | One PENDING_PAYMENT to RESERVED transition per order; at most one refund per order; at most one successful pickup confirmation; each notification and reminder created exactly once; each surplus forecast and forecast alert written once (integration tests, Table 10) | REQ-FUNC-011 AC3, 012 AC4, 014 AC6, 018 AC3; REQ-FUNC-021 AC9 |
| QAS-3 | Privacy | A user chats with the assistant, or a staff member uploads a meal photo or records a voice description | All inference is performed by the configured local Ollama server. Images and catalog files are deleted after processing; audio and transcripts are not persisted | Zero requests to external AI services; temporary directories removed on every code path, including errors | SRS §2.3, §3.4; REQ-FUNC-020 AC7, AC9 |
| QAS-4 | Availability and graceful degradation | The Ollama process is stopped or unreachable while the marketplace is in use | AI endpoints answer with an "unavailable" error (HTTP 503) and the interface shows a fallback message; all marketplace workflows continue | 100% of listing, reservation, payment, and pickup workflows succeed with Ollama stopped | REQ-NFR-05; REQ-FUNC-019 AC7, 020 AC6 and AC14 |
| QAS-5 | Security (authorization) | An authenticated student or campus administrator, or an unauthenticated client, sends a crafted POST request directly to a staff server action or a staff-only API route | The request is rejected (redirect, HTTP 401, or HTTP 403) before any data is read or written | Zero unauthorized state changes; staff actions affect only the staff member's own dining hall; a campus administrator changes nothing | REQ-FUNC-003 AC1–5 |
| QAS-6 | Timeliness | A pickup window ends, a payment hold expires, or a reminder or price review falls due while the scheduler is running and nobody is using the application | Listings expire, orders are settled and refunded, stock is released, reminders are created, and opted-in prices are reviewed | Within 2 minutes of the due time | REQ-NFR-04; REQ-FUNC-012 AC5, 018 AC1 |
| QAS-7 | Auditability and safety of rescue routing | A staff member requests a route for unsold food | A deterministic recommendation is produced with its safety, capacity, and timing factors, and is recorded together with its final disposition. High-impact routes wait for approval | The same input always gives the same output (unit tests); 100% of created routes are recorded in `ListingEvent`; no route that requires approval reaches DISPATCHED without approval | REQ-FUNC-024 |
| QAS-8 | Pricing fairness | The scheduler reviews an opted-in listing with weak paid demand | The discount increases by at most 5 points, at most once every 10 minutes. Every shopper sees the same price, and prices already captured by orders do not change | Discount at most 80%; price never increases; concurrent reviews never apply the same change twice | REQ-FUNC-026 |
| QAS-9 | Modifiability | At design time, a developer adds the predictive surplus engine (REQ-FUNC-021) | The engine is added as a new domain module with its own entry point, using the forward-provisioned forecasting tables | No change to the reservation, payment, settlement, or pickup modules; no destructive migration. Met in version 1.5 (Section 2.2.2) | SRS §2.1; REQ-FUNC-021 |
| QAS-10 | Performance | 20 concurrent users browse, reserve, pay, and confirm pickups on the reference local setup, with 50 listings, 500 orders, and 200 users | Pages and actions are served | p95 response time of at most 1.0 s (not yet measured) | REQ-NFR-01 |
| QAS-11 | Honest metrics | The impact estimator processes an order whose food has no category or weight | The affected metric is reported as UNAVAILABLE with a note, or as ESTIMATED with a recorded assumption | Never silently reported as 0; each order counted at most once (unit tests) | REQ-FUNC-025 AC5–7 |

### 2.2 Solution Background

The subsections of Section 2.2 explain why the architecture has its current form and argue that it satisfies the behavioral and quality-attribute goals above. Where it currently falls short, the gap is stated.

#### 2.2.1 Architectural Approaches

Table 9 summarizes the approaches whose scope is the whole system. Each one is then explained with its rationale, its consequences, and the alternatives that were considered.

*Table 9: Summary of architectural approaches.*

| ID | Approach | Addresses |
|----|----------|-----------|
| AA-1 | Modular monolith on the Next.js App Router | G4, CON-1 |
| AA-2 | Server-first user interface: React Server Components for reads, Server Actions for writes | QAS-5, QAS-10, G4 |
| AA-3 | Route handlers only for machine-to-machine and binary interfaces | QAS-4, QAS-5 |
| AA-4 | Layered architecture with a functional core of pure rule modules | QAS-7, QAS-11, QAS-9, SRS §3.5 |
| AA-5 | Database-enforced consistency through conditional updates and row locks | QAS-1, QAS-2, QAS-8 |
| AA-6 | Lazy plus periodic settlement | QAS-6, QAS-2 |
| AA-7 | Sidecar scheduler calling a secret-protected HTTP endpoint | QAS-6, G4 |
| AA-8 | Local-first AI with bounded capabilities | QAS-3, QAS-4, CON-5 |
| AA-9 | Deterministic rules as the authority, with human approval for high-impact decisions | QAS-7, QAS-8, G5, CON-7 |
| AA-10 | Database-backed opaque sessions and scrypt password hashing | QAS-5, CON-2, CON-3 |
| AA-11 | Forward-provisioned schema and an append-only event log | QAS-9, QAS-7 |
| AA-12 | Money as integer cents, with price snapshots in orders | QAS-8, G1 |

**AA-1 Modular monolith on the Next.js App Router.**

- **Decision.** A single TypeScript code base runs in one Node.js server process, which serves pages, mutations, and HTTP APIs. A small sidecar process provides scheduling (AA-7), and one PostgreSQL database holds all persistent data.
- **Rationale.** The stack is mandated (CON-1). One deployable unit is the smallest operational footprint a student team can manage (G4). Prisma-generated types are shared end to end by pages, actions, and domain modules, which catches schema mismatches at compile time.
- **Consequences.** The server process is a single point of failure, and scaling means a larger host or replicating the whole application. Replication is safe for transactions and reminders, because both rely on conditional updates (AA-5).
- **Alternatives rejected.**
  - A single-page application with a separate REST or GraphQL backend: it would duplicate validation and authorization and add a second deployable unit.
  - One microservice per capability (AI, routing, pricing): the operational overhead is not justified at campus scale.

**AA-2 Server-first user interface: React Server Components for reads, Server Actions for writes.**

- **Decision.** Every page is a dynamic React Server Component (`export const dynamic = "force-dynamic"`) that queries the database on the server and returns rendered HTML. Every mutation is a Server Action bound to an HTML form. After a mutation, the action calls `revalidatePath` so that affected pages are rendered again. Client components are used only where browser APIs are needed: the chat panel, the notifications dropdown, the image-upload preview, and microphone recording.
- **Rationale.**
  - Authorization and validation run only on the server.
  - The core forms work without client-side JavaScript.
  - There is no public CRUD API to secure, version, or document.
- **Consequences.**
  - Server Actions are framework-managed RPC endpoints that anyone can reach with a direct POST request. **Each action must therefore check authorization itself**: the code calls `requireRole` or `getCurrentUser` at the start of every action, without exception since D-3 was resolved in version 1.3. Actions that touch one user's orders or notifications also filter by that user (M3.9).
  - Every page view queries the database, because nothing is cached.
  - There is no middleware: protection lives at each entry point, where it is visible in code review.
- **Alternative rejected.** A REST API consumed by client-side fetching, for the reasons given under AA-1.

**AA-3 Route handlers only for machine-to-machine and binary interfaces.**

- **Decision.** Exactly four HTTP route handlers exist: `/api/chat` (JSON conversation), `/api/food-image-match` (multipart image upload), `/api/voice-listing-assistant` (multipart WAV upload), and `/api/scheduler/tick` (the scheduler endpoint). All four accept only POST, because each one either changes state or runs a model.
- **Rationale.** These interfaces need non-form payloads; explicit HTTP status codes that client code can act on (401, 403, 413, 415, 422, 503); or a caller that is not a browser.
- **Consequences.** The external interface is small and easy to review (Section 3.1.5.2).

**AA-4 Layered architecture with a functional core.**

- **Decision.** Modules are organized in four layers (Section 3.2). The highest-risk business rules, food-safety routing (`lib/rescue-routing.ts`), environmental estimation (`lib/estimator.ts`), and the surplus forecast (`lib/surplus-forecast.ts`, since version 1.5), are written as pure functions that perform no I/O. Thin persistence modules (`lib/rescue-dispatch.ts`, `lib/sync.ts`, `lib/surplus-engine.ts`, `lib/surplus-dashboard.ts`) wrap them and receive the database client as a parameter.
- **Rationale.**
  - Deterministic, unit-testable rules (QAS-7, QAS-11).
  - Satisfies the separation of user interface, service logic, and persistence required by SRS §3.5.
  - The same pure function is used both for the preview on the staff dashboard and for the action that creates the route, so the preview always matches the result.
- **Consequences.**
  - The approach is not yet applied uniformly. `lib/order-lifecycle.ts` and `lib/dynamic-pricing.ts` mix rules with queries, so the deterministic pricing scenarios required by REQ-FUNC-026 can only be tested against a database. Extracting their decision functions is the natural next step.
  - Pages are allowed some documented bridges across layers (Section 3.2).
- **Alternative rejected.** A strict service layer for every read. It would add pass-through code for little benefit in a small code base.

**AA-5 Database-enforced consistency through conditional updates and row locks.**

- **Decision.** Every state transition is a compare-and-set operation: an `updateMany` call whose `where` clause restates the expected current state (status, remaining quantity, timestamp, or price). The number of rows affected decides whether the transition succeeded. Where a read-modify-write spans several statements, it runs inside an interactive transaction that first locks a row with `SELECT … FOR UPDATE`: the listing row for reservation and rescue-route creation, and the dining hall's row for listing creation (I-4). Notifications are written in the same transaction as the change that causes them, so they are created exactly once.
- **Rationale.** Correctness under concurrent requests, and under settlement started from many entry points, without distributed locks or a job queue (QAS-1, QAS-2, QAS-8). PostgreSQL's default READ COMMITTED isolation is enough, because every write re-checks its own precondition.
- **Consequences.** Correctness depends on developers always writing the state predicate. This is stated as a constraint in Section 3.4.5.2, and the mechanism used for each transition is listed there.
- **Alternatives rejected.**
  - In-process mutexes: they do not work across processes, so they would fail once the server and the scheduler-triggered work run concurrently.
  - SERIALIZABLE isolation everywhere: every caller would need retry logic.

**AA-6 Lazy plus periodic settlement.**

- **Decision.** `settleUnavailableOrders()` is idempotent. It is called (a) at the start of every page render and state-changing action that depends on order or listing state, and (b) every minute through the scheduler.
- **Rationale.** Users never see a stale state, even when the scheduler is not running. The scheduler guarantees timeliness when nobody is using the application (QAS-6).
- **Consequences.** Page renders, which are HTTP GET requests, perform writes. Every render pays the cost of settlement, which is one `UPDATE` and one `SELECT` when nothing is due. This is a documented bridge in the layered view (B-2).
- **Alternatives rejected.**
  - PostgreSQL triggers or the `pg_cron` extension: business logic would live in SQL, where it is harder to test, and `pg_cron` is not part of the stock `postgres:16-alpine` image.
  - A Redis-backed job queue: it adds infrastructure (G4).

**AA-7 Sidecar scheduler calling a secret-protected HTTP endpoint.**

- **Decision.** `cron.js` runs as a separate Node.js process, launched together with the server by `concurrently` (`pnpm dev` and `pnpm start`). Every 60 seconds it sends `POST /api/scheduler/tick` to `APP_BASE_URL` with an `x-cron-secret` header. The endpoint runs settlement, the automatic-pricing review, the reminder sweeps, the impact-record sync, the retention sweep, and, since version 1.5, surplus-forecast generation for the halls that opted in.
- **Rationale.** All business logic stays in the Next.js code base and shares the same modules and database client. No operating-system cron configuration is needed, and the setup works the same way on Windows, macOS, and Linux development machines.
- **Consequences.**
  - The scheduler and the server must share `CRON_SECRET`. The endpoint compares it in constant time.
  - The target URL comes from `APP_BASE_URL` (default `http://localhost:3000`), so the scheduler can run on another host (D-11 resolved).
  - The endpoint changes state, so it accepts only POST; Next.js answers any other method with HTTP 405. Its name says what it does: reading notifications is a separate server action (M2.3). Until version 1.3 it was `GET /api/notifications` (review finding 8).
  - A replayed request can only start another tick. Every step of a tick is idempotent (conditional updates, atomic reminder claims, upserts, deletes by age, and forecast rows protected by a unique key), so a replay cannot repeat a transition, a markdown, a reminder, a forecast, or a forecast alert.
  - `cron.js` does not start a tick while the previous request is still pending, and stops waiting for one after 5 minutes. Overlapping ticks, for example from two scheduler processes, remain safe for the same reason as replays.

**AA-8 Local-first AI with bounded capabilities.**

- **Decision.** All inference goes to a local Ollama server, whose base URL is configurable. Three integration patterns are used:
  1. A tool-calling loop over five read-only tools whose queries run on the server with the caller's identity (the assistant). The fifth, the surplus-forecast tool (version 1.5), is offered only to staff members and administrators.
  2. JSON output constrained by a schema, with temperature 0, followed by server-side validation against the food catalog (image and voice input).
  3. Prompts that declare their inputs, such as transcripts and text in images, to be untrusted data rather than instructions.

  AI output never writes to the database. It only answers questions or pre-fills a form that a staff member reviews and submits.
- **Rationale.**
  - Privacy and PIPL (QAS-3, CON-5).
  - Graceful degradation (QAS-4).
  - Containment of prompt injection: even a fully manipulated model can read only what the signed-in user may read, and can change nothing.
- **Consequences.**
  - The reference host needs at least 16 GB of RAM (REQ-NFR-07).
  - Answer quality depends on small local models.
  - Every AI request has a time budget of 55 seconds, so the answer or the fallback reaches the user within the 60 seconds of REQ-NFR-02, REQ-NFR-03, and REQ-NFR-09. Speech recognition inside the voice request is capped further, at 30 seconds, so a hung speech model fails with its own message instead of consuming the budget reserved for field extraction (Section 3.4.5.4). A client that disconnects cancels the model call (D-7 and D-8 resolved).
  - The integration code currently contains three separate Ollama clients (D-14).
- **Alternatives rejected.**
  - Cloud LLM APIs: personal data would leave the campus, and they bring cost and key management.
  - A custom-trained image classifier: no labeled dataset exists.

**AA-9 Deterministic rules as the authority, with human approval for high-impact decisions.**

- **Decision.** Automatic discounts and rescue routing are deterministic, documented rule sets. Each stores a plain-language reason next to its result. Rescue routes require explicit staff approval when any of the following holds:
  - the estimated weight is 8 kg or more;
  - the destination is an external donation;
  - a human-facing destination has less than 60 minutes of safe handling time left;
  - only an unchecked fallback is available.
- **Rationale.** Human oversight (CON-7, G5), explainability, and testability. Future AI components may rank options or generate explanations, but they must not override the rule filters (SRS §3.6).
- **Consequences.** The rules are less adaptive than a learned policy. That trade-off is accepted until the planned AI modules (REQ-FUNC-021 and REQ-FUNC-023) are designed and evaluated.
- **Application to surplus forecasting (versions 1.5 and 1.6).** The first slice of REQ-FUNC-021 follows the same rule. Its method is a transparent statistical baseline (the median of the same weekday over the previous four weeks, the mean until version 1.6, with the lowest and highest of those weeks as the range), not a trained model, because the only data available is synthetic. Each hall opts in, and the setting is off by default. Forecasts are suggestions shown to staff: no code changes a listing, a price, or a preparation quantity from them. The baseline is evaluated against the seasonal naive forecast (same weekday last week) on the last 28 days, and the dashboards show both errors, so a future learned model has a measured bar to beat.

**AA-10 Database-backed opaque sessions and scrypt password hashing.**

- **Decision.**
  - **Session token.** A 32-byte random token is stored in an HTTP-only, `SameSite=Lax` cookie, which is also marked `Secure` in production.
  - **Server-side record.** Only the token's SHA-256 hash is stored, in `AuthSession`, with a 7-day expiry. The record is deleted at logout or when it is found to have expired.
  - **Passwords.** Passwords are hashed with scrypt, using a random 16-byte salt and a 64-byte key, and are verified with a timing-safe comparison.
- **Rationale.** Sessions can be revoked (REQ-FUNC-004), and a database leak reveals neither usable tokens nor passwords (CON-3).
- **Alternative rejected.** Stateless JWTs, which cannot be revoked on the server without a deny-list.

**AA-11 Forward-provisioned schema and an append-only event log.**

- **Decision.** The schema defines ten tables for planned capabilities: forecasting inputs and outputs, model versions, pricing policies, price history, listing drafts, media assets, and simulation scenarios. The seed populates them for demonstrations. Since version 1.5, the five forecasting tables (`DailyProduction`, `SurplusForecast`, `ModelVersion`, `WeatherObservation`, `CampaignEvent`) are used at runtime by the surplus-forecasting modules; the other five are still unused (packet 3.3-D). Separately, rescue routing records its audit trail in `ListingEvent`, an append-only log whose metadata is stored as JSON.
- **Rationale.** Future modules can be added without restructuring the core tables (QAS-9). The event log provides a complete record of each rescue decision (QAS-7).
- **Consequences.**
  - The unused tables enlarge the schema and may drift from the eventual design. The forecasting tables did: adopting them needed new columns (meal service, range, preparation suggestion, inputs, who logged a row, a per-hall opt-in) and a wider unique key. All were added by the additive migration `20261209120000_add_surplus_forecasting`, with no destructive change and no change to the core tables (QAS-9, Section 2.2.2).
  - A rescue dispatch references its listing through the nullable foreign key `listingId`, which the database enforces; the event log keeps the audit record of the decision. Before version 1.3 the link lived only in the JSON metadata of the event (review finding 16).
  - All of these tables are created by the committed migrations (D-1 resolved).

**AA-12 Money as integer cents, with price snapshots in orders.**

- **Decision.** All amounts are stored as integer cents. At reservation time, an `Order` copies the listing's `originalPriceCents`, `discountRate`, `finalPriceCents`, both fees, and the pickup window.
- **Rationale.**
  - No floating-point rounding errors.
  - Later markdowns (AA-9) can never change a price already captured by an order (REQ-FUNC-026 AC5).
  - Refunds are computed from the snapshot.
- **Consequences.** The pickup window is duplicated in `Order`. This is harmless today, because a listing's window cannot be edited after publication.

#### 2.2.2 Analysis Results

**Automated tests.** The automated tests are organized in three levels, and continuous integration runs all of them on every push and pull request (Section 3.5.5.2). The results below were recorded on 2026-11-30 for version 1.3, with Node's built-in test runner through `tsx` and PostgreSQL 16, and recorded again on 2026-12-09 for this revision, locally, on a PostgreSQL 18 database built from the migrations alone and then seeded. CI (PostgreSQL 16) runs the same suites again when this revision is pushed. The *Cases* column gives the current counts.

*Table 10: Automated test evidence.*

| Level | Suite | Scope | Cases | Result | Command |
|-------|-------|-------|-------|--------|---------|
| Unit (no database) | `lib/rescue-routing.test.ts` | Priority, safety, allergen, deadline, capacity, fallback, and approval rules; listing-quantity helpers; two end-to-end listing scenarios | 15 | 15 passed | `pnpm test` |
| Unit | `estimator.test.ts` | Metric calculation, emission-factor versioning, UNAVAILABLE and fallback handling, non-negative savings, countable orders, deduplication, aggregation | 9 | 9 passed | `pnpm test` |
| Unit | `lib/access-scope.test.ts` | Order and notification scopes of guests, students, staff members, and campus administrators; each role's home page and the post-login redirect; the forecast scope of each role (M3.9) | 13 | 13 passed | `pnpm test` |
| Unit | `lib/surplus-forecast.test.ts` | Campus day and day keys; the baseline forecast (median), its range, robustness to one mistyped week, minimum history, and look-ahead exclusion; kilogram basis; risk; seasonal naive comparison and backtest; production-entry rules (M3.13) | 13 | 13 passed | `pnpm test` |
| Unit | `lib/surplus-regression.test.ts` | Corrections of the test session: post-login redirect with control characters (M3.9); plain decimal leftover weights; a small weight not stored as 0 and 0 kg not counted as weighed (M3.13) | 3 | 3 passed | `pnpm test` |
| Integration (database) | `tests/integration/access-control.test.ts` | The scopes of M3.9 against real queries: overview orders by role (D-2), payment-page ownership (D-4), notification ownership (D-3) | 5 | 5 passed | `pnpm test:integration` |
| Integration | `tests/integration/concurrency.test.ts` | Simultaneous and interleaved listing creation (I-4); overlapping reminder claims and sweeps, and rollback after a simulated crash (D-9); concurrent settlement of a missed paid order | 6 | 6 passed | `pnpm test:integration` |
| Integration | `tests/integration/data-lifecycle.test.ts` | Impact record after a pickup and the shared report (D-5, D-6); empty report without a dining hall; retention sweep (Table 30); dispatch-to-listing foreign key | 4 | 4 passed | `pnpm test:integration` |
| Integration | `tests/integration/surplus-forecast.test.ts` | A hall that has not opted in gets no forecast; overlapping generations write each forecast and its alert once; stored range, suggestion, and inputs; the read model's hall scope; production-log upsert and correction; the assistant's forecast tool by role (M3.14, M3.15, M3.8) | 6 | 6 passed | `pnpm test:integration` |
| Integration | `tests/integration/surplus-regression.test.ts` | One high-risk alert per hall and day across series; a partial overlap still writes the other forecasts; alert and note name the history dates; the assistant's hall lookup (ambiguous names, `%` and `_`, exact name); missing logs from a series' first log (M3.14, M3.15, M3.8) | 5 | 5 passed | `pnpm test:integration` |
| End-to-end (HTTP, built app) | `tests/e2e/smoke.test.ts` | Overview as a guest, a student, staff of another hall, and the campus administrator (D-2); the campus dashboard by role and its hall filter, and the forecast page by role (REQ-FUNC-027, 028); payment page as a visitor, another student, and the owner (D-4); scheduler endpoint method, secret, and tick (review finding 8); `/forecast` with an `error` code that is not one of its messages | 13 | 13 passed | `pnpm test:e2e` |
| Database setup | CI steps `db:migrate`, `db:check-drift`, `db:seed` | The clean-install procedure on an empty database, and drift between the migrations and the schema (D-1) | — | Passed. The drift check exits with code 2 on the migrations of `9bf5f5b` and with 0 now | `pnpm db:check-drift` |

The integration and end-to-end suites create their own uniquely named records and delete them afterwards. The concurrency tests force the interleaving they check, by holding a transaction open while the competing call runs, so their result does not depend on timing. Run with the logic of version 1.2, the same interleavings produced two active listings of one dish and two reminders for one order; the tests therefore detect the defects they guard against.

The tests do not cover:

- the browser user interface (there are no UI end-to-end tests);
- the session check at the start of each server action, which is verified by inspection (a server action cannot be called outside Next.js without its build-time ID);
- the AI integrations with real models, because CI does not run Ollama;
- performance: REQ-NFR-01 to REQ-NFR-04 and REQ-NFR-09 are still unmeasured.

**Continuous integration and static analysis.**

- `.github/workflows/ci.yml` runs on every push and pull request to `main`. It installs dependencies with a frozen lockfile, generates and validates the Prisma client and schema, and runs the unit tests. It then builds an empty PostgreSQL 16 service database from the migrations alone, checks that they produce the schema (`pnpm db:check-drift`), seeds it, and runs the integration tests. Finally it runs lint and a production build, starts the built application, and runs the HTTP smoke tests against it.
- `.github/workflows/codeql.yml` runs CodeQL security analysis on pushes, on pull requests, and weekly.
- The build itself does not query the database, because every page is dynamic; the drift check, the seed, and the test steps are what exercise it.

**Concurrency and consistency.** Every state transition was reviewed for its concurrency-control mechanism. Table 36 in Section 3.4.5.2 gives the result. All transitions are compare-and-set or lock-protected, which satisfies QAS-1, QAS-2, and QAS-8 by construction; the integration tests of Table 10 check the critical cases, while the load measurement of SRS §4.2 is still pending. Since version 1.3 no transition uses check-then-act: reminders are claimed with a conditional update (D-9 resolved), and listing creation checks for duplicates under a lock on the dining hall (I-4). Notifications are written in the transaction of the change that causes them.

**Degradation.** The table below traces each failure of a dependency to its effect on the system.

*Table 11: Degradation analysis.*

| Failure | Effect | Mechanism |
|---------|--------|-----------|
| Ollama unreachable | Chat, image, and voice endpoints return HTTP 503 and the interface shows a fallback message. All marketplace workflows continue | No transaction path calls Ollama (AA-8). Satisfies QAS-4 |
| Ollama slow or hung | Every AI request ends within 55 s. Chat and voice input answer HTTP 503 with a fallback message; image matching answers HTTP 503 and staff select the food manually. Speech recognition has its own 30 s cap, so a hung speech model answers HTTP 504 with a message that the model could not answer within the preset time limit, and the manual form stays available. The first image after the vision model loads can time out on a CPU-only host | One time budget per request (`AI_REQUEST_BUDGET_MS` in M4.4), with a shorter cap for speech recognition (`ASR_TIMEOUT_MS` in M2.6); the classifier process is killed when it runs out (D-7 and D-8 resolved) |
| Python or Pillow missing | The image endpoint returns HTTP 503; staff select the food manually | `execFile` failure is caught; temporary files are still removed |
| Scheduler stopped or `CRON_SECRET` unset | Settlement still happens lazily on page views and actions, and impact records are still written after each pickup. Reminders, automatic pricing, the retention sweep, and forecast generation stop; a hall that turns forecasting on still gets its forecasts at once, because M2.8 generates them | AA-6; the endpoint returns HTTP 401 when the secret is unset |
| Surplus-forecast step fails | The rest of the tick completes, and the response reports `surplusForecastFailed: true`. Dashboards keep showing the forecasts already written; the step runs again on the next tick | The step runs last, in its own `try`/`catch` (Section 3.4.5.3); forecasts are suggestions, so no transaction depends on them |
| PostgreSQL unavailable | The whole application is unavailable | Single point of failure; no cache or read replica (accepted for the prototype) |

**Performance.** REQ-NFR-01 to REQ-NFR-04 have not been measured yet. An architectural review identifies the following factors:

- Every page render runs settlement before its own queries.
- `/merchant` loads every listing of the dining hall with all of its orders, and the overview loads every paid order and aggregates them in memory. Both grow with history and will eventually need pagination or SQL aggregation.
- The main access paths are indexed (for example, `Listing(diningHallId, status, pickupWindowStart)`, `Order(listingId, status)`, `Order(pickupWindowEnd, status)`, and `Notification(userId, createdAt)`).
- No AI call is on a transaction path.
- Forecast generation runs on the scheduler, not on page renders: a tick that finds today's and tomorrow's forecasts already written makes one query for them and stops. The dashboards read at most 28 days of production logs per series for the backtest.

**Modifiability (QAS-9).** Version 1.5 is the first test of QAS-9, because it adds the first slice of the predictive surplus engine (REQ-FUNC-021). The result:

- **New modules only, for the engine itself.** The engine is M3.13 (pure method), M3.14 (persistence and generation), M3.15 (read model), M2.8 (server actions), and M1.9 (pages and the chart). The assistant's forecast tool was added to M3.8, which is not a transaction module. The scheduler endpoint (M2.7) gained one isolated step that calls M3.14, and the staff dashboard (M1.5) a banner with today's forecast, read through M3.15.
- **No change to the core transaction modules.** `git diff d30b35f` is empty for `app/actions.ts` (M2.1), `lib/order-lifecycle.ts` (M3.1), `lib/dynamic-pricing.ts` (M3.2), the reminder module (M3.11), `lib/rescue-routing.ts`, `lib/rescue-dispatch.ts`, `lib/estimator.ts`, `lib/sync.ts`, and the notification module.
- **No destructive migration.** Migration `20261209120000_add_surplus_forecasting` adds an enumeration, an enumeration value, columns that are nullable or have defaults, a foreign key, and a unique index on the forecasts, and replaces the unique index of the production log with a wider one; it drops no table, column, or row. It was replayed on a database that had been migrated and seeded at `d30b35f`: it applied without errors, the drift check then passed, existing production rows received service DINNER, and every hall started opted out.
- **Finding: the forward-provisioned shapes were not enough.** The forecasting tables needed a meal service, a range, a preparation suggestion, the inputs used, the staff member who logged a row, an opt-in flag, and wider unique keys (packet 3.3-D). AA-11's warning that the shapes may drift held; the additive migration absorbed the difference.
- **Changes elsewhere came from the new role, not from the engine.** The read-only campus administrator (`ADMIN`, REQ-FUNC-003 AC5–6, REQ-FUNC-028) required changes to the session module (M4.1, `requireRole` and the home page of each role), the access-scope module (M3.9), the authentication actions (M2.2, post-login redirect), the overview (M1.1, no individual orders for administrators), the sign-in and sign-up pages (M1.2, the home page of each role), the shared layout (M1.7, navigation), and the assistant (M2.4 and M3.8, the tool list of each role, which the forecast tool needed). Each is a small, tested change (Table 10).

The scenario's response measure is therefore met.

**Conformance review.** The architecture has been compared with the implementation and with the SRS three times.

- **Review of version 1.0** (2026-11-21, commit `9bf5f5b`). Every source file was read against the views. The two unit-test suites were run, and the committed migrations were applied to an empty PostgreSQL 16 database before the seed was run on it. The review found D-1 to D-15.
- **Review of version 1.3** (2026-11-30). Each deviation was checked again after its fix, with the tests of Table 10 as evidence, and the full CI sequence (migrations, drift check, seed, and all three test levels) was run on an empty database.
- **Review of version 1.5** (2026-12-09, the commit that introduces this revision). The new modules were checked against the layer rules and the access matrix (Sections 3.2 and 4.2), the migrations were replayed on an upgraded database (see *Modifiability* below), and all three test levels were run again (Table 10). No new deviation was found.
- **Not covered by any review:** load and performance testing, penetration testing, the browser user interface, and the AI integrations with real models.

Severity levels:

- **High:** breaks a documented workflow.
- **Medium:** violates a stated requirement, acceptance criterion, or constraint in a way that can be reached in practice. Any reachable violation of a security, privacy, or acceptance criterion is at least Medium, however hard it is to exploit: the difficulty is recorded in the finding, not used to lower the severity.
- **Low:** design debt or documentation drift that violates no stated requirement.

Version 1.3 applied this rule to every deviation, following review finding 15; D-3, D-4, D-6, D-8, D-9, and D-12 moved from Low to Medium.

Each deviation has a status, a responsible role, and a target version:

- **Resolved:** fixed; the last column names the closure evidence.
- **Open:** a defect or design debt that is still to be corrected by the target.
- **Accepted:** a prototype limitation kept on purpose; the last column gives the rationale.

The roles belong to the development team: the *backend developer* (server actions, domain modules, data model), the *AI integration developer* (Ollama integrations), the *DevOps and quality owner* (CI, tests, deployment), and the *architecture owner* (this SAD and the register). The team assigns a member to each role at its progress reviews (Section 1.8).

*Table 12: Deviations found by the architecture conformance review.*

| ID | Severity | Type | Finding and evidence (review of version 1.0, commit `9bf5f5b`) | Requirement or rule affected | Status | Owner | Target | Resolution and closure evidence, or acceptance rationale |
|----|----------|------|----------------------------------------------------------------|------------------------------|--------|-------|--------|-----------------------------------------------------------|
| D-1 | High | Deployability, data | The committed migrations create only 9 of the 22 tables in `prisma/schema.prisma` and 6 of its 10 enumerations. `ListingDraft`, `ListingEvent`, `PriceChange`, `PricingPolicy`, `ModelVersion`, `DailyProduction`, `WeatherObservation`, `CampaignEvent`, `SurplusForecast`, `RescueDestination`, `RescueDispatch`, `SimulationScenario`, and `MediaAsset` exist only in the schema. On a database built with `pnpm db:migrate`, as the README instructs, the seed fails at `listingEvent.deleteMany()` and `/merchant` and the rescue-routing actions fail with missing-table errors. CI does not detect the drift | Data-model consistency criterion (Section 1.5.3.5); README setup; REQ-FUNC-024 | Resolved | Backend developer | 1.3 | Migration `20261130120000_add_rescue_and_roadmap_tables` creates the 13 tables and 4 enumerations. CI builds an empty database from the migrations alone, runs `pnpm db:check-drift` (exit code 2 on the migrations of `9bf5f5b`, 0 now) and `pnpm db:seed`, and runs the integration and HTTP tests on it (Table 10) |
| D-2 | Medium | Privacy | The overview page (`app/page.tsx`) lists the six most recent orders of *all* dining halls, with student names, meals, and amounts, to any visitor, including guests | REQ-FUNC-005 AC3 ("guests cannot … view other users' orders"); PIPL data minimization (SRS §3.4) | Resolved | Backend developer | 1.3 | The page uses `recentOrdersScope` (M3.9): guests see aggregate figures only, students their own orders, and staff the orders of their own dining hall. Tests: `access-scope` (unit), `access-control` (integration), `smoke` (HTTP) |
| D-3 | Medium (was Low) | Security | `markNotificationAsRead(id)` updates a notification by ID without checking the session or the owner. The IDs (cuid) are hard to guess and the impact is limited to the read flag | REQ-FUNC-017 AC5; SRS §3.3.2 ("notification … mutations shall be scoped to the signed-in user") | Resolved | Backend developer | 1.3 | The action requires a session and updates with `updateMany({ where: { id, userId } })` (M3.7 with M3.9). Anonymous, non-owner, and unknown-ID requests change nothing and all receive `{ success: false }`. Test: `access-control` (integration); the session check is verified by inspection |
| D-4 | Medium (was Low) | Security | `/pay/[ref]` loads an order by `paymentRef` without checking that it belongs to the current user, and shows the pickup code of RESERVED orders. Payment references are random UUIDs, so exploitation requires a leaked URL | REQ-FUNC-013 AC4 ("codes are never exposed to other students") | Resolved | Backend developer | 1.3 | The page looks the order up with `ownOrderByPaymentRef` (M3.9) and answers 404 for any other order, exactly as for an unknown one. Tests: `access-control` (integration); `smoke` (HTTP: the owner gets 200, another student 404 without the code, a visitor is redirected to the login page) |
| D-5 | Medium | Correctness | `syncImpactRecords()` is called only by `prisma/seed.ts`. Pickups confirmed after seeding never produce `ImpactRecord` rows, so the CO₂e, water, and land figures on `/` are stale | REQ-FUNC-025 AC1–2 (Impact Estimator); QAS-11 | Resolved | Backend developer | 1.3 | `confirmPickup` records the order's impact right after the pickup, and every scheduler tick adds any record that is still missing. Test: `data-lifecycle` (integration) |
| D-6 | Medium (was Low) | Consistency | `/impact` estimates CO₂ as a fixed 0.8 kg per meal, while `/` uses the Impact Estimator's emission factors (method `impact-v1.0`). The two pages can report different figures for the same pickups | REQ-FUNC-025 AC4 and AC6 (identifiable factors; consistent methods) | Resolved | Backend developer | 1.3 | `/impact` reads `getImpactReport()`, like `/`. Both pages show the method version, and the 0.8 kg heuristic is removed. Test: `data-lifecycle` (integration) |
| D-7 | Medium | Performance, availability | `lib/ollama.ts` calls Ollama without a timeout, for up to 5 rounds. A hung model server holds the request indefinitely | REQ-NFR-02 (time out within 60 s with an "unavailable" message) | Resolved | AI integration developer | 1.3 | Each chat request has a 55 s budget shared by all rounds, enforced with an abort signal on every call; a client disconnect cancels it, and the error maps to HTTP 503. Verified by inspection; the latency measurement of REQ-NFR-02 is still pending |
| D-8 | Medium (was Low) | Performance | Image matching allows 180 s (the route's `execFile` timeout and Python's `urlopen` timeout); voice processing allows 120 s plus 90 s | REQ-NFR-03 (time out within 60 s); REQ-NFR-09 (added in SRS v1.6) | Resolved | AI integration developer | 1.3 | Image: the model call is limited to 45 s, and the classifier process is killed at 55 s. Voice: transcription and extraction share one 55 s budget. Version 1.4 adds a separate 30 s cap on the speech-recognition call, which answers HTTP 504 with a time-limit message when it expires (`ASR_TIMEOUT_MS`; REQ-NFR-09 in SRS v1.7). The SRS had no response-time target for voice; SRS v1.6 adds REQ-NFR-09. Verified by inspection; measurements pending |
| D-9 | Medium (was Low) | Reliability | The reminder sweep reads the orders whose reminder flag is false, creates the notification, and only then sets the flag. If two scheduler ticks overlap, or the process crashes between the two writes, a reminder can be sent twice. Version 1.3 extended this deviation to the state-change notifications, which were created after their transition committed, so that a crash between the two lost them (review finding 7) | REQ-FUNC-018 AC3 ("sent at most once"); REQ-FUNC-017 AC2 | Resolved | Backend developer | 1.3 | M3.11 claims each reminder with a conditional update and writes its notification in the same transaction. Every state-change notification is written in the transaction of its transition (Section 3.4.5.2). Tests: `concurrency` (integration): overlapping claims and sweeps, rollback after a simulated crash, concurrent settlement |
| D-10 | Low | Deployability | `app/scripts/classify_meal.py` imports Pillow (`PIL`) to resize images, but the README does not mention installing it. (SRS v1.5 lists the dependency.) Without Pillow, image matching fails (degrading to manual selection) | README setup | Resolved | DevOps and quality owner | 1.3 | `requirements.txt` (`pillow>=9.1`), with a setup step in the README and in SRS Appendix D |
| D-11 | Low | Deployability | `cron.js` calls `http://localhost:3000/api/notifications`, so the scheduler must run on the same host as the server, which must listen on port 3000 | Deployment flexibility (Section 3.5) | Resolved | DevOps and quality owner | 1.3 | `cron.js` reads `APP_BASE_URL` (default `http://localhost:3000`) and calls the renamed endpoint. Verified by running a tick against the built application |
| D-12 | Medium (was Low) | Coupling | `signUp` connects every new student to the dining hall with the hard-coded ID `hall-main`, which only the seed creates. On a database without that record, every signup fails. Students do not need a dining hall | REQ-FUNC-002; data-model semantics (a dining hall is the scope of a staff member) | Resolved | Backend developer | 1.3 | The connection is removed, so students have no dining hall. Verified by inspection: no student page reads a student's dining hall |
| D-13 | Low | Auditability | Automatic pricing keeps only the latest review reason on the listing (`lastAutoPriceReason`); the `PriceChange` table exists but is never written, so the history of markdowns is lost | REQ-FUNC-026 AC6 is met (the latest reason is stored and shown); the history is design debt | Open | Backend developer | When REQ-FUNC-023 is designed | Write a `PriceChange` row for each applied markdown. No stated requirement is violated, so the work waits for the pricing agent that will own `PriceChange` |
| D-14 | Low | Modifiability | There are three separate Ollama clients: `lib/ollama.ts`, an inline `fetch` in the voice route, and `urllib` in the Python script. The 10-minute payment hold is written as a literal in both `app/actions.ts` and `lib/order-lifecycle.ts` | Layer rule LC-5 (Section 3.2); single source of truth for business rules | Open | AI integration developer | SAD 1.4 | Partly reduced: the voice route now takes its time budget and abort handling from M4.4, but still sends its own requests. Remaining: route all text and audio inference through M4.4, and share the hold constant |
| D-15 | Low | Documentation | The entity-relationship diagrams in `docs/database/` (2026-10-17) predate the impact, pricing, and rescue additions. (The outdated SRS status of REQ-FUNC-025, also reported here in SAD v1.0, was corrected in SRS v1.5.) | Consistency between documents (Section 4.1) | Accepted | Architecture owner | — | The diagrams are kept as a historical record. Section 3.3 and `prisma/schema.prisma` are the reference, and Table 5 marks the diagrams as superseded |

**Open items carried over from the SRS.** Login rate limiting, account deletion, order anonymization, a backup policy, and a separate approver role for rescue routing are still open (SRS §3.4 and §4.3). Expired sessions and old notifications are already deleted by the scheduler (Table 30). The open items must be resolved before any deployment beyond the course-demonstration profile (Section 3.5.4).

#### 2.2.3 Requirements Coverage

The table maps each requirement to the architectural elements that address it. Element identifiers are defined in Section 3 and indexed in Section 6.1.

*Table 13: Requirements coverage.*

| Requirement | Addressed by (elements) | Views | Notes |
|-------------|-------------------------|-------|-------|
| REQ-FUNC-001 User login | M2.2 `login`, M4.1 `createSession`, M4.2 `verifyPassword`, M3.9 `postLoginPath`, M1.2 | 3.1, 3.4 | Redirects only to safe internal paths that the role may open (`/merchant`, `/impact`, and `/forecast` for staff; `/admin` for administrators); otherwise to the role's home page |
| REQ-FUNC-002 Student registration | M2.2 `signUp`, M4.2 `hashPassword` | 3.1 | Students have no dining hall (D-12 resolved) |
| REQ-FUNC-003 Role-based access control | M4.1 `requireRole` and `getCurrentUser`, called at every page, action, and route; dining-hall predicates in queries; owner, forecast, and home-page scopes of M3.9 | 3.1, 3.2, 3.4 | AA-2 (D-3 and D-4 resolved). Three roles; `ADMIN` is read-only and sees no individual orders (AC5–6) |
| REQ-FUNC-004 Session management | M4.1; entity `AuthSession` | 3.3, 3.4 | AA-10 |
| REQ-FUNC-005 Guest browsing | M1.1 (aggregate figures only for guests, through M3.9), M1.3; M1.7 guest mode | 3.1 | D-2 resolved |
| REQ-FUNC-006 Listing publication | M2.1 `createListing`, M3.10, M1.5; entities `Listing` and `Food` | 3.1, 3.3 | Invariants I-1 to I-4; I-4 under a lock on the dining hall |
| REQ-FUNC-007 Withdrawal and lifecycle | M2.1 `withdrawListing`, M3.1 | 3.3, 3.4 | Listing state machine (Figure 6) |
| REQ-FUNC-008 Listing browsing | M1.3 (filters on status, quantity, and pickup window) | 3.1 | Shared food catalog (Section 3.3.3) |
| REQ-FUNC-009 Listing filtering | M1.3 (URL query parameters translated into Prisma filters) | 3.1 | An empty `Food.allergens` array means the catalog records no supported allergens; those listings remain eligible under allergen exclusions |
| REQ-FUNC-010 Reservation | M2.1 `claimListing` | 3.4 | AA-5; QAS-1 |
| REQ-FUNC-011 Simulated payment | M1.4, M2.1 `confirmPayment`, M1.8 `FakeQR` | 3.4 | QAS-2 (D-4 resolved) |
| REQ-FUNC-012 Settlement and refunds | M3.1, triggered by M1, M2.1, M2.7, and M3.8 | 3.4 | AA-6; Order state machine (Figure 7) |
| REQ-FUNC-013 Pickup code | M2.1 `generatePickupCode` (cryptographic random bytes, 30-character alphabet); shown only to the owner (M1.4 with M3.9) | 3.4 | Invariant I-6 (D-4 resolved) |
| REQ-FUNC-014 Pickup confirmation | M2.1 `confirmPickup`; M3.6 records the impact | 3.4 | Compare-and-set from RESERVED, with the notification in the same transaction |
| REQ-FUNC-015 Operational summary | M1.5 (term metrics), M1.1 | 3.1 | Metrics computed in pages; see the background of Section 3.2 |
| REQ-FUNC-016 Impact reporting | M1.6, M3.6 | 3.1, 3.3 | Same report as M1.1 (D-6 resolved) |
| REQ-FUNC-017 In-app notifications | M3.7, M3.11, M2.1, M3.1, M2.3, M1.8 `Notifications` | 3.1, 3.4 | Notifications are rows written in the same transaction as the event that causes them (D-3 and D-9 resolved) |
| REQ-FUNC-018 Timed reminders | M3.11, through M2.7 and M5 | 3.4 | Each reminder exactly once (D-9 resolved) |
| REQ-FUNC-019 Conversational assistant | M2.4, M4.4, M3.8 (`chatToolsFor`), M1.8 `ChatWidget` | 3.4 | AA-8 (D-7 resolved). The forecast tool is offered to staff and administrators only, scoped by M3.9 (AC8) |
| REQ-FUNC-020 Multimodal listing assistant | M2.5, M4.5, M2.6, M1.8 `FoodImageMatcher` and `VoiceListingAssistant` | 3.4 | AA-8 (D-8 and D-10 resolved) |
| REQ-FUNC-024 Rescue routing | M3.3, M3.4, M2.1 rescue actions, M1.5 rescue panel; entities `RescueDestination`, `RescueDispatch`, `ListingEvent` | 3.3, 3.4 | AA-4, AA-9, AA-11 (D-1 resolved) |
| REQ-FUNC-026 Automatic discounts | M3.2 (through M2.7 and M5); opt-in in M2.1 `createListing` | 3.4 | QAS-8. See D-13 |
| REQ-FUNC-021 Predictive surplus engine (partially implemented) | M3.13 (baseline method), M3.14 (generation), M3.15 (read model), M2.8 `setSurplusForecasting`, M2.7 (sixth tick step), M1.9, M1.5 banner, M3.8 forecast tool; entities `SurplusForecast`, `ModelVersion`, `DailyProduction`, `WeatherObservation`, `CampaignEvent`; `DiningHall.surplusForecastEnabled` | 3.1, 3.3, 3.4 | AA-4, AA-9; QAS-2, QAS-9 (met). Opt-in per hall, suggestions only. Planned: a learned model with weather, event, and timetable features |
| REQ-FUNC-027 Production log | M2.8 `logDailyProduction`, M3.13 `parseProductionEntry`, M3.14 `recordDailyProduction`, M1.9 (`/forecast` form and recent logs); entity `DailyProduction` | 3.1, 3.3, 3.4 | Upsert on the hall, day, service, and category; records who logged the row |
| REQ-FUNC-028 Campus dashboard | M1.9 (`/admin`, hall filter), M3.15, M3.9 `forecastHallScope`, M4.1 `requireRole("ADMIN")`, M1.7 navigation | 3.1, 3.2 | Read-only; aggregates only (no individual orders); unknown hall filter redirects to `/admin` |
| REQ-FUNC-022 Prep copilot (planned) | Forward-provisioned entity `SimulationScenario`; would build on M3.13 and M3.14 | 3.3 | Future domain module in L3 |
| REQ-FUNC-023 Dynamic pricing agent (planned) | Forward-provisioned entities `PricingPolicy`, `PriceChange`; would sit behind the interface of M3.2 | 3.3 | Must keep the fairness constraints of AA-9 |
| REQ-FUNC-025 Impact estimator (partially implemented) | M3.5, M3.6; entities `EmissionFactor` and `ImpactRecord`; display in M1.1 and M1.6 | 3.3 | D-5 and D-6 resolved; the emission factors are still illustrative |
| REQ-NFR-01 Performance | AA-2; database indexes; no AI on transaction paths | 3.4 | Not yet measured |
| REQ-NFR-02 Chat latency | M4.4 | 3.4 | 55 s time budget (D-7 resolved); latency not yet measured |
| REQ-NFR-03 Image matching latency | M2.5, M4.5 | 3.4 | 55 s time budget (D-8 resolved); latency not yet measured |
| REQ-NFR-04 Settlement timeliness | M5 (60 s tick) and lazy settlement | 3.4 | AA-6, AA-7 |
| REQ-NFR-05 Degraded operation | AI isolated in M2.4–M2.6 | 3.4 | Degradation analysis above |
| REQ-NFR-06 Browsers and accessibility | M1 (labels, `aria-live` regions, screen-reader-only labels) | 3.1 | Not an architectural driver beyond CON-4 |
| REQ-NFR-07 Reference environment | Deployment node N2 | 3.5 | At least 16 GB RAM; Ollama as a separate service |
| REQ-NFR-08 Availability target | Single-host deployment | 3.5 | PostgreSQL and the server are single points of failure |
| REQ-NFR-09 Voice input time limit | M2.6, M4.4 | 3.4 | 55 s time budget shared by transcription and extraction, with a separate 30 s cap on speech recognition (`ASR_TIMEOUT_MS`); latency not yet measured |
| SRS §3.3.2 Security | M4.1, M4.2, M3.9; secret-protected POST endpoint M2.7; file validation in M2.5 and M2.6; loopback binding of C4 and C5 | 3.4, 3.5 | D-3 and D-4 resolved; rate limiting still open |
| SRS §3.4 Compliance (PIPL) | AA-8; personal-data classification and retention schedule (Table 30); M3.12 | 3.3, 3.4 | D-2 resolved; session and notification retention enforced; account deletion and order anonymization still open |

#### 2.2.4 Summary of Background Changes Reflected in Current Version

**Version 1.6** records changes to the surplus modules (SRS v1.9):

1. **Method** (M3.13): the expected leftovers and the expected prepared meals are the median of the same weekday over the previous four weeks, not the mean. With three or four weeks of history, one mistyped log no longer moves the forecast; the range still shows it. The model identity becomes `surplus-baseline-v2`, label `v2.0`, method `seasonal-moving-median`, so forecasts of the two methods are never mixed (Appendix A.2).
2. **Generation** (M3.14, Table 36): forecasts are inserted with `skipDuplicates`, so a forecast written first by an overlapping run no longer rolls back the others of that hall and day. Only a run that inserted a forecast can alert, and a staff member who already has the day's high-risk alert gets no second one, even when another series becomes forecastable later (REQ-FUNC-021 AC9).
3. **Production log** (M3.13, M3.15, M1.9): leftover weights must be plain decimal numbers; a positive weight is stored as at least 0.1 kg; a weight of 0 kg does not count as weighed; missing-log warnings count only days after a series' first log; an unknown `error` code in the address of `/forecast` is ignored instead of failing the page.
4. **Assistant** (M3.8): an administrator's hall name is matched in code (an exact name first), so `%` and `_` are plain characters; a name that matches several halls returns the list instead of an arbitrary hall.
5. **Sign-in** (M3.9): `postLoginPath` rejects a requested page that contains control characters, because browsers drop tabs and line breaks and `/<TAB>/host` would leave the site.
6. **Clarifications**: forecasts never publish anything and staff decide (AA-9); the dashboards' actual figures come from the logs, and the backtest evaluates the method on the current logs.
7. **Tests**: `lib/surplus-regression.test.ts`, `tests/integration/surplus-regression.test.ts`, and one HTTP case keep these corrections (Section 2.2.2).

**Version 1.5** records the first slice of the predictive surplus engine and the campus administrator (SRS v1.8):

1. **Surplus forecasting** (REQ-FUNC-021): modules M3.13 to M3.15 and M2.8; a sixth, isolated step of the scheduler tick (Figure 15, Table 11); opt-in per hall; idempotent generation (Table 36); AA-4 and AA-9 extended to the forecast.
2. **Production log** (REQ-FUNC-027): staff log each service on `/forecast` (M1.9, M2.8); validation rules in M3.13 (Appendix A.2).
3. **Campus administrator** (REQ-FUNC-003 AC5–6, REQ-FUNC-028): role `ADMIN`, the read-only campus dashboard `/admin` with a hall filter, and the home page of each role (M3.9, M4.1, M2.2, M1.1, M1.2, M1.7).
4. **Assistant** (REQ-FUNC-019 AC8): a fifth, read-only tool for forecasts, offered by role (M3.8, M2.4, Table 37).
5. **Data model**: five forward-provisioned tables come into use, with the additive migration `20261209120000_add_surplus_forecasting` (packet 3.3-D, AA-11); new personal-data item `DailyProduction.recordedById` (Table 30); new data stewards (Section 3.3.4).
6. **Analysis**: QAS-9 evaluated and met; test evidence and the conformance review updated (Section 2.2.2).

**Version 1.4** corrected documentation found in the week-12 peer review and recorded the 30 s speech-recognition cap (revision history).

**Version 1.1** traced the SAD to SRS v1.5, and **version 1.2** made editorial changes to Section 1. Neither changed the architecture.

**Version 1.3** responds to Team E's review of version 1.2 (GitHub issue #11) and records the corrections made to the code at the same time. The driver of every change is a review finding or a deviation of Table 12:

1. **Version information** (finding 1): the cover, the document-control table, Section 1.1, and the revision history now give one current version and date.
2. **Schema and migrations** (finding 2, D-1): the missing migration, with a drift check and a seeded clean database in CI (Sections 3.3 and 3.5.5.2).
3. **Guest privacy** (finding 3, D-2): access scopes in the new module M3.9; guests see aggregate figures only (Sections 3.1.5.2 and 3.2).
4. **Ownership checks** (findings 4 and 5, D-3 and D-4): owner-scoped notification updates and payment-page lookups (Tables 19 and 20).
5. **Duplicate listings** (finding 6, I-4): listing creation serialized under a lock on the dining hall, in the new module M3.10 (Tables 29 and 36).
6. **Reminders and notifications** (finding 7, D-9): exactly-once delivery, in the new module M3.11 (Section 3.4.5.2).
7. **Scheduler endpoint** (finding 8, D-11): `POST /api/scheduler/tick`, with a configurable target (AA-3, AA-7, Tables 21 and 35, Figure 15).
8. **Impact figures** (finding 9, D-5 and D-6): runtime synchronization and one report for both pages (Section 3.3.5.3).
9. **AI time limits** (finding 10, D-7 and D-8): a 55 s budget per request, a 30 s cap on speech recognition, and REQ-NFR-09 for voice in SRS v1.7 (Section 3.4.5.4).
10. **Tests and CI** (finding 11): three test levels, all run in CI (Table 10, Section 3.5.5.2).
11. **Retention** (finding 12): a retention schedule, and the new module M3.12 (Table 30).
12. **Standards** (finding 13): ISO/IEC/IEEE 42010:2022 (Sections 1.5 and 5).
13. **Stakeholders and data stewards** (finding 14): rescue partners and reference-data stewards (Sections 1.4, 3.3.4, and 3.4.5.5).
14. **Deviation register** (finding 15): status, owner, target, closure evidence, and one severity rule (Section 2.2.2). D-10 and D-12 were fixed in the same pass.
15. **Dispatch–listing link** (finding 16): the foreign key `RescueDispatch.listingId` (Section 3.3.5.2).
16. **Deployment** (finding 17): deployment profiles, loopback binding, and the rules for a remote Ollama host (Section 3.5).

To give context to readers, the table below records how the architecture evolved before baseline 1.0. It is reconstructed from the Git history, the migration history, and `docs/TEAM_LOG.md`.

*Table 14: Architecture evolution before baseline 1.0.*

| Date | Architectural change | Evidence |
|------|----------------------|----------|
| 2026-09-21 | Baseline Next.js application created | First commits |
| 2026-09-27 | Login page; initial schema (`DiningHall`, `Listing`, `Order`, `User`, `AuthSession`) | Migration `20260927035643_init` |
| 2026-10-12 | SRS v0.1, first entity-relationship diagram, GitHub Actions workflow | Commits of 2026-10-12 |
| 2026-10-16/17 | Simulated payment (pending-payment status, payment fields, QR page); food catalog extracted from `Listing` into `Food` | Migrations `add_pending_payment_status`, `add_payment_fields`, `add_food_model` |
| 2026-10-19 | Refunds; public overview page before login | Migration `add_order_refunds` |
| 2026-10-21 | In-app notifications and the scheduler sidecar; local AI chat assistant using Ollama tool calling | Migration `add_notifications`; commit `1553611` |
| 2026-10-26 | Meal image matching through a Python script and a local vision model | Commit `6455f30` |
| 2026-11-08 | Voice listing input; peer-review remediation (SRS v1.2 and v1.3) | Commit `f9b008d` |
| 2026-11-10 to 16 | Impact Estimator (pure core, sync layer, `EmissionFactor` and `ImpactRecord`) | Commit `29470eb`; migration `add_impact_tracking` |
| 2026-11-16 | Rule-based automatic discounts | Commit `8d6fd2d`; migration `add_rule_based_pricing` |
| 2026-11-18 to 21 | Rule-based rescue router, with its unit tests | Commits `dfe73da`, `9bf5f5b` |

### 2.3 Product Line Reuse Considerations

Not applicable: SecondHelping is a single product, not a software product line. No pre-planned variants are produced or supported.

The following reuse is possible but not currently planned:

1. The pure rule modules (`lib/rescue-routing.ts` and `lib/estimator.ts`) are framework-independent TypeScript and could be reused by another food-recovery system.
2. The minimal Ollama client with its tool-calling loop (`lib/ollama.ts`) has no dependencies.
3. Because the data model supports several dining halls, another campus could be supported by seeding different dining halls, rescue destinations, and emission factors. Multi-campus operation, however, is outside the scope of the current phase (SRS §1.2).

## 3. Views

This section contains the views of the software architecture. A view is a representation of a whole system from the perspective of a related set of concerns [IEEE 1471]. Concretely, a view shows one kind of architectural element that occurs in the system, its properties, and the relations among the elements. Each view conforms to one of the viewpoints defined in Section 1.5.

Architectural views fall into three groups, depending on the broad nature of the elements they show:

- **Module views** show units of implementation and their responsibilities. They answer questions such as: What is each module responsible for? What may each module use? Where does a given piece of functionality live?
- **Component-and-connector views** show runtime components and the connectors through which they interact. They answer questions such as: What executes? How does data move between parts? What happens when a part fails? What runs concurrently?
- **Allocation views** show how software elements map to the non-software environment: hosts, containers, external services, and build infrastructure.

The views presented in this SAD are the following:

*Table 15: Views presented in this SAD.*

| Name of view | Viewtype that defines this view | Types of elements and relations shown | Module view? | C&C view? | Allocation view? |
|--------------|---------------------------------|---------------------------------------|--------------|-----------|------------------|
| 3.1 Module Decomposition | Module | Modules; *is-part-of* | Yes | No | No |
| 3.2 Layered | Module | Layers and modules; *allowed-to-use*, observed *uses* | Yes | No | No |
| 3.3 Data Model | Module (data model style) | Data entities, attributes, enumerations; associations with cardinality; entity state machines | Yes | No | No |
| 3.4 Runtime Component-and-Connector | Component-and-connector | Processes, services, and subprocesses; page-request, server-action, API, SQL, inference, process-invocation, and periodic-trigger connectors | No | Yes | No |
| 3.5 Deployment | Allocation | Runtime components, hosts, containers, services, CI runners; *allocated-to*, network paths | No | No | Yes |

### 3.1 Module Decomposition View

#### 3.1.1 View Description

This view conforms to the Module Decomposition viewpoint (Section 1.5.1). It partitions SecondHelping into seven top-level modules (M1 to M7) and their leaf modules, assigns each leaf a responsibility, maps every source file in the repository to exactly one leaf module, and records the public interface of each module that others depend on. Generated code (`app/generated/prisma/`) is assigned to M4.3. Static assets (`public/`) and documentation (`docs/`) are not modules.

#### 3.1.2 View Packet Overview

This view has been divided into the following view packets for convenience of presentation:

*Table 16: View packets of the Module Decomposition view.*

| Packet | Content | Section |
|--------|---------|---------|
| 3.1-A Top-level decomposition | M1 to M7, with the external libraries and services the system depends on | 3.1.5.1 |
| 3.1-B Presentation and application entry points | Leaf modules of M1 and M2; the interfaces of pages, server actions, and HTTP APIs | 3.1.5.2 |
| 3.1-C Domain logic and infrastructure | Leaf modules of M3 and M4; the exported interfaces of the library modules | 3.1.5.3 |

The set is complete: packet A covers every top-level module, and M5 to M7 are leaves documented in packet A. It is also non-duplicative: every leaf module is detailed in exactly one packet.

#### 3.1.3 Architecture Background

The decomposition follows two conventions:

1. **Next.js App Router conventions.** The `app/` directory holds routing, pages, server actions, and route handlers. The `lib/` directory holds shared server-side logic.
2. **One module per capability within `lib/`.** Each file owns one business capability: settlement, pricing, rescue routing, impact estimation, notifications, assistant tools, session handling, passwords, data access, or Ollama access.

Server actions and route handlers (M2) are separated from rendering (M1), even though both live under `app/`, because they are the system's *entry points*. Every authorization check and input validation for a mutation happens in M2 (AA-2, AA-3).

The Prisma client is generated into `app/generated/prisma/` by `pnpm db:generate`. That directory is ignored by Git and must not be edited by hand.

#### 3.1.4 Variability Mechanisms

- **Environment variables.** These select the database, the Ollama server and its models, the Python executable, and the scheduler secret (Appendix A.1).
- **Named constants.** Business-rule parameters (fees, payment hold, pricing thresholds, routing thresholds, size limits, and timeouts) are named constants in their modules (Appendix A.2). Changing one requires a code change and a new build.
- **Per-listing opt-in.** The `autoPricingEnabled` flag, chosen by staff when publishing a listing, decides whether M3.2 reviews that listing.
- **Data-driven configuration.** Rescue destinations (type, capacity, active flag) and emission factors (per category, versioned by `validFrom`) are database records. Changing them requires no code change. Seed data is currently the only way to maintain them, which the development team does on behalf of their stewards (Section 3.3.4).
- **Estimator options.** `ImpactEstimator` accepts `allowFallback` and `fallbackCategory`. Fallback is off by default, which yields the honest UNAVAILABLE basis (QAS-11).

#### 3.1.5 View Packets

##### 3.1.5.1 View Packet 3.1-A: Top-Level Decomposition

###### 3.1.5.1.1 Primary Presentation

```text
SecondHelping
├── M1  Presentation .............................. app/ (pages and components)
│   ├── M1.1  Overview page ....................... app/page.tsx  (route /)
│   ├── M1.2  Authentication pages ................ app/login/page.tsx, app/signup/page.tsx
│   ├── M1.3  Student marketplace page ............ app/orders/page.tsx, app/student/page.tsx (redirect)
│   ├── M1.4  Simulated payment page .............. app/pay/[ref]/page.tsx
│   ├── M1.5  Staff dashboard ..................... app/merchant/page.tsx
│   ├── M1.6  Impact report page .................. app/impact/page.tsx
│   ├── M1.7  Layout and dashboard shell .......... app/layout.tsx, app/globals.css,
│   │                                               app/components/DashboardShell.tsx
│   ├── M1.8  Interactive client components ....... app/components/ChatWidget.tsx, Notifications.tsx,
│   │                                               FoodImageMatcher.tsx, VoiceListingAssistant.tsx,
│   │                                               ClearFiltersLink.tsx, FakeQR.tsx, LocalClock.tsx,
│   │                                               SurplusChart.tsx
│   └── M1.9  Surplus forecast pages .............. app/forecast/page.tsx, app/admin/page.tsx,
│                                                   app/components/SurplusDashboardView.tsx
├── M2  Application entry points
│   ├── M2.1  Marketplace server actions .......... app/actions.ts
│   ├── M2.2  Authentication server actions ....... app/auth-actions.ts
│   ├── M2.3  Notification server actions ......... app/notifications/actions/notifications-actions.ts
│   ├── M2.4  Assistant API ....................... app/api/chat/route.ts
│   ├── M2.5  Image-matching API .................. app/api/food-image-match/route.ts
│   ├── M2.6  Voice-listing API ................... app/api/voice-listing-assistant/route.ts
│   ├── M2.7  Scheduler API ....................... app/api/scheduler/tick/route.ts
│   └── M2.8  Forecast server actions ............. app/forecast-actions.ts
├── M3  Domain logic .............................. lib/
│   ├── M3.1  Order lifecycle and settlement ...... lib/order-lifecycle.ts
│   ├── M3.2  Automatic pricing policy ............ lib/dynamic-pricing.ts
│   ├── M3.3  Rescue routing rules (pure) ......... lib/rescue-routing.ts
│   ├── M3.4  Rescue dispatch store ............... lib/rescue-dispatch.ts
│   ├── M3.5  Impact estimator (pure) ............. lib/estimator.ts
│   ├── M3.6  Impact sync and reporting ........... lib/sync.ts
│   ├── M3.7  Order notifications ................. lib/notifications.ts
│   ├── M3.8  Assistant tools ..................... lib/chat-tools.ts
│   ├── M3.9  Access scopes (pure) ................ lib/access-scope.ts
│   ├── M3.10 Listing publication ................. lib/listings.ts
│   ├── M3.11 Pickup reminders .................... lib/reminders.ts
│   ├── M3.12 Data retention ...................... lib/retention.ts
│   ├── M3.13 Surplus forecast method (pure) ...... lib/surplus-forecast.ts
│   ├── M3.14 Surplus forecast engine ............. lib/surplus-engine.ts
│   └── M3.15 Surplus dashboard read model ........ lib/surplus-dashboard.ts
├── M4  Infrastructure
│   ├── M4.1  Session and access control .......... lib/auth.ts
│   ├── M4.2  Password hashing .................... lib/password.ts
│   ├── M4.3  Data access ......................... lib/prisma.ts, app/generated/prisma/ (generated)
│   ├── M4.4  Ollama chat client .................. lib/ollama.ts
│   └── M4.5  Meal image classifier ............... app/scripts/classify_meal.py
├── M5  Scheduler ................................. cron.js
├── M6  Persistence definition and data tooling ... prisma/schema.prisma, prisma/migrations/,
│                                                   prisma/seed.ts, prisma/migrate-passwords.ts,
│                                                   prisma7.config.ts
└── M7  Build, verification and operations ........ package.json, pnpm-lock.yaml, pnpm-workspace.yaml,
                                                    tsconfig.json, eslint.config.mjs, next.config.ts,
                                                    postcss.config.mjs, docker-compose.yml, .env.example,
                                                    requirements.txt, .github/workflows/,
                                                    lib/rescue-routing.test.ts, lib/access-scope.test.ts,
                                                    lib/surplus-forecast.test.ts, estimator.test.ts, tests/
```

*Figure 2: Module decomposition of SecondHelping (outline notation; each leaf shows its source location).*

###### 3.1.5.1.2 Element Catalog

**Elements.**

*Table 17: Top-level modules.*

| Module | Responsibility | Principal requirements |
|--------|----------------|------------------------|
| M1 Presentation | Renders every page on the server from live data and provides the few interactive widgets that need browser APIs. Contains no authorization logic of its own beyond calling M4.1 guards before rendering | REQ-FUNC-005, 008, 009, 015, 016, 021, 027, 028; REQ-NFR-06 |
| M2 Application entry points | The only places where requests from outside can change state. Each entry point authenticates and authorizes the caller, validates input, invokes domain logic or data access, and revalidates the affected pages | REQ-FUNC-001 to 014, 017 to 021, 024, 026, 027 |
| M3 Domain logic | Business rules and the services that apply them: settlement, pricing, rescue routing, impact estimation, notification composition, assistant tools, access scopes, listing publication, reminders, data retention, and surplus forecasting | REQ-FUNC-003, 005 to 007, 012, 013, 017 to 019, 021, 024 to 028; SRS §3.4 |
| M4 Infrastructure | Technical services used by the layers above: sessions, password hashing, the database client, and the Ollama adapters | REQ-FUNC-001, 004, 019, 020; CON-2, CON-3, CON-5 |
| M5 Scheduler | A separate process that triggers time-based processing every 60 seconds | REQ-FUNC-012, 018, 026; REQ-NFR-04 |
| M6 Persistence definition and data tooling | The authoritative data model, its migration history, the demonstration seed (which is destructive), and the one-off password-migration script | All data-bearing requirements; SRS §3.3.2 |
| M7 Build, verification and operations | Package and dependency management (including the Python requirements), TypeScript and lint configuration, the local database container, CI workflows, and the unit, integration, and end-to-end tests | SRS §4 (verification) |

**Relations.** The only relation is *is-part-of*, shown by indentation in Figure 2. No module has more than one parent.

**Interfaces.**

- Interfaces of M1 and M2: packet 3.1-B. Interfaces of M3 and M4: packet 3.1-C.
- M5 has no provided interface; it is a client of M2.7.
- M6 provides the Prisma schema, from which the typed client of M4.3 is generated, and the commands `pnpm db:migrate`, `pnpm db:check-drift`, `pnpm db:generate`, `pnpm db:seed`, `pnpm db:validate`, and `pnpm db:migrate-passwords`.
- M7 provides the commands `pnpm dev`, `pnpm build`, `pnpm start`, `pnpm lint`, `pnpm test`, `pnpm test:integration`, and `pnpm test:e2e`.

**Behavior.** Not applicable at this level. Runtime behavior is documented in Section 3.4.

**Constraints.**

- The generated client in `app/generated/prisma/` is regenerated, never edited by hand.
- `prisma/seed.ts` deletes all application data before recreating the demonstration records, so it must never be run against data that must be kept.
- Pure modules (M3.3, M3.5, M3.9, and M3.13) must not import the database client or perform I/O.

###### 3.1.5.1.3 Context Diagram

Figure 1 (Section 2.1.1) shows the system in its environment. At the module level, the system depends on the external software listed below.

*Table 18: External software the modules depend on.*

| External software | Version (from `package.json` or configuration) | Used by |
|-------------------|------------------------------------------------|---------|
| Next.js (App Router) | 16.3.5 | M1, M2, M4.1 (cookies, redirects) |
| React and React DOM | 19.2.8 | M1 |
| Prisma ORM and client, with `@prisma/adapter-pg` and `pg` | 7.10, with pg 8.23 | M4.3, M6 |
| PostgreSQL | 16 (Docker image `postgres:16-alpine`) | Through M4.3 |
| Tailwind CSS | 4 | M1 |
| Ollama HTTP API (`/api/chat`) | Local service; models `qwen2:7b`, `qwen2.5vl:3b`, `frozenlab/qwen3-asr:0.6b` | M4.4, M2.6, M4.5 |
| Python with Pillow | Python 3.10 or later; Pillow 9.1 or later (`requirements.txt`) | M4.5 |
| Node.js and pnpm | Node.js 20 or later (CI uses 22); pnpm 12.5.1 | All TypeScript modules, M5, M7 |
| `concurrently`, `dotenv`, `tsx` | 10, 18, 4 | M7 (process launch), M5 (environment), M6 and the tests |

###### 3.1.5.1.4 Variability Mechanisms

None beyond those described in Section 3.1.4.

###### 3.1.5.1.5 Architecture Background

The top-level split mirrors the four layers of Section 3.2 (M1 to M4), plus three modules that are not layers: a separate process (M5), the data definition (M6), and build tooling (M7). This makes the layer of any source file evident from its top-level module, as Section 4.2 shows.

###### 3.1.5.1.6 Related View Packets

- Children: 3.1-B and 3.1-C.
- In other views: the layered view 3.2-A (layer assignment of M1 to M4) and the runtime view 3.4-A (where each module executes).

##### 3.1.5.2 View Packet 3.1-B: Presentation and Application Entry Points

###### 3.1.5.2.1 Primary Presentation

The leaf modules of M1 and M2 are shown in Figure 2. Table 19 lists them with the route each serves and the access rule it enforces.

*Table 19: Leaf modules of M1 and M2.*

| Module | Route or trigger | Access rule enforced | Responsibility | Requirements |
|--------|------------------|----------------------|----------------|--------------|
| M1.1 Overview page | `GET /` | Public. Recent orders: none for guests and campus administrators (aggregate figures only), own orders for students, own dining hall for staff (M3.9) | Marketplace statistics, sales chart, community-impact panel (from M3.6, with the method version), recent orders within the caller's scope | REQ-FUNC-005, 015, 025 |
| M1.2 Authentication pages | `GET /login`, `GET /signup` | Public; signed-in users are redirected to their role's home page (`homePathFor`, M3.9) | Login and signup forms; error messages from `?error=` | REQ-FUNC-001, 002 |
| M1.3 Student marketplace | `GET /orders` (`/student` redirects here) | Public browsing; reserving requires a signed-in user | Available listings with the dining-hall filter (`?hall=`) and allergen exclusions (`?avoid=`); the signed-in user's five most recent orders and pickup codes | REQ-FUNC-005, 008, 009, 013 |
| M1.4 Simulated payment page | `GET /pay/[ref]` | Signed-in student who owns the order (M3.9); any other order gets 404, like an unknown one | Order summary, total with fees, simulated QR code, pay button; result pages for paid, picked-up, expired, and cancelled orders | REQ-FUNC-011, 013 |
| M1.5 Staff dashboard | `GET /merchant` | `SUPERVISOR` with an assigned dining hall | Term metrics, today's surplus-forecast banner when the hall opted in (from M3.15), listing form, image and voice assistants, listings with their orders, pickup confirmation, rescue-routing panel, recent dispatches | REQ-FUNC-006, 007, 014, 015, 020, 021, 024, 026 |
| M1.6 Impact report page | `GET /impact` | `SUPERVISOR` | Seven-day rescued-meal chart; meals, savings, and estimated CO₂e from the impact report of M3.6 (the same report as M1.1), and recovered value, for the staff member's dining hall | REQ-FUNC-016, 025 |
| M1.7 Layout and dashboard shell | Wraps every workspace page | Shows navigation by role and a guest mode | Sidebar navigation (Surplus Forecast for staff, Campus Dashboard for administrators), role label, top bar, notifications bell, chat bubble for signed-in users, logout | REQ-FUNC-003, 017, 019, 028 |
| M1.8 Client components | Run in the browser | n/a (they call M2) | `ChatWidget` (calls M2.4), `Notifications` (calls M2.3), `FoodImageMatcher` (calls M2.5), `VoiceListingAssistant` (calls M2.6 and converts audio to 16 kHz mono WAV in the browser), `ClearFiltersLink`, `FakeQR` (deterministic placeholder QR code), `SurplusChart` (forecast-versus-actual chart of M1.9, drawn at the measured width of its container). `LocalClock` is not used by any page | REQ-FUNC-011, 017, 019, 020, 021 |
| M1.9 Surplus forecast pages | `GET /forecast`; `GET /admin` (filter `?hall=`) | `/forecast`: `SUPERVISOR` with a dining hall, own hall only. `/admin`: `ADMIN`, every hall or the one in the filter (M3.9 `forecastHallScope`); an unknown hall redirects to `/admin`. Other roles are redirected to their home page | `/forecast`: opt-in switch, the hall's forecast dashboard, production-log form, recent logs. `/admin`: the campus dashboard: totals, forecasts with ranges, risk, preparation suggestions, chart, accuracy against the naive baseline, links to listings, rescue capacity, and impact. Both share `SurplusDashboardView`, read through M3.15, and are read-only except the forms of M2.8 | REQ-FUNC-021, 027, 028 |
| M2.1 Marketplace server actions | Form submissions from M1.3, M1.4, M1.5 | Per action (Table 20) | Listing, reservation, payment, pickup, withdrawal, and rescue-routing mutations | REQ-FUNC-006, 007, 010, 011, 013, 014, 024, 026 |
| M2.2 Authentication server actions | Form submissions from M1.2 and M1.7 | Public (`login`, `signUp`); any user (`logout`) | Credential verification, account creation, session start and end | REQ-FUNC-001, 002, 004 |
| M2.3 Notification server actions | Called by M1.8 `Notifications` | Signed-in user; changes only the caller's own notifications (M3.7 with M3.9) | List own notifications; mark one of them as read | REQ-FUNC-017 |
| M2.4 Assistant API | `POST /api/chat` | Signed-in user | Validates the conversation, builds the system prompt, runs the tool loop | REQ-FUNC-019 |
| M2.5 Image-matching API | `POST /api/food-image-match` | `SUPERVISOR` | Validates the upload, stages files in a temporary directory, runs M4.5, checks the result against the catalog | REQ-FUNC-020 |
| M2.6 Voice-listing API | `POST /api/voice-listing-assistant` | `SUPERVISOR` | Validates the WAV recording, transcribes it, extracts listing fields with a constrained schema, validates them | REQ-FUNC-020 |
| M2.7 Scheduler API | `POST /api/scheduler/tick` | Shared secret in the `x-cron-secret` header, compared in constant time | One scheduler tick: settlement, automatic-pricing review, three reminder sweeps (M3.11), missing impact records (M3.6), retention sweep (M3.12), and, last and isolated, surplus forecasts for the opted-in halls (M3.14) | REQ-FUNC-012, 018, 021, 025, 026; SRS §3.4 |
| M2.8 Forecast server actions | Form submissions from M1.9 (`/forecast`) | `SUPERVISOR` with a dining hall; acts on the caller's own hall only | Turn forecasting on or off for the hall (and generate at once when turned on); log or correct one service's production | REQ-FUNC-021, 027 |

###### 3.1.5.2.2 Element Catalog

**Elements.** See Table 19.

**Relations.**

- The M1 pages *use* M2.1, M2.2, and M2.8 by binding server actions to `<form action>`.
- The M1.8 components *call* M2.3 through server-action RPC, and M2.4 to M2.6 through `fetch`.
- M5 *calls* M2.7 over HTTP.
- No M2 module uses an M1 module.

**Interfaces.** The interfaces that other elements and external callers rely on are listed below.

*Table 20: Server-action interface (M2.1, M2.2, M2.3, M2.8).*

| Action | Required caller | Inputs (form fields) | Effect when the preconditions hold | Result, and behavior on rejection |
|--------|-----------------|----------------------|------------------------------------|-----------------------------------|
| `createListing` | `SUPERVISOR` with a dining hall | `foodId`, `originalPriceCents`, `discountRate`, `autoPricingEnabled`, `quantityTotal`, `pickupWindowStart`, `pickupWindowEnd` | Validates the input: integers; price and quantity greater than 0; discount between 0 and 100, and at most 80 when automatic pricing is on; window starts in the future and ends after it starts; the food exists. Then, under a lock on the dining hall's row, checks that the hall has no active listing of the same food and creates an ACTIVE listing (M3.10, I-4) | Revalidates `/merchant`, `/orders`, `/`. Invalid input is silently ignored (no error message) |
| `claimListing` | `STUDENT` | `listingId` | Atomic reservation of one unit (Figure 13) | Redirects to `/pay/[ref]`. If no unit is available, the limit of 2 open orders is reached, or the listing is unavailable, nothing changes and no redirect happens |
| `confirmPayment` | Signed-in owner of the order | `ref` | In one transaction: compare-and-set from PENDING_PAYMENT to RESERVED for the caller's own order within the hold; issues a pickup code; writes the notifications; claims and sends the "open now" reminder if the window is open | Revalidates the pay page. Repeated calls have no effect (idempotent) |
| `confirmPickup` | `SUPERVISOR` of the order's dining hall | `orderId`, `pickupCode` | In one transaction: compare-and-set from RESERVED to PICKED_UP if the code matches and the window is open, and the student's notification. Then records the order's impact (M3.6) | Revalidates. A wrong code or an ineligible order is silently ignored |
| `withdrawListing` | `SUPERVISOR` of the listing's dining hall | `listingId` | ACTIVE or SOLD_OUT changes to WITHDRAWN before the window ends; then settlement cancels the listing's open orders and refunds the paid ones | Revalidates |
| `recommendRescueRoute` | `SUPERVISOR` of the listing's dining hall | `listingId` | Under a lock on the listing: evaluates the route, creates a `RescueDispatch` (PLANNED if approval is required, otherwise DISPATCHED), takes unclaimed units off sale, and records `RESCUE_ROUTE_CREATED`. If no target exists, records `RESCUE_ROUTE_NO_DESTINATION` | Revalidates |
| `approveRescueRoute` | `SUPERVISOR` of the dispatch's dining hall | `dispatchId` | PLANNED changes to DISPATCHED; the approver is recorded | Revalidates |
| `completeRescueRoute` | Same | `dispatchId`, optional `deliveredKg` (at least 0) | DISPATCHED changes to COMPLETED, with the delivered weight | Revalidates |
| `cancelRescueRoute` | Same | `dispatchId` | PLANNED (rejected) or DISPATCHED (cancelled) changes to CANCELLED; units are returned to sale if the window is still open | Revalidates |
| `changePage` | `SUPERVISOR` | `from` | Redirects between `/merchant` and `/orders` | Not referenced by any page at this baseline |
| `login` | Anyone | `email`, `password`, `next` | Verifies the scrypt hash; rejects stored values that are not scrypt hashes; creates a session | Redirects to `next` if it is a safe internal path that the role may open, otherwise to the role's home page: `/orders`, `/merchant`, or `/admin` (M3.9 `postLoginPath`). Failure redirects to `/login?error=invalid` |
| `signUp` | Anyone | `name`, `email`, `password`, `confirmPassword` | Creates a `STUDENT` account with a hashed password and starts a session | Redirects to `/orders`. Errors redirect to `/signup?error=details`, `password`, `match`, or `exists` |
| `logout` | Any user | none | Deletes the session record and clears the cookie | Redirects to `/` |
| `getUserNotifications` | Signed-in user | none | Returns the caller's notifications, newest first | Returns an empty list when not signed in |
| `markNotificationAsRead` | Signed-in owner of the notification | `id` | Sets `isRead` on the caller's own notification only | `{ success: true }`. Not signed in, another user's notification, or an unknown ID: `{ success: false }` and no change |
| `setSurplusForecasting` | `SUPERVISOR` with a dining hall | `enabled` (checkbox) | Sets `surplusForecastEnabled` of the caller's own hall. When it is turned on, generates the hall's forecasts at once (M3.14); a failure there is logged and left to the next tick | Revalidates `/forecast`, `/admin`, `/merchant`; redirects to `/forecast?forecasting=on` or `off`. Without a hall, nothing changes |
| `logDailyProduction` | `SUPERVISOR` with a dining hall | `producedOn`, `service`, `category`, `preparedMeals`, `soldMeals`, optional `leftoverMeals` (blank means prepared minus sold), optional `leftoverKg` | Validates the entry (M3.13 `parseProductionEntry`, rules in Appendix A.2), then upserts the row of the caller's hall for that day, service, and category, recording the caller (M3.14) | Revalidates the forecast views; redirects to `/forecast?logged=<day>`. Invalid input redirects to `/forecast?error=<field>` with a message |

*Table 21: HTTP API interface (M2.4 to M2.7).*

| Endpoint | Authentication | Request | Success response | Error responses | Upstream timeout |
|----------|----------------|---------|------------------|-----------------|------------------|
| `POST /api/chat` | Session cookie (otherwise 401) | JSON `{ messages: [{ role: "user" or "assistant", content }] }`. Only the last 12 messages are kept; each content is 1 to 2000 characters; the last message must come from the user | `200 { reply }` | 400 (invalid body), 401, 503 (Ollama unreachable, returned an error, or exceeded the time budget), 500 | 55 s budget for all rounds; cancelled when the client disconnects |
| `POST /api/food-image-match` | Session and `SUPERVISOR` (401 or 403) | `multipart/form-data` with field `image`: JPEG, PNG, WebP, or GIF; at most 10 MiB; file signature checked | `200 { foodId, foodName }` | 400, 401, 403, 413 (too large), 415 (bad type or signature), 422 (empty catalog or no confident match), 502 (ID outside the catalog), 503 (Python or model unavailable, or time budget exceeded) | Model call 45 s; the classifier process is killed at 55 s |
| `POST /api/voice-listing-assistant` | Session and `SUPERVISOR` | `multipart/form-data` with field `audio`: WAV, mono, 16 kHz, 16-bit, at most 60 s (16 MiB) | `200 { transcript, fields: { foodId, quantityTotal, originalPriceCents, discountRate, pickupWindowStart, pickupWindowEnd }, foodName }`; each field may be `null` | 400, 401, 403, 413, 415, 422 (no speech or empty catalog), 503 (also when the time budget is exceeded) | 55 s, shared by transcription and extraction |
| `POST /api/scheduler/tick` | Header `x-cron-secret` equal to `CRON_SECRET`, compared in constant time (otherwise 401) | none | `200 { success, automaticPricesReviewed, automaticPricesAdjusted, openingRemindersSent, alreadyOpenRemindersSent, closingRemindersSent, impactRecordsAdded, expiredSessionsDeleted, oldNotificationsDeleted, surplusForecastsCreated, surplusAlertsSent, surplusForecastFailed }` | 401; 405 for any other method | Not applicable |

**Behavior.** The behavior of these entry points is documented with sequence diagrams in Section 3.4: reservation and payment (Figure 13), pickup (Figure 14), the scheduler tick (Figure 15), the assistant (Figure 16), image matching (Figure 17), voice input (Figure 18), and rescue routing (Figure 19).

**Constraints.**

- **Authorization at every entry point.** Every server action and route handler must authorize its caller at entry. There is no middleware.
- **Settle before reading.** Pages and actions that read order or listing state call `settleUnavailableOrders()` first (AA-6).
- **Owner scoping.** Queries that read or change one user's orders or notifications use the scopes of M3.9.
- **Form-field contract.** The listing form in M1.5 and the components `FoodImageMatcher` and `VoiceListingAssistant` share an implicit contract: the element IDs `foodId`, `quantityTotal`, `originalPriceCents`, `discountRate`, `pickupWindowStart`, and `pickupWindowEnd`. Renaming a field breaks the assistants without a compile-time error.

###### 3.1.5.2.3 Context Diagram

```mermaid
flowchart LR
    user(["Browser user"])
    sched["M5 Scheduler"]
    subgraph scope["Packet 3.1-B scope"]
        M1["M1 Presentation<br/>pages and client components"]
        M2["M2 Application entry points<br/>server actions and route handlers"]
    end
    M3["M3 Domain logic"]
    M4["M4 Infrastructure"]
    user -->|pages, forms, fetch| M1
    M1 -->|form actions, fetch| M2
    sched -->|HTTP POST with secret| M2
    M2 --> M3
    M2 --> M4
    M1 -.->|documented bridges, Section 3.2| M3
    M1 -.->|documented bridges, Section 3.2| M4
```

*Figure 3: Context of packet 3.1-B.*

###### 3.1.5.2.4 Variability Mechanisms

- `PYTHON_PATH` selects the Python executable for M2.5.
- `OLLAMA_*` variables select the models used by M2.4 to M2.6 (Appendix A.1).

###### 3.1.5.2.5 Architecture Background

Next.js guidance is to verify authentication and authorization inside every server action, because server actions are reachable by direct POST requests regardless of the page that renders the form. The code follows this guidance with `requireRole` and `getCurrentUser`.

Validation failures in server actions are silent (the action returns without a message). This keeps the actions simple but makes them hard to test from the interface and gives staff no feedback. Returning a result object and showing it with `useActionState` would address both problems.

###### 3.1.5.2.6 Related View Packets

- Parent: 3.1-A. Sibling: 3.1-C.
- In other views: the runtime packets 3.4-B to 3.4-E (behavior) and the layered view 3.2-A (bridges B-1 to B-3).

##### 3.1.5.3 View Packet 3.1-C: Domain Logic and Infrastructure

###### 3.1.5.3.1 Primary Presentation

The leaf modules of M3 and M4 are shown in Figure 2. Table 22 gives their responsibilities and properties.

*Table 22: Leaf modules of M3 and M4.*

| Module | Responsibility | I/O performed | Automated tests | Requirements |
|--------|----------------|---------------|-----------------|--------------|
| M3.1 Order lifecycle and settlement | Expires listings whose window has ended; settles orders whose hold has expired or whose listing has expired or been withdrawn; computes refunds; releases stock; notifies students and staff of paid orders in the same transaction as the settlement | Database (Prisma singleton) | Integration: concurrent settlement | REQ-FUNC-007, 010 AC9, 012, 017 |
| M3.2 Automatic pricing policy | Reviews opted-in listings at most every 10 minutes and applies a 5-point markdown when the rules fire, up to 80% (Appendix A.2); stores a plain-language reason | Database (Prisma singleton) | None | REQ-FUNC-026 |
| M3.3 Rescue routing rules | Pure functions: candidate filtering by safety, allergens, capacity, and handoff time; priority ordering; fallback selection; approval rule; helpers that turn a listing into routing input | None (type-only imports) | 15 unit cases, all passing | REQ-FUNC-024 |
| M3.4 Rescue dispatch store | Loads active destinations with capacity reduced by the kilograms committed in the last 24 h; finds the dispatches of a listing through the `listingId` foreign key, with their creation metadata from `ListingEvent`; event-type names | Database (client passed as a parameter) | Integration: foreign-key link | REQ-FUNC-024 |
| M3.5 Impact estimator | Pure calculation of per-order impact metrics, each with a basis (MEASURED, ESTIMATED, UNAVAILABLE) and notes; emission-factor lookup by category and date; aggregation by dining hall with deduplication and coverage | None | 9 unit cases, all passing | REQ-FUNC-025 |
| M3.6 Impact sync and reporting | Turns countable orders into `ImpactRecord` rows (upsert keyed by order and method version; removes rows whose order no longer counts), after each pickup and on every scheduler tick; builds the aggregate report that M1.1 and M1.6 both show | Database (client passed as a parameter) | Integration: sync after a pickup, report scope | REQ-FUNC-016, 025 |
| M3.7 Order notifications | Composes and stores the notifications sent when a reservation is paid, to the student and to the listing's creator, inside the payment's transaction; marks a user's own notification as read | Database (singleton, or the client passed in) | Integration: notification ownership | REQ-FUNC-017 |
| M3.8 Assistant tools | Definitions of the five assistant tools and the tool list offered to each role (the forecast tool for staff and administrators only), and their execution with the caller's identity | Database (reads; runs settlement first) | Integration: forecast tool by role | REQ-FUNC-019, 021, 028 |
| M3.9 Access scopes | Pure functions that return the filters and pages a caller may use: the overview's recent orders by role, the payment page's owner lookup, notification ownership, the dining halls whose forecasts the caller may see, each role's home page, and the post-login redirect | None (type-only imports) | 13 unit cases; integration and HTTP tests | REQ-FUNC-001, 003, 005, 013, 017, 028 |
| M3.10 Listing publication | Creates a listing unless the hall has an active listing of the same food, checking under a lock on the dining hall's row | Database (client passed as a parameter) | Integration: simultaneous and interleaved creation | REQ-FUNC-006 |
| M3.11 Pickup reminders | The three reminder sweeps; claims each reminder flag and writes its notification in one transaction | Database (client passed as a parameter) | Integration: overlapping claims and sweeps, rollback after a crash | REQ-FUNC-018 |
| M3.12 Data retention | Deletes expired sessions and notifications older than 90 days | Database (client passed as a parameter) | Integration: retention sweep | SRS §3.4 |
| M3.13 Surplus forecast method | Pure functions: campus day and day keys (Asia/Shanghai); the baseline forecast (median of the same weekday over the previous four weeks, range, preparation suggestion, kilograms, risk); the seasonal naive comparison, walk-forward backtest, and accuracy summary; validation of a production-log entry; labels and constants | None (type-only imports, and one constant of M3.3) | 15 unit cases, all passing | REQ-FUNC-021, 027 |
| M3.14 Surplus forecast engine | Loads production series; creates the model-version row on first use; generates today's and tomorrow's forecasts for the opted-in halls, each hall and day in one transaction with its high-risk alert to the hall's staff (at most one per staff member and day); upserts a production-log entry | Database (client passed as a parameter) | Integration: opt-out, overlapping generation, partial overlap, one alert per day, stored inputs, production-log upsert | REQ-FUNC-021, 027 |
| M3.15 Surplus dashboard read model | Builds the dashboard of a set of halls (totals, forecasts, chart series, backtest accuracy, events, today's listings, rescue capacity, avoided weight and CO₂e of the preparation suggestion, demo-data notice); the forecasts of one day for the assistant; the staff banner of M1.5; recent production logs | Database reads (client passed as a parameter) | Integration: hall scope | REQ-FUNC-021, 027, 028 |
| M4.1 Session and access control | Creates, resolves, and deletes database-backed sessions; route guards | Database, cookies | None | REQ-FUNC-001, 003, 004 |
| M4.2 Password hashing | scrypt hashing and timing-safe verification | CPU only | None | CON-3 |
| M4.3 Data access | Single Prisma client per process, using the PostgreSQL driver adapter; generated, typed model API | Database | n/a | All |
| M4.4 Ollama chat client | Non-streaming calls to the chat API; tool-calling loop of at most 5 rounds; 55 s time budget per request, with the deadline helpers that M2.5 and M2.6 also use; maps errors to "unavailable" messages | HTTP to Ollama | None | REQ-FUNC-019; REQ-NFR-02 |
| M4.5 Meal image classifier | Command-line script: validates the catalog and image, resizes the image to at most 1024 × 1024 JPEG, asks the vision model for a catalog ID under a JSON schema (waiting at most `--timeout` seconds), and checks the ID against the catalog | Files, HTTP to Ollama | None | REQ-FUNC-020; REQ-NFR-03 |

###### 3.1.5.3.2 Element Catalog

**Elements.** See Table 22.

**Relations.**

- M3.6 uses M3.5; M3.8 uses M3.1, M3.9, M3.13, and M3.15; M3.7 uses M3.9; M3.4 uses the types of M3.3.
- M3.13 uses one constant of M3.3 (`DEFAULT_UNIT_WEIGHT_KG`); M3.14 uses M3.13; M3.15 uses M3.13, M3.14 (`loadProductionSeries`), M3.4 (`loadRescueDestinations`), M3.5 (`ImpactEstimator`), and the constant of M3.3.
- Every database-bound module uses M4.3.
- M4.1 uses M4.3.
- The uses relation among library modules has no cycles.

**Interfaces.** The table below lists the exported interface of each library module.

*Table 23: Exported interfaces of the library modules.*

| Module | Exported element | Contract |
|--------|------------------|----------|
| M3.1 | `settleUnavailableOrders(now = new Date()): Promise<void>` | Idempotent and safe to run concurrently. (1) Listings that are ACTIVE or SOLD_OUT and whose window has ended become EXPIRED. (2) A PENDING_PAYMENT order older than 10 minutes becomes EXPIRED, and its unit returns to stock (a SOLD_OUT listing becomes ACTIVE). (3) An open order on an expired listing becomes EXPIRED, and on a withdrawn listing becomes CANCELLED. A paid order also gets `refundAmountCents` (meal price plus both fees) and `refundedAt`. (4) For paid orders only, the student and the hall's staff are notified in the same transaction as the transition |
| M3.2 | `adjustAutomaticListingPrices(now = new Date()): Promise<{ reviewed, adjusted }>`; `AUTO_PRICING_MAX_DISCOUNT_RATE = 80` | Reviews ACTIVE, opted-in listings that have stock, whose window has not ended, and whose last review is at least 10 minutes old. Writes with compare-and-set on `discountRate`, `priceCents`, and `lastAutoPriceReviewAt`. Never raises a price |
| M3.3 | `evaluateRescueRoute(input): RescueRouteRecommendation` | Pure and deterministic. Returns `RECOMMENDED` (the highest-priority eligible destination, plus the other candidates and the fallback) or `NO_FEASIBLE_DESTINATION` (fallback only), together with `requiresApproval`, `estimatedKg`, `minutesUntilDeadline`, `reason`, and `explanation` |
| M3.3 | `buildRescueRouteInput(listing, destinations, now)`, `rescuableUnits(listing, now)`, `isRescueCandidate(listing, now)`, `isListingOpen(listing, now)`; constants `DEFAULT_UNIT_WEIGHT_KG`, `SAFE_HOLDING_MINUTES`, `RESCUE_LOOKBACK_HOURS`, `APPROVAL_KG_THRESHOLD` | Turn a listing (with food and orders) into routing input. Open listings route only unclaimed units; closed listings route every unit not picked up, for up to 6 hours after the window ends. Handoff deadline = window end + 120 minutes. Allergen-flagged food is not safe for external donation |
| M3.4 | `loadRescueDestinations(db, now)`, `getDispatchesForListings(db, listingIds)`, `hasOpenRescueDispatch(db, listingId)`, `getDispatchLink(db, dispatchId)`; `RESCUE_EVENT`; type `RescueCreatedMetadata` | `db` is either the client or a transaction client, so the functions can run inside the caller's transaction. Remaining capacity = configured capacity − kilograms of PLANNED and DISPATCHED dispatches in the last 24 h. A dispatch's listing is its `listingId` foreign key; the units it took off sale come from its `RESCUE_ROUTE_CREATED` event. Seeded dispatches have no listing |
| M3.5 | `class ImpactEstimator(factors, { allowFallback?, fallbackCategory? })` with `estimateOrder(input)`, `estimateOrders(inputs)` (returns `{ impacts, duplicates }`), and `lookupFactor(category, at)`; `aggregateImpacts(items, groupBy)`; `isCountableOrder(order)`; `METHOD_VERSION = "impact-v1.0"` | Only PICKED_UP, non-refunded orders count. Meals are MEASURED; weight and environmental metrics are ESTIMATED or UNAVAILABLE, never silently 0. Savings = (original − paid) × quantity, never negative, excluding fees. Each order is counted at most once |
| M3.6 | `syncImpactRecords(prisma, { from?, to?, allowFallback?, orderIds?, onlyMissing? })` (returns `{ upserted, removed }`); `getImpactReport(prisma, { from?, to?, diningHallId? })` (returns `{ methodVersion, aggregates }`) | Idempotent upsert in chunks of 50; deletes records whose order stopped counting. `orderIds` limits the sync to the given orders (after a pickup); `onlyMissing` to orders that have no record yet (scheduler tick). The report always contains an `ALL` group; `diningHallId: ""` matches no hall |
| M3.7 | `sendOrderPlacedNotifications(orderId, db?)`; `markNotificationAsReadFor(db, userId, notificationId): Promise<boolean>` | Creates the student confirmation notification, and a staff notification containing the pickup code if the listing has a creator; pass the payment's transaction client so they commit with it. `markNotificationAsReadFor` changes only the user's own notification and returns false otherwise |
| M3.8 | `chatTools: ToolDefinition[]` (`get_current_time`, `list_dining_halls`, `get_available_listings { dining_hall?, exclude_allergens? }`, `get_my_orders`); `chatToolsFor(role): ToolDefinition[]` (adds `get_surplus_forecast { day?: "today" or "tomorrow", dining_hall? }` for staff and administrators); `executeChatTool(name, args, user): Promise<string>` | Results are compact JSON strings (at most 12 listings and 8 orders). Unknown allergen names return an error rather than being ignored. Pickup codes are returned only for the caller's RESERVED orders. The forecast tool returns only the halls of `forecastHallScope`, states that forecasts are suggestions, refuses students, and reports an unknown hall name |
| M3.9 | `recentOrdersScope(caller)`, `ownOrderByPaymentRef(userId, ref)`, `ownNotification(userId, id)`, `forecastHallScope(caller, requestedHallId?)`, `homePathFor(role)`, `postLoginPath(role, requested)`; `HOME_PATH`, `ROLE_ONLY_PATHS`; type `Caller` | Pure. The scopes return Prisma filters; guests, staff members without a dining hall, and campus administrators get `null` from `recentOrdersScope`, which means no orders. `forecastHallScope` returns `"ALL"` or the one requested hall for administrators, the own hall for staff (whatever was requested), and `null` for students and guests. `postLoginPath` keeps a requested local page only if the role may open it and it contains no control characters |
| M3.10 | `createListingUnlessDuplicate(db, input, now?)` | Returns the new ACTIVE listing, or `null` if the hall has an ACTIVE listing of the same food whose window has not ended. Runs its own transaction, starting with `SELECT … FOR UPDATE` on the dining hall's row |
| M3.11 | `sendDueReminders(db, now?)` (returns `{ opening, alreadyOpen, closing }`); `claimReminder(tx, order, flag, message): Promise<boolean>`; `reminderMessages`; `OPENING_REMINDER_LEAD_MINUTES = 10`, `CLOSING_REMINDER_LEAD_MINUTES = 30` | `claimReminder` runs inside the caller's transaction: it sets the flag with a conditional update and writes the notification only if that update changed one row. The counts are reminders actually sent |
| M3.12 | `purgeExpiredPersonalData(db, now?)` (returns `{ expiredSessionsDeleted, oldNotificationsDeleted }`); `NOTIFICATION_RETENTION_DAYS = 90` | Idempotent deletes |
| M3.13 | `forecastSurplus(points, targetDay): SurplusForecastResult or null`; `seasonalNaive(points, targetDay)`; `backtestSeries(points, days)`; `summarizeAccuracy(points)`; `surplusRisk(predicted, prepared)`; `parseProductionEntry(input, today)`; `campusDay(instant)`, `campusDayStart(day)`, `dayKey(day)`, `parseDayKey(value)`, `addDays`, `formatDay`; `median(values)`; constants of Appendix A.2 and the model identity (`SURPLUS_MODEL_NAME = "surplus-baseline-v2"`, label `v2.0`) | Pure and deterministic. A forecast uses only records strictly before the target day, needs at least 2 of the previous 4 same-weekday records, and returns the median (rounded), the range (minimum and maximum), the preparation suggestion (the minimum), kilograms, risk, and the history used. A day is a campus calendar date stored as 00:00 UTC. `parseProductionEntry` returns the entry or the name of the first invalid field |
| M3.14 | `generateSurplusForecasts(db, { now?, diningHallIds? })` (returns `{ created, alerts }`); `recordDailyProduction(db, hallId, recordedById, entry)`; `loadProductionSeries(db, hallIds, from, to)`; `ensureSurplusModelVersion(db)`; `forecastInputs(result)`; `eventForDay(events, hallId, day)` | Generation is idempotent: it skips forecasts already written, and inserts each hall's forecasts for one day with `skipDuplicates`, so a row a concurrent run wrote first is skipped and the others are still written. In the same transaction, a run that inserted at least one forecast sends the alert for tomorrow's HIGH-risk series to each staff member of the hall who does not already have that day's alert. Forecast rows are never updated. Halls that have not opted in are ignored |
| M3.15 | `loadSurplusDashboard(db, { hallIds: "ALL" or ids, now? }): SurplusDashboard`; `loadForecastDay(db, hallIds, day)`; `loadTodaySurplusSummary(db, hallId, now?)`; `loadRecentProductionLogs(db, hallId, today, days)` | Read-only. The caller passes the halls in scope (from M3.9); halls that have not opted in are listed as off and left out of the totals. No result contains individual orders or users |
| M4.1 | `createSession(userId)`, `getCurrentUser(): User or null`, `requireRole(role: Role): User` (`STUDENT`, `SUPERVISOR`, or `ADMIN`), `signOutCurrentUser()` | `requireRole` redirects unauthenticated callers to `/login` and callers with the wrong role to their own home page (M3.9 `homePathFor`), so it returns only an authorized user. Expired sessions are deleted when they are encountered |
| M4.2 | `hashPassword(pw)` (returns `"scrypt$salt$key"`); `verifyPassword(pw, stored): boolean` | Values that are not scrypt hashes are rejected |
| M4.3 | Default export `prisma` (a `PrismaClient`) | One instance per process. In development it is cached on `globalThis` to survive hot reloads. Connects with `DATABASE_URL` |
| M4.4 | `runChatWithTools(messages, tools, executeTool, { signal?, budgetMs? }): Promise<string>`; `AI_REQUEST_BUDGET_MS = 55000`; `OllamaUnavailableError`; `deadlineSignal(deadline, outer?)`; `isAbortError(error)`; types `ChatMessage`, `ToolCall`, `ToolDefinition` | At most 5 tool rounds, which share one time budget. Tool errors are returned to the model as text. Raises `OllamaUnavailableError` when Ollama is unreachable, returns an error, or exceeds the budget; the caller maps it to HTTP 503. `signal` (the client's request) cancels the model call |
| M4.5 | `python3 classify_meal.py IMAGE --catalog CATALOG.json [--max-bytes N] [--id-only] [--timeout SECONDS]` | With `--id-only`, prints the matching catalog ID, or nothing when uncertain, and exits with 0. Waits at most SECONDS (default 45) for the model. Exits with 1 on failure or timeout and 2 on invalid arguments |

**Behavior.** See Section 3.4 for runtime behavior and Appendix A.2 for rule parameters.

**Constraints.**

- M3.3, M3.5, M3.9, and M3.13 must remain pure, so that their rules can be unit-tested and reused by previews and pages.
- Every write in M3.1, M3.2, M3.4, M3.10, and M3.11 must be a conditional update or run under a row lock (Section 3.4.5.2). Every write in M3.14 must be protected by a unique key (Table 36).
- M3.14 is the only writer of `SurplusForecast`; M3.15 performs no writes.
- M3.8 tools must expose only data the caller may see. Their only write is the idempotent settlement call, which is system maintenance rather than a change requested by the user.

###### 3.1.5.3.3 Context Diagram

M3 and M4 are used by M1 (through bridges) and M2. M4 is the only part of the system that talks to PostgreSQL, Ollama, and the Python runtime, except for the inline Ollama call in M2.6 (D-14). See Figure 4.

###### 3.1.5.3.4 Variability Mechanisms

- Emission factors are versioned by `validFrom`; the factor valid at pickup time is used.
- `allowFallback` is off by default.
- Rescue destinations are data-driven.
- All thresholds are named constants (Appendix A.2).

###### 3.1.5.3.5 Architecture Background

The database-bound modules handle the client in two ways. M3.4, M3.6, M3.10 to M3.12, M3.14, and M3.15 receive it as a parameter (dependency injection), so they can join the caller's transaction and be tested against a test database; M3.7 accepts it optionally. M3.1, M3.2, and M3.8 import the shared singleton instead. Adopting the parameter style everywhere would let settlement and pricing run inside a caller's transaction and be tested without a live database.

###### 3.1.5.3.6 Related View Packets

- Parent: 3.1-A. Sibling: 3.1-B.
- In other views: the layered view 3.2-A (layers L3 and L4) and the data model packets 3.3-A to 3.3-C (entities written by these modules).

### 3.2 Layered View

#### 3.2.1 View Description

This view conforms to the Layered viewpoint (Section 1.5.2). It assigns every module of M1 to M4 (Section 3.1) to one of four layers, states the allowed-to-use rules, and lists every place where the code uses a layer that the rules do not allow, together with its justification.

#### 3.2.2 View Packet Overview

The view consists of a single packet, 3.2-A, covering the whole system. The system is small enough for one layer diagram to stay readable.

#### 3.2.3 Architecture Background

SRS §3.5 requires "a layered architecture with clear separation between user interface, service logic, and persistence". The App Router shapes the top two layers: pages and components, then server actions and route handlers. The functional-core approach (AA-4) shapes the domain layer.

The layering is deliberately *relaxed*: each layer below the presentation layer may use any layer beneath it. Presentation code is expected to reach the rest of the system only through the application layer. Where it does not, the use is a documented bridge.

#### 3.2.4 Variability Mechanisms

None.

#### 3.2.5 View Packets

##### 3.2.5.1 View Packet 3.2-A: Layers of SecondHelping

###### 3.2.5.1.1 Primary Presentation

```mermaid
flowchart TB
    subgraph L1["L1 Presentation - M1"]
        direction LR
        pages["Pages, React Server Components<br/>M1.1 to M1.7, M1.9"]
        comps["Client components<br/>M1.8"]
    end
    subgraph L2["L2 Application entry points - M2"]
        direction LR
        sa["Server actions<br/>M2.1, M2.2, M2.3, M2.8"]
        rh["Route handlers<br/>M2.4 to M2.7"]
    end
    subgraph L3["L3 Domain logic - M3"]
        direction LR
        svc["Domain services<br/>M3.1, M3.2, M3.4, M3.6 to M3.8, M3.10 to M3.12, M3.14, M3.15"]
        pure["Pure rule modules<br/>M3.3, M3.5, M3.9, M3.13"]
    end
    subgraph L4["L4 Infrastructure - M4"]
        direction LR
        acc["Sessions and passwords<br/>M4.1, M4.2"]
        dal["Data access<br/>M4.3"]
        ai["AI adapters<br/>M4.4, M4.5"]
    end
    sched["M5 Scheduler<br/>separate process"]
    pg[("PostgreSQL")]
    ol(["Ollama"])

    pages --> sa
    comps --> sa
    comps --> rh
    sched --> rh
    sa --> svc
    sa --> pure
    rh --> svc
    svc --> pure
    sa --> acc
    rh --> acc
    sa --> dal
    rh --> dal
    svc --> dal
    acc --> dal
    rh --> ai
    dal --> pg
    ai --> ol
    pages -.->|B-1 read queries| dal
    pages -.->|B-2 lazy settlement, previews, scopes, reports| svc
    pages -.->|B-3 route guards| acc
    rh -.->|D-14 voice route calls Ollama directly| ol
```

*Figure 4: Layer diagram. Solid arrows are allowed uses; dashed arrows are documented bridges or deviations.*

###### 3.2.5.1.2 Element Catalog

**Elements.**

*Table 24: Layers.*

| Layer | Modules | Responsibility | Allowed to use |
|-------|---------|----------------|----------------|
| L1 Presentation | M1.1 to M1.9 | Render data and collect user input | L1 and L2 only; any other use must be a documented bridge |
| L2 Application entry points | M2.1 to M2.8 | Authenticate and authorize; validate input; orchestrate domain logic; revalidate pages | L3, L4 |
| L3 Domain logic | M3.1 to M3.15 | Business rules and the services that apply them | L3 (no cycles), L4 |
| L4 Infrastructure | M4.1 to M4.5 | Sessions, passwords, database client, AI adapters | L4 without cycles, and external libraries and services only. For example, the session adapter (M4.1) uses the database client (M4.3), shown as `acc --> dal` in Figure 4 and as the M4.1 row of Table 25 |
| Outside the layers | M5 (scheduler process); M6 and M7 (build-time) | M5 triggers L2 over HTTP; M6 defines the data model consumed by L4; M7 builds and checks | M5 may use L2 only, through its HTTP interface |

**Relations.** The table below lists, for each module, the modules it actually uses, based on the import statements and HTTP calls of this revision.

*Table 25: Observed uses, by module.*

| Using module | Uses (allowed) | Uses (bridge or deviation) |
|--------------|----------------|----------------------------|
| M1.1 Overview | M1.7 | M4.3 (B-1), M4.1 (B-3), M3.1, M3.6, and M3.9 (B-2) |
| M1.2 Authentication pages | M2.2 | M4.1 (B-3), M3.9 (B-2, home page of each role) |
| M1.3 Student marketplace | M2.1, M1.7, M1.8 | M4.3 (B-1), M4.1 (B-3), M3.1 (B-2) |
| M1.4 Payment page | M2.1, M1.7, M1.8 | M4.3 (B-1), M4.1 (B-3), M3.1 and M3.9 (B-2) |
| M1.5 Staff dashboard | M2.1, M1.7, M1.8 | M4.3 (B-1), M4.1 (B-3), M3.1, M3.2 (constant only), M3.3, M3.4, M3.13 (labels), M3.15 (forecast banner) (B-2) |
| M1.6 Impact report | M1.7 | M4.3 (B-1), M4.1 (B-3), M3.1 and M3.6 (B-2) |
| M1.7 Dashboard shell | M2.2 (`logout`), M1.8 | M4.3 (B-1, dining-hall name) |
| M1.8 Client components | M2.3 (RPC), M2.4, M2.5, M2.6 (HTTP); `SurplusChart` uses nothing but React | None |
| M1.9 Surplus forecast pages | M2.8, M1.7, M1.8 (`SurplusChart`) | M4.3 (B-1, the hall and its opt-in flag), M4.1 (B-3), M3.9, M3.13, and M3.15 (B-2) |
| M2.1 Marketplace actions | M3.1, M3.3, M3.4, M3.6, M3.7, M3.9, M3.10, M3.11, M4.1, M4.3 | None |
| M2.2 Authentication actions | M4.1, M4.2, M4.3 | None |
| M2.3 Notification actions | M3.7, M4.1, M4.3 | None |
| M2.4 Assistant API | M3.8 (including `chatToolsFor`), M4.1, M4.3, M4.4 | None |
| M2.5 Image-matching API | M4.1, M4.3, M4.4 (time budget), M4.5 (child process) | None |
| M2.6 Voice-listing API | M4.1, M4.3, M4.4 (time budget and deadline helpers) | Sends its requests to Ollama itself, outside L4 (D-14) |
| M2.7 Scheduler API | M3.1, M3.2, M3.6, M3.11, M3.12, M3.14, M4.3 | None |
| M2.8 Forecast actions | M3.13, M3.14, M4.1, M4.3 | None |
| M3.1, M3.2 | M4.3 | None |
| M3.7 | M3.9, M4.3 | None |
| M3.9 | Generated types only | None |
| M3.10, M3.11, M3.12 | M4.3 (types; client passed in) | None |
| M3.3 | Generated types only | None |
| M3.4 | M3.3 (types), M4.3 (types; client passed in) | None |
| M3.5 | Nothing | None |
| M3.6 | M3.5, M4.3 (types; client passed in) | None |
| M3.8 | M3.1, M3.9, M3.13, M3.15, M4.3, M4.4 (types only) | None |
| M3.13 | M3.3 (one constant), generated types | None |
| M3.14 | M3.13, M4.3 (types; client passed in) | None |
| M3.15 | M3.3 (one constant), M3.4, M3.5, M3.13, M3.14, M4.3 (types; client passed in) | None |
| M4.1 | M4.3; Next.js `cookies` and `redirect` | None |
| M4.2, M4.3, M4.4, M4.5 | External libraries and services | None |
| M5 Scheduler | M2.7 (HTTP) | None |

*Table 26: Documented layer bridges.*

| Bridge | From and to | Where | Justification |
|--------|-------------|-------|---------------|
| B-1 | L1 to L4 (data access) | Read queries in every page and in the dashboard shell | React Server Components are designed to fetch their own data. A pass-through query layer would add code without adding rules, and reads have no side effects (except B-2). Authorization precedes every read: the page calls `requireRole()` or `getCurrentUser()` (B-3) before it queries, and the query is scoped to the caller or to the caller's dining hall, so a server-side read never widens what the caller may see |
| B-2 | L1 to L3 (domain services and pure rules) | Pages call `settleUnavailableOrders()` (lazy settlement, AA-6) and `getImpactReport()` (M1.1 and M1.6). The overview and the payment page use the access scopes of M3.9, and the authentication pages its home page of each role. The staff dashboard calls the same pure routing functions as the action, so the preview equals the result, and reads the pricing cap constant. The forecast pages (M1.9) and the staff dashboard's banner read the surplus dashboards through M3.15, whose hall scope the page takes from M3.9; M3.15 is read-only | Correctness (no stale states) and a single source of truth for rules. **Consequence:** page renders perform writes. The only write is lazy settlement, which is idempotent and changes nothing when nothing is due, so a repeated render applies no second transition; removing it would require settlement to run only from the scheduler, which is deferred until scheduler timing is measured (REQ-NFR-04) |
| B-3 | L1 to L4 (sessions) | Pages call `requireRole()` or `getCurrentUser()` before rendering | Defense in depth: pages enforce the same rule as the actions they host |

**Interfaces.**

- The L2 interface is given in Tables 20 and 21.
- The interfaces of L3 and L4 are given in Table 23.

**Behavior.** Not applicable. Layers are a static structure.

**Constraints.**

- **LC-1.** No upward use: no module in L2 to L4 imports from L1, and no module in L3 or L4 imports from L2. The generated Prisma client is physically located under `app/` but logically belongs to L4 (M4.3), so `lib/` may import it.
- **LC-2.** The pure modules M3.3, M3.5, M3.9, and M3.13 import nothing but type definitions and constants of other pure modules (M3.13 takes the default meal weight from M3.3).
- **LC-3.** State changes requested by users enter only through L2. The only other writes are the idempotent settlement calls of bridge B-2.
- **LC-4.** Client components (M1.8) reach the server only through L2, by server-action RPC or `fetch`. They never import L3 or L4, because that would ship server code to the browser.
- **LC-5.** All access to Ollama goes through an L4 adapter. Module M2.6 still violates this rule: it takes its time budget from M4.4 but sends its two requests itself (D-14, open).

These rules can be checked mechanically. An ESLint `no-restricted-imports` rule (for example, forbidding `@/lib/prisma` in `lib/rescue-routing.ts`, `lib/estimator.ts`, and `lib/surplus-forecast.ts`, and `@/app/*` in `lib/`) would enforce LC-1 and LC-2 in CI.

###### 3.2.5.1.3 Context Diagram

The environment of the layers (the browser, the scheduler process, PostgreSQL, and Ollama) is shown in Figure 4 and, at runtime, in Figure 12.

###### 3.2.5.1.4 Variability Mechanisms

None.

###### 3.2.5.1.5 Architecture Background

The main risk of relaxed layering is that business logic creeps into pages. It has started to happen in reporting: the term metrics are computed in M1.5, the seven-day chart in M1.6, and the sales statistics in M1.1. Until version 1.3, M1.6 also computed CO₂ with its own heuristic, so two pages reported different figures (D-6); both now read the impact report of M3.6. Moving the remaining calculations into an L3 reporting module, next to M3.6, would give one definition per metric and make the metrics testable. The surplus dashboards follow this pattern from the start: M1.9 only renders, and every figure it shows is computed by M3.15 from the pure functions of M3.13.

###### 3.2.5.1.6 Related View Packets

- In the decomposition view: 3.1-A, 3.1-B, and 3.1-C (the modules in each layer).
- In the runtime view: 3.4-A (where each layer executes).
- The layer-to-component mapping is in Section 4.2.

### 3.3 Data Model View

#### 3.3.1 View Description

This view conforms to the Data Model viewpoint (Section 1.5.3). It describes the 22 persistent entities and 11 enumerations defined in `prisma/schema.prisma`, which is the authoritative definition: their attributes, associations, integrity rules, lifecycles, and runtime status. Every entity is stored as a PostgreSQL table with a string identifier generated as a cuid.

#### 3.3.2 View Packet Overview

This view has been divided into the following view packets for convenience of presentation:

*Table 27: View packets of the Data Model view.*

| Packet | Entities | Runtime status |
|--------|----------|----------------|
| 3.3-A Core marketplace | `DiningHall`, `User`, `AuthSession`, `Food`, `Listing`, `Order`, `Notification` (7) | In use |
| 3.3-B Rescue routing and audit | `RescueDestination`, `RescueDispatch`, `ListingEvent` (3) | In use |
| 3.3-C Impact measurement | `EmissionFactor`, `ImpactRecord` (2) | In use |
| 3.3-D Surplus forecasting and forward-provisioned entities | `DailyProduction`, `SurplusForecast`, `ModelVersion`, `WeatherObservation`, `CampaignEvent` (5 live); `ListingDraft`, `MediaAsset`, `PricingPolicy`, `PriceChange`, `SimulationScenario` (5 reserved) | Live entities in use since version 1.5 (weather and events read only); reserved entities seeded only, with no runtime reader or writer |

The set is complete: 7 + 3 + 2 + 10 = 22 entities, the whole schema. It is non-duplicative: each entity's attributes are detailed in exactly one packet, and the other packets show it only as context.

#### 3.3.3 Architecture Background

- **Relational model.** The data is relational because the domain is transactional: inventory, orders, payments, and refunds require foreign keys, unique constraints, and transactions.
- **Food catalog.** Food descriptions and allergens were moved from `Listing` into a shared `Food` catalog (migration `add_food_model`, 2026-10-17), so that allergen data is the same in every dining hall (REQ-FUNC-008 AC4). This catalog is also what the image and voice assistants match against.
- **Deliberate denormalization.** `Order` copies the price and pickup-window fields of its listing (AA-12).
- **PostgreSQL enumerations and arrays.** Statuses and categories are PostgreSQL enums. `Food.allergens` is an enum array; an empty array means the catalog records no supported allergens for that food. Queries use `hasSome` to exclude foods containing a selected allergen.
- **JSON columns.** JSON is used only where the structure varies by record: the metadata of `ListingEvent`, the inputs and outputs of `SimulationScenario`, the per-metric notes of `ImpactRecord`, and the inputs of `SurplusForecast` (the history and parameters a forecast used, which differ by method).
- **Role names.** The staff role is stored as `SUPERVISOR` for historical reasons; the documentation calls it *Staff Member* (SRS §1.3). The campus administrator is stored as `ADMIN` (version 1.5).
- **Day keys.** `DailyProduction.producedOn` and `SurplusForecast.forecastDate` hold a campus calendar date (Asia/Shanghai) stored as 00:00 UTC, so that a day means the same thing whatever the server's time zone (M3.13).

#### 3.3.4 Variability Mechanisms

Some behavior is configured through data rather than code:

- `RescueDestination` records (type, daily capacity, active flag) configure rescue routing.
- `EmissionFactor` records (one per category, versioned by `validFrom`) configure the impact estimate.
- `Food.category` and `Food.unitWeightKg` decide whether weight and environmental metrics can be estimated for a food.
- `DiningHall.surplusForecastEnabled` turns surplus forecasting on or off for one hall (off by default).

Separately, `ImpactRecord.methodVersion` lets a new calculation method be introduced without overwriting the records produced by an earlier one, because each record is unique for its pair of order and method version. `SurplusForecast.modelVersionId` does the same for forecasts: a new forecasting model writes its own rows next to those of the baseline, so the two can be compared.

**Reference data and their stewards.** The reference data above decide which routes are safe and which figures are reported, so each data set has a steward: the business owner who is accountable for its accuracy and approves every change. There is no administration interface in this phase (SRS §4.3); the campus dashboard of version 1.5 is read-only. A steward sends each change to the development team, which applies it through the seed and records it in the Git history.

- **Dining halls (`DiningHall`):** campus operations (dining services).
- **Food catalog (`Food`: name, description, category, portion weight):** the dining-hall operators. Category and portion weight decide whether impact can be estimated (Section 3.3.5.3).
- **Allergen data (`Food.allergens`):** the dining-hall operators, who own the food-safety and allergen rules (SRS §3.4). The routing rule that keeps allergen-flagged food away from pantries and shelters depends on this data.
- **Rescue destinations (`RescueDestination`: type, daily capacity, active flag):** campus operations, in agreement with each rescue partner. A partner reports changes in its capacity or receiving hours to campus operations, which updates the record (Section 3.4.5.5).
- **Emission factors (`EmissionFactor`):** campus operations, sustainability role. Every factor must cite a documented source (for example WRAP, FAO, or EPA) before any figure is reported outside the project; the seeded factors are illustrative (Section 3.3.5.3).

The forecasting data of packet 3.3-D (version 1.5) are operational records rather than reference data, but each also has an owner and a source. Only the production log and the opt-in flag are entered in the application at this baseline; the seeded production history, weather, and events are synthetic.

- **Production log (`DailyProduction`):** each hall's staff. After every service they enter the prepared meals (from the kitchen's production sheet), the meals sold at regular price (from the till's end-of-service report), and the leftover count and, optionally, weight, on `/forecast` (M2.8). Corrections overwrite the row and record who made them.
- **Forecasting opt-in (`DiningHall.surplusForecastEnabled`):** each hall's staff, on `/forecast`. A campus administrator cannot change it.
- **Campus events (`CampaignEvent`):** campus operations, from the academic and events calendar. Seeded at this baseline; an administrator form or a calendar (iCal) import is planned.
- **Weather (`WeatherObservation`):** a weather service that the scheduler would query; seeded at this baseline.
- **Model versions (`ModelVersion`):** the development team, through M3.14, which creates the row of the method it implements.

#### 3.3.5 View Packets

##### 3.3.5.1 View Packet 3.3-A: Core Marketplace

###### 3.3.5.1.1 Primary Presentation

```mermaid
erDiagram
    DiningHall |o--o{ User : "employs as staff"
    DiningHall ||--o{ Listing : publishes
    Food ||--o{ Listing : "is offered as"
    User |o--o{ Listing : creates
    Listing ||--o{ Order : "is reserved through"
    User ||--o{ Order : places
    User ||--o{ AuthSession : "signs in with"
    User ||--o{ Notification : receives

    DiningHall {
        string id PK
        string name UK
        string address
        float latitude
        float longitude
        boolean surplusForecastEnabled "forecasting opt-in, default false"
    }
    User {
        string id PK
        string email UK
        string password "scrypt hash"
        string name
        Role role "STUDENT, SUPERVISOR, or ADMIN"
        string diningHallId FK "staff scope"
    }
    AuthSession {
        string id PK
        string tokenHash UK "SHA-256 of cookie token"
        string userId FK
        datetime expiresAt
    }
    Food {
        string id PK
        string name
        string description
        Allergen_list allergens
        FoodCategory category
        float unitWeightKg
    }
    Listing {
        string id PK
        string foodId FK
        string diningHallId FK
        string createdById FK
        int originalPriceCents
        int priceCents
        int discountRate "0 to 100"
        boolean autoPricingEnabled
        datetime lastAutoPriceReviewAt
        string lastAutoPriceReason
        int quantityTotal
        int quantityRemaining
        datetime pickupWindowStart
        datetime pickupWindowEnd
        ListingStatus status
    }
    Order {
        string id PK
        string listingId FK
        string studentId FK
        int quantity "always 1"
        int originalPriceCents "snapshot"
        int discountRate "snapshot"
        int finalPriceCents "snapshot"
        int platformFeeCents
        int serviceFeeCents
        string pickupCode UK
        string paymentRef UK
        OrderStatus status
        datetime paidAt
        datetime refundedAt
        int refundAmountCents
        datetime pickupWindowStart "snapshot"
        datetime pickupWindowEnd "snapshot"
        datetime pickedUpAt
        boolean reminderOpenSent
        boolean reminderCloseSent
    }
    Notification {
        string id PK
        string userId FK
        string message
        boolean isRead
        datetime createdAt
    }
```

*Figure 5: Core marketplace data model (timestamps `createdAt` and `updatedAt` omitted except where they carry meaning).*

###### 3.3.5.1.2 Element Catalog

**Elements.**

*Table 28: Core marketplace entities.*

| Entity | Purpose | Written by | Read by |
|--------|---------|------------|---------|
| `DiningHall` | A campus food-service location; the scope of its staff members, listings, and reports; its surplus-forecasting opt-in flag | M6 seed, on behalf of campus operations (there is no administration interface; Section 3.3.4); M2.8 writes only the opt-in flag of the caller's own hall | M1, M2.1, M2.4, M2.8, M3.1, M3.8, M3.10 (row lock), M3.14, M3.15 |
| `User` | An account with a role (`STUDENT`, `SUPERVISOR`, or `ADMIN`) and, for staff, an assigned dining hall | M2.2 (signup), M6 (seed, password migration) | M4.1, M1, M2, M3.1 |
| `AuthSession` | A server-side login session: the hash of the token and its expiry | M4.1; expired sessions are deleted by M4.1 and M3.12 | M4.1 |
| `Food` | A catalog entry: name, description, allergens, category, and portion weight | M6 seed only, on behalf of the dining-hall operators (Section 3.3.4) | M1, M2.1, M2.5, M2.6, M3.1, M3.6, M3.8, M3.11 |
| `Listing` | A closing-bag offer: food, prices, discount, quantity, pickup window, status, automatic-pricing state | M2.1, M3.1, M3.2, M3.10 | M1, M2, M3 |
| `Order` | The reservation of one unit, with a price snapshot, payment, refund, pickup, and reminder state | M2.1, M3.1, M3.11 (reminder flags) | M1, M2, M3.1, M3.2, M3.6, M3.7, M3.8, M3.11 |
| `Notification` | An in-app message to one user, with a read flag | M2.1, M3.1, M3.7, M3.11; deleted by M3.12 after 90 days | M2.3 |

Enumerations used by this packet:

- `Role`: STUDENT, SUPERVISOR, ADMIN. `ADMIN` (version 1.5) is the read-only campus administrator; it has no dining hall scope and no write action.
- `ListingStatus`: ACTIVE, SOLD_OUT, EXPIRED, WITHDRAWN.
- `OrderStatus`: PENDING_PAYMENT, RESERVED, PICKED_UP, CANCELLED, EXPIRED.
- `Allergen`: GLUTEN, MILK, EGGS, FISH, SHELLFISH, TREE_NUTS, PEANUTS, WHEAT, SOY, SESAME.
- `FoodCategory`: COOKED_MEAT, COOKED_VEGETARIAN, FRESH_PRODUCE, BAKERY_DELI, DAIRY_BASED, MIXED_FOOD.

**Relations.** The associations are those of Figure 5. When a record is deleted, the database applies the following rules:

- Deleting a `User` deletes their `AuthSession` and `Notification` rows (cascade). Their listings keep existing with `createdById` set to null.
- Deleting a `DiningHall` sets the `diningHallId` of its staff to null.
- `Order` restricts the deletion of its `Listing` and of its student.

Indexes support the main access paths:

- `Listing(diningHallId, status, pickupWindowStart)`;
- `Order(studentId, createdAt)`, `Order(listingId, status)`, and `Order(pickupWindowEnd, status)`;
- `Notification(userId, createdAt)`;
- `AuthSession(userId)` and `AuthSession(expiresAt)`.

**Interfaces.** Modules access the data only through the typed client that Prisma generates from the schema (M4.3). The only hand-written SQL is two row locks: `SELECT "id" FROM "Listing" WHERE "id" = … FOR UPDATE`, issued by `claimListing` and `recommendRescueRoute`, and `SELECT "id" FROM "DiningHall" WHERE "id" = … FOR UPDATE`, issued by M3.10 when a listing is created.

**Behavior.** Listings and orders follow the state machines below.

```mermaid
stateDiagram-v2
    [*] --> ACTIVE: createListing
    ACTIVE --> SOLD_OUT: last unit reserved, or rescue route takes the remaining units
    SOLD_OUT --> ACTIVE: unpaid hold expires, or rescue route cancelled within the window
    ACTIVE --> EXPIRED: pickup window ends, applied by settlement
    SOLD_OUT --> EXPIRED: pickup window ends, applied by settlement
    ACTIVE --> WITHDRAWN: staff withdraws before the window ends
    SOLD_OUT --> WITHDRAWN: staff withdraws before the window ends
    EXPIRED --> [*]
    WITHDRAWN --> [*]
```

*Figure 6: Listing lifecycle.*

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT: claimListing, one unit held
    PENDING_PAYMENT --> RESERVED: confirmPayment within 10 min, pickup code issued
    PENDING_PAYMENT --> EXPIRED: hold expires and unit released, or listing expires
    PENDING_PAYMENT --> CANCELLED: listing withdrawn
    RESERVED --> PICKED_UP: confirmPickup with matching code inside the window
    RESERVED --> EXPIRED: pickup window ends, full simulated refund
    RESERVED --> CANCELLED: listing withdrawn, full simulated refund
    PICKED_UP --> [*]
    EXPIRED --> [*]
    CANCELLED --> [*]
```

*Figure 7: Order lifecycle (consistent with the diagram in SRS §3.3.3).*

**Constraints.** The following invariants must hold after every transaction. Each states which part of the system enforces it.

*Table 29: Core marketplace invariants.*

| ID | Invariant | Enforced by |
|----|-----------|-------------|
| I-1 | 0 ≤ `quantityRemaining` ≤ `quantityTotal` | Application: conditional decrement (`quantityRemaining ≥ 1`); increments happen only when a hold expires or a rescue route is cancelled |
| I-2 | `priceCents` = round(`originalPriceCents` × (100 − `discountRate`) / 100) | Application: M2.1 `createListing` and M3.2 |
| I-3 | `pickupWindowStart` < `pickupWindowEnd`, and the start is in the future when the listing is created | Application: M2.1 |
| I-4 | No two ACTIVE listings of the same food in the same dining hall with windows that have not ended | Application (M3.10): the check and the insert run in one transaction after a lock on the dining hall's row, so simultaneous submissions are serialized (integration-tested). It is not a database constraint, because the condition depends on the current time |
| I-5 | Every order is for exactly one unit, and a student has at most two open orders (PENDING_PAYMENT or RESERVED) per listing | Application, under the listing's row lock in `claimListing` |
| I-6 | `pickupCode` is unique and is assigned exactly when payment is confirmed; an order that was never paid has none | Database (unique) and application (`confirmPayment`) |
| I-7 | `paymentRef` is unique, in the format `wx_<UUID>` | Database (unique) and application |
| I-8 | `refundedAt` is set only on paid orders that later expired or were cancelled; their `refundAmountCents` = `finalPriceCents` × `quantity` + `platformFeeCents` + `serviceFeeCents`. Unpaid orders that are settled get `refundAmountCents` = 0 | Application: M3.1 |
| I-9 | An order's price fields never change after it is created | Application: no code path updates them |
| I-10 | `User.email` is unique and stored in lowercase; `User.password` always begins with `scrypt$` | Database (unique) and application (M2.2; `migrate-passwords` for legacy data) |
| I-11 | A staff member acts only within their `diningHallId`; a staff member with no dining hall cannot act | Application: every staff action filters by dining hall and returns early when it is null |
| I-12 | `AuthSession.tokenHash` is unique; raw tokens are never stored | Database (unique) and application (M4.1) |

**Personal data.** The table below classifies the personal data stored and gives its retention schedule, for PIPL review (SRS §3.4). The retention periods are requirements in SRS v1.8 §3.4. The *Status* column separates the rules that are implemented from those that are only planned.

*Table 30: Personal data stored.*

| Entity | Personal data | Purpose | Retention rule | Status | On account deletion |
|--------|---------------|---------|----------------|--------|---------------------|
| `User` | Name, e-mail, password hash, role, assigned dining hall | Display, login and contact, authorization, staff scope | Kept while the account exists | Implemented (there is no automatic expiry) | Deleted (planned) |
| `AuthSession` | Token hash, expiry | Authentication | 7-day lifetime; deleted at logout, when found expired, and by every scheduler tick once expired | Implemented (M4.1, M3.12) | Deleted (cascade) |
| `Order` | A student's reservations, prices paid, pickup codes, timestamps | Reservation, settlement, and refund records; impact records | 1 year, then anonymized: the link to the student is removed, while prices, statuses, and impact records are kept | Planned (release requirement) | Anonymized, not deleted, because settlement and impact records depend on it (planned) |
| `Notification` | Messages that may contain food names and pickup codes | Service messages | Deleted 90 days after creation | Implemented (M3.12, every scheduler tick) | Deleted (cascade) |
| `ListingEvent` | Rescue-route decision metadata: dispatch identifier, destination, units withdrawn, and the acting staff member | Audit trail of rescue routing (REQ-FUNC-024) | Kept with the listing's audit trail; no deletion period is enforced yet | Planned (release requirement) | The actor reference is anonymized together with the order rule (planned) |
| `RescueDispatch` | Destination, weight, status, and the supervisor's free-text notes | Rescue operations and their audit | Kept with the dispatch history; `notes` may identify a person and must follow the same rule | Planned (release requirement) | Notes reviewed and anonymized (planned) |
| `DailyProduction` | `recordedById`: the staff member who last saved the production-log entry | Accountability for the figures the forecast uses (REQ-FUNC-027) | Kept with the production history, which is operational data about a hall, not about a person | Implemented (the link is a nullable foreign key) | The link is cleared (`onDelete: SetNull`); the production figures are kept |

Order anonymization needs a data-model change, either a nullable `Order.studentId` with `SetNull` or a placeholder account. The choice is left open until the account-deletion feature is designed. Two rescue audit records also carry text that may identify a person: the actor recorded in `ListingEvent.metadata` and the free text of `RescueDispatch.notes`. Neither has an enforced retention rule yet; they are listed in Table 30 so that the anonymization design covers them (raised in the week-12 peer review). The implemented rules are tested: expired sessions and notifications older than 90 days are deleted, and newer ones are kept (Table 10, `data-lifecycle`). The planned rules will need two more tests: an order older than one year loses its student link but keeps its prices and impact record; and deleting an account removes its sessions and notifications and anonymizes its orders.

Chat messages, meal images, voice recordings, and transcripts are not persisted. Images and catalog files exist only in a temporary directory for the duration of one request.

###### 3.3.5.1.3 Context Diagram

`Listing` is also referenced by `ListingEvent` (packet 3.3-B) and by the forward-provisioned `PriceChange` and `MediaAsset` (packet 3.3-D). `User` is referenced by `DailyProduction.recordedBy` (packet 3.3-D). `Order` is referenced by `ImpactRecord` (packet 3.3-C). `DiningHall` is referenced by most entities in packets 3.3-B to 3.3-D.

###### 3.3.5.1.4 Variability Mechanisms

None beyond those described in Section 3.3.4.

###### 3.3.5.1.5 Architecture Background

Integrity rules that involve status, time, or quantity (I-1 to I-5, I-8, and I-11) are enforced by the application rather than by `CHECK` constraints or triggers, so that all rules live in tested TypeScript code next to the transitions that use them (AA-5).

A low-cost safety net would be database `CHECK` constraints for the purely structural rules: I-1, I-3, and a discount between 0 and 100.

###### 3.3.5.1.6 Related View Packets

- Siblings: 3.3-B, 3.3-C, 3.3-D.
- In the runtime view: 3.4-B (the transitions that change these entities).
- The access matrix is in Section 4.2.

##### 3.3.5.2 View Packet 3.3-B: Rescue Routing and Audit

###### 3.3.5.2.1 Primary Presentation

```mermaid
erDiagram
    DiningHall ||--o{ RescueDispatch : sends
    RescueDestination ||--o{ RescueDispatch : receives
    Listing |o--o{ RescueDispatch : "is routed by"
    Listing |o--o{ ListingEvent : "is audited by"
    RescueDispatch ||..o{ ListingEvent : "audited through metadata dispatchId"

    RescueDestination {
        string id PK
        string name
        RescueDestinationType type
        string address
        float capacityKg "daily capacity, null means unlimited"
        boolean active
    }
    RescueDispatch {
        string id PK
        string diningHallId FK
        string destinationId FK
        string listingId FK "null only for seeded dispatches"
        FoodCategory category
        datetime dispatchedAt
        float kgRedistributed "planned, then delivered"
        RescueDispatchStatus status
        string notes
    }
    ListingEvent {
        string id PK
        string listingId FK
        string eventType
        json metadata
        datetime createdAt
    }
```

*Figure 8: Rescue routing and audit data model. The dotted line is a logical link held in JSON metadata, not a foreign key.*

###### 3.3.5.2.2 Element Catalog

**Elements.**

- **`RescueDestination`.** A configured recovery or disposal destination. Its type is one of PANTRY, SHELTER, STAFF_KITCHEN, COMPOST, or OTHER. It has an optional daily capacity in kilograms and an active flag.
- **`RescueDispatch`.** A batch of food routed from a dining hall to a destination. It records the weight (first estimated, then the delivered weight once known), the food category, notes, and its status.
- **`ListingEvent`.** An append-only audit record for a listing. Rescue routing writes the following event types:

*Table 31: Rescue-routing events and their metadata.*

| `eventType` | Written when | Metadata fields |
|-------------|--------------|-----------------|
| `RESCUE_ROUTE_CREATED` | A dispatch is created | `dispatchId`, `destinationId`, `destinationName`, `units`, `unitsWithdrawnFromSale`, `estimatedKg`, `dispatchStatus`, `recommendationStatus`, `usedFallback`, `requiresApproval`, `reason`, `explanation`, `candidateDestinationIds` |
| `RESCUE_ROUTE_NO_DESTINATION` | Neither a recommendation nor a fallback exists | `units`, `estimatedKg`, `reason`, `explanation`, `requestedBy` |
| `RESCUE_ROUTE_APPROVED` | A PLANNED dispatch is approved | `dispatchId`, `approvedBy` |
| `RESCUE_ROUTE_COMPLETED` | Delivery is confirmed | `dispatchId`, `deliveredKg`, `confirmedBy` |
| `RESCUE_ROUTE_CANCELLED` | A dispatch is rejected or cancelled | `dispatchId`, `previousStatus`, `unitsRestored`, `cancelledBy` |

**Relations.**

- A `RescueDispatch` references the listing it came from through the nullable foreign key `listingId`, which is set to null if the listing is deleted. The number of units it took off sale is recorded in its `RESCUE_ROUTE_CREATED` event, which M3.4 finds among the listing's events. Before version 1.3, the link existed only in that event's JSON metadata.
- Dispatches created by the seed have neither a listing nor such an event.

**Interfaces.** These entities are accessed through M3.4 (reads) and M2.1 (writes) only.

**Behavior.** Dispatches follow the state machine below.

```mermaid
stateDiagram-v2
    [*] --> PLANNED: recommendRescueRoute, approval required
    [*] --> DISPATCHED: recommendRescueRoute, no approval required
    PLANNED --> DISPATCHED: approveRescueRoute, approver recorded
    PLANNED --> CANCELLED: cancelRescueRoute, rejected
    DISPATCHED --> COMPLETED: completeRescueRoute, delivered kg recorded
    DISPATCHED --> CANCELLED: cancelRescueRoute, cancelled
    COMPLETED --> [*]
    CANCELLED --> [*]
```

*Figure 9: Rescue dispatch lifecycle.*

**Constraints.**

- At most one *live* (non-cancelled) dispatch exists per listing. This is enforced by the application, under the listing's row lock, by counting the dispatches with that `listingId`; it is not a database constraint.
- A destination's capacity is accounted over a rolling 24-hour window, counting dispatches that are PLANNED or DISPATCHED.
- The three tables are created by migration `20261130120000_add_rescue_and_roadmap_tables` (D-1 resolved).

###### 3.3.5.2.3 Context Diagram

`Listing` and `DiningHall` (packet 3.3-A) provide the context: a dispatch originates from a dining hall's listing.

###### 3.3.5.2.4 Variability Mechanisms

Destinations, their capacities, and their active flags are data. Campus operations is their steward, in agreement with each partner, and the development team applies changes through the seed (Section 3.3.4).

###### 3.3.5.2.5 Architecture Background

The event log was chosen over extra columns so that the full decision is preserved: the recommendation, the candidates, whether a fallback was used, the approval, and the delivery. Each step is a separate, immutable record, which is the auditability that REQ-FUNC-024 requires.

Until version 1.3, the log was the only link between a dispatch and its listing, so the database could not guarantee that the listing existed. Following review finding 16, version 1.3 added the nullable foreign key `listingId`: the database now enforces the link, the JSON-path lookup is gone, and the log remains the audit trail. The foreign key is nullable only because seeded dispatches have no listing.

###### 3.3.5.2.6 Related View Packets

- Sibling: 3.3-A.
- In the runtime view: 3.4-E (the rescue routing workflow).

##### 3.3.5.3 View Packet 3.3-C: Impact Measurement

###### 3.3.5.3.1 Primary Presentation

```mermaid
erDiagram
    Order ||--o{ ImpactRecord : "is measured by"
    DiningHall ||--o{ ImpactRecord : aggregates
    EmissionFactor |o--o{ ImpactRecord : "is applied in"

    EmissionFactor {
        string id PK
        FoodCategory category
        float co2ePerKg
        float waterLPerKg
        float landM2PerKg
        string source "citation or methodology"
        datetime validFrom
    }
    ImpactRecord {
        string id PK
        string orderId FK
        string diningHallId FK
        string emissionFactorId FK
        datetime occurredAt "pickup time"
        FoodCategory category
        string methodVersion
        int mealsRescued
        float kgDiverted
        MetricBasis kgDivertedBasis
        float co2AvoidedKg
        MetricBasis co2AvoidedBasis
        float waterSavedL
        MetricBasis waterSavedBasis
        float landSavedM2
        MetricBasis landSavedBasis
        int studentSavingsCents
        MetricBasis studentSavingsBasis
        string_list assumptions
        json notes
    }
```

*Figure 10: Impact measurement data model.*

###### 3.3.5.3.2 Element Catalog

**Elements.**

- **`EmissionFactor`.** Gives the kg CO₂e, litres of water, and m² of land saved per kilogram of food diverted, for one food category. Each factor names its source and the date from which it is valid. It is unique for each pair of category and `validFrom`.
- **`ImpactRecord`.** Holds the impact of one picked-up order under one calculation method. Every metric is stored together with its basis (MEASURED, ESTIMATED, or UNAVAILABLE). The record also lists the human-readable assumptions used and a note for each metric. It is unique for each pair of order and `methodVersion`.

**Relations.**

- Deleting an order deletes its impact records (cascade).
- Deleting an emission factor sets the reference to null.

**Interfaces.** These entities are accessed through M3.6 only. `syncImpactRecords` writes them and `getImpactReport` reads them. The overview (M1.1) and the staff impact report (M1.6) both read `getImpactReport`, so they show the same figures and the same method version for the same dining hall.

**Behavior.** Impact records are *derived data*: they can always be recomputed from `Order`, `Listing`, `Food`, and `EmissionFactor`. The sync upserts a record for each countable order and deletes the records of orders that no longer count. Deletion is defensive: a picked-up order cannot be refunded in this prototype (settlement refunds only unpaid or reserved orders), so the delete path removes records left behind by a reset or a re-seed, not a refund-after-pickup case. It runs right after each confirmed pickup (for that order), on every scheduler tick (for pickups that still have no record), and from the seed (D-5 resolved).

**Constraints.**

- Only orders that are PICKED_UP and were never refunded are counted.
- `mealsRescued` is the only MEASURED metric.
- The emission factors in the seed are explicitly illustrative proxies. They must be replaced by factors from documented sources (for example WRAP, FAO, or EPA) before any figure is reported outside the project.

###### 3.3.5.3.3 Context Diagram

`Order` and `DiningHall` (packet 3.3-A) provide the context; the report is scoped by dining hall.

###### 3.3.5.3.4 Variability Mechanisms

- Emission factors are versioned by `validFrom`.
- `methodVersion` (currently `impact-v1.0`) separates the results of different calculation methods.
- The estimator's `allowFallback` option, which is off in the current sync, can substitute the generic MIXED_FOOD factor and record that assumption.

###### 3.3.5.3.5 Architecture Background

Derived records are persisted, rather than computed for each request, for two reasons. First, every figure keeps the assumptions and factor that produced it, so it can be audited. Second, introducing a new method does not silently rewrite historical figures. The cost of this choice is that records must be kept synchronized, which the pickup action and the scheduler tick now do (D-5 resolved).

###### 3.3.5.3.6 Related View Packets

- Sibling: 3.3-A.
- In the decomposition view: 3.1-C (modules M3.5 and M3.6).

##### 3.3.5.4 View Packet 3.3-D: Surplus Forecasting and Forward-Provisioned Entities

###### 3.3.5.4.1 Primary Presentation

```mermaid
erDiagram
    DiningHall ||--o{ ListingDraft : drafts
    User |o--o{ ListingDraft : creates
    Food |o--o{ ListingDraft : "is suggested for"
    ListingDraft |o--o{ MediaAsset : "is illustrated by"
    Listing |o--o{ MediaAsset : "is illustrated by"
    DiningHall ||--o{ PricingPolicy : defines
    PricingPolicy |o--o{ PriceChange : motivates
    Listing ||--o{ PriceChange : "has price history"
    DiningHall ||--o{ DailyProduction : records
    User |o--o{ DailyProduction : "logs (recordedBy)"
    DiningHall ||--o{ WeatherObservation : observes
    DiningHall |o--o{ CampaignEvent : hosts
    DiningHall ||--o{ SurplusForecast : "is forecast by"
    ModelVersion |o--o{ SurplusForecast : produces
    WeatherObservation |o--o{ SurplusForecast : informs
    CampaignEvent |o--o{ SurplusForecast : informs
    DiningHall |o--o{ SimulationScenario : simulates
```

*Figure 11: Surplus-forecasting and forward-provisioned entities and their associations (attributes omitted; see `prisma/schema.prisma`).*

###### 3.3.5.4.2 Element Catalog

**Elements.**

*Table 32: Surplus-forecasting and forward-provisioned entities.*

The packet holds ten entities. Since version 1.5, five of them are *live*: the surplus-forecasting modules M3.13 to M3.15 and M2.8 own them (REQ-FUNC-021, 027, 028). The other five are still *forward-provisioned* (reserved): only the seed writes them, and no runtime code reads them.

| Entity | Status | Key attributes | Capability and owner |
|--------|--------|----------------|----------------------|
| `DailyProduction` | Live | Prepared, sold, and leftover meals per dining hall, day key, meal service (`MealService`: LUNCH, DINNER), and category, unique on these four; optional prepared and leftover kilograms; `recordedById` (the staff member who logged the row; NULL for seeded or imported rows); `updatedAt` | The production log (REQ-FUNC-027): written by M3.14 `recordDailyProduction` on behalf of M2.8 `logDailyProduction`; read by M3.14 (forecast history) and M3.15 (dashboards, backtest) |
| `SurplusForecast` | Live | Expected leftover meals with a lower and upper bound (the range), expected kilograms, recommended preparation reduction, risk carried in `inputs`, `inputs` JSON (history used, kg basis, method parameters), model version; optional weather and event links; unique on hall, day, category, service, and model version | Output of the predictive surplus engine (REQ-FUNC-021): written only by M3.14 `generateSurplusForecasts`; read by M3.15 and, through it, M1.5, M1.9, and the assistant (M3.8). `confidence` is kept NULL: the baseline publishes a range, not a probability |
| `ModelVersion` | Live | Name (unique), model family, version label, notes | Which method produced each forecast: M3.14 creates the `surplus-baseline-v2` row on first use (`surplus-baseline-v1`, the mean, was used until version 1.6); M3.15 shows it on the dashboards |
| `WeatherObservation` | Live (read only) | Temperature, precipitation, humidity, condition, source | Context shown next to a forecast and linked to it (M3.14). Written only by the seed until a weather feed exists (Section 3.3.4); the baseline method does not use it in the number |
| `CampaignEvent` | Live (read only) | Name, period, expected attendance, category; optional dining hall (NULL means campus-wide) | Campus events shown on the dashboards and linked to forecasts (M3.14, M3.15). Written only by the seed until a calendar import or admin form exists (Section 3.3.4); not used in the number |
| `ListingDraft` | Reserved | Optional food, prices, quantity, window; status (DRAFT, PUBLISHED, ARCHIVED); notes | Expanded multimodal listing drafts (REQ-FUNC-020 extensions) |
| `MediaAsset` | Reserved | Kind (IMAGE, AUDIO, VIDEO); URL; filename; listing or draft | Media attached to listings or drafts |
| `PricingPolicy` | Reserved | Default, minimum, and maximum discount; `autoApply`; validity period | Configurable pricing policies for the dynamic pricing agent (REQ-FUNC-023) |
| `PriceChange` | Reserved | Old and new price; reason; policy; time applied | Price history (would resolve D-13 for REQ-FUNC-026) |
| `SimulationScenario` | Reserved | Name, date, description, JSON inputs and outputs | Prep copilot and digital-twin scenarios (REQ-FUNC-022) |

The opt-in flag that gates the engine is not in this packet: it is `DiningHall.surplusForecastEnabled` (packet 3.3-A, Table 28), off by default.

**Relations.** As shown in Figure 11. Most associations are optional, so the planned modules can be introduced gradually. `DailyProduction.recordedBy` is set to NULL when the user is deleted (`onDelete: SetNull`), so the production history outlives the account.

**Interfaces.** The live entities are reached only through M3.14 (writes and history reads) and M3.15 (dashboard reads); the interfaces are in Table 23. The reserved entities have none.

**Behavior.** A forecast row is immutable: the engine never updates it, and a second generation for the same key is skipped (Table 36). A production-log row is upserted on its unique key, so a correction replaces the earlier figures and records who made it. `ListingDraft` declares a status lifecycle (DRAFT, PUBLISHED, ARCHIVED) that no code implements.

**Constraints.**

- No runtime feature may read or write a *reserved* entity until a domain module owns it, and that ownership is documented in a revision of this SAD (as version 1.5 does for the five live entities).
- Only M3.14 writes `SurplusForecast`. Forecasts are suggestions: no module may change a listing, a price, or a preparation quantity from a forecast (REQ-FUNC-021 AC8).
- `DailyProduction` values satisfy `soldMeals + leftoverMeals ≤ preparedMeals`, 1 to 5000 prepared meals, and at most 2 kg per leftover meal; M3.13 `parseProductionEntry` checks these rules before any write.
- All ten entities are created by migration `20261130120000_add_rescue_and_roadmap_tables` (D-1 resolved). Migration `20261209120000_add_surplus_forecasting` adds the service, range, recommendation, `inputs`, `recordedById`, and opt-in columns and widens the unique keys. It is additive: existing rows get service DINNER, and every hall starts opted out.

###### 3.3.5.4.3 Context Diagram

They attach to `DiningHall`, `Listing`, `Food`, and `User` (packet 3.3-A), so that future modules extend the core model without changing it (QAS-9). The surplus-forecasting slice confirmed this: it needed one new column on `DiningHall` and none on the marketplace entities (Section 2.2.2, QAS-9).

###### 3.3.5.4.4 Variability Mechanisms

None.

###### 3.3.5.4.5 Architecture Background

See AA-11. These tables let the seed create realistic analytics and forecasting demonstration data, and let the roadmap modules start from an agreed data shape. The risk was that the shapes are speculative, and version 1.5 shows that it was real: the forecasting shapes lacked a meal service, a range, a preparation suggestion, the inputs used, who logged a row, a per-hall opt-in, and a unique key that makes generation idempotent. All were added without destructive changes. Each reserved entity should likewise be reviewed when its module is designed, rather than treated as fixed.

The data in the live entities is synthetic at this baseline: the seed writes 56 days of production and weather history, and a set of campus events, for the demonstration halls. Section 3.3.4 names the real source and steward of each.

###### 3.3.5.4.6 Related View Packets

- Sibling: 3.3-A.
- In the layered view: 3.2-A (future L3 modules).
- The requirements coverage is in Section 2.2.3.

### 3.4 Runtime Component-and-Connector View

#### 3.4.1 View Description

This view conforms to the Runtime Component-and-Connector viewpoint (Section 1.5.4). It shows the runtime structure: the components that execute and the connectors through which they interact. It also documents the interaction behavior that matters to other elements, namely the main sequences, the concurrency-control mechanism of every state transition, the guardrails of the AI integrations, and failure handling.

#### 3.4.2 View Packet Overview

This view has been divided into the following view packets for convenience of presentation:

*Table 33: View packets of the Runtime C&C view.*

| Packet | Content | Section |
|--------|---------|---------|
| 3.4-A Runtime topology | All components and connectors; trust boundary | 3.4.5.1 |
| 3.4-B Marketplace transactions | Reservation, payment, pickup, withdrawal, settlement; consistency mechanisms | 3.4.5.2 |
| 3.4-C Scheduled background processing | The scheduler tick: settlement, automatic pricing, reminders, impact records, retention, surplus forecasts | 3.4.5.3 |
| 3.4-D Local AI services | Assistant, image matching, voice input; guardrails | 3.4.5.4 |
| 3.4-E Rescue routing workflow | Preview, plan or dispatch, approve, complete, cancel | 3.4.5.5 |

Packet A covers every component and connector. Packets B to E each describe the behavior of one group of interactions, and every connector instance in them appears in packet A, so the set is complete. Each interaction is described in exactly one packet, so it is non-duplicative.

#### 3.4.3 Architecture Background

The runtime structure combines four C&C styles:

1. **Client-server**, between the browser and the Next.js server.
2. **Call-return**, for server actions, which act as remote procedure calls.
3. **Shared data**, with PostgreSQL as the only integration point between requests, scheduler-triggered work, and pages. Components never call each other to exchange state; they read and write the database.
4. **Periodic trigger**, from the scheduler process.

There is no message broker and no push channel. Notifications are rows that the client reads when a page loads. The governing approaches are AA-2, AA-5, AA-6, AA-7, and AA-8.

#### 3.4.4 Variability Mechanisms

- **Ollama location and models.** `OLLAMA_BASE_URL` can point C5 at another host, for example a GPU server. `OLLAMA_MODEL`, `OLLAMA_VISION_MODEL`, and `OLLAMA_ASR_MODEL` select the models. Changing a model requires the AI acceptance evaluation to be re-run (SRS §3.6).
- **Python executable.** `PYTHON_PATH` selects the Python used for C6.
- **Scheduler authentication.** `CRON_SECRET` must have the same value for C2 and C3.
- **Scheduler target.** `APP_BASE_URL` tells C3 where C2 listens (default `http://localhost:3000`).
- **Production mode.** `NODE_ENV=production` makes the session cookie `Secure` and disables the development-time caching of the Prisma client.
- **Replication.** Running several instances of C2 is safe for every transaction and reminder (AA-5). C3 can run on another host by setting `APP_BASE_URL`.

#### 3.4.5 View Packets

##### 3.4.5.1 View Packet 3.4-A: Runtime Topology

###### 3.4.5.1.1 Primary Presentation

```mermaid
flowchart LR
    subgraph client["Client side, untrusted"]
        C1["C1 Web client<br/>browser with server-rendered HTML<br/>and React client components"]
    end
    subgraph server["Server side, trusted"]
        subgraph C2["C2 Next.js application server, Node.js"]
            C21["C2.1 Page renderer<br/>React Server Components"]
            C22["C2.2 Server action handlers"]
            C23["C2.3 Route handlers"]
        end
        C3["C3 Scheduler process<br/>cron.js"]
        C6["C6 Meal classifier<br/>python3 child process"]
        TMP[("Temporary directory")]
    end
    subgraph infra["Local infrastructure services"]
        C4[("C4 PostgreSQL 16")]
        C5["C5 Ollama model server"]
    end
    C1 -->|K1 page request| C21
    C1 -->|K2 server action call| C22
    C1 -->|K3 JSON or multipart API call| C23
    C3 -->|K7 periodic trigger| C23
    C21 -->|K4 SQL| C4
    C22 -->|K4 SQL| C4
    C23 -->|K4 SQL| C4
    C23 -->|K5 inference call| C5
    C23 -->|K6 process invocation| C6
    C6 -->|K5 inference call| C5
    C23 -.->|writes image and catalog| TMP
    C6 -.->|reads| TMP
```

*Figure 12: Runtime components and connectors. Boxes are components, cylinders are data stores, and arrows point from the initiator of each connector.*

###### 3.4.5.1.2 Element Catalog

**Elements.** The tables below describe the components and the connectors.

*Table 34: Runtime components.*

| ID | Component | Technology | Responsibility | Lifetime and state |
|----|-----------|------------|----------------|--------------------|
| C1 | Web client | Browser running server-rendered HTML and React client components | Displays pages, submits forms, runs the client widgets, records audio and converts it to WAV | One per browser tab. Holds the session cookie and the open chat conversation |
| C2 | Next.js application server | Node.js process (`next dev` or `next start`) on port 3000 | Hosts C2.1 to C2.3; executes the server parts of M1, and M2, M3, M4.1 to M4.4 | Long-running. Keeps no state between requests other than the database connection pool |
| C2.1 | Page renderer | React Server Components | Renders pages from live data; runs lazy settlement | One execution per request |
| C2.2 | Server action handlers | Next.js Server Actions | Execute mutations; revalidate or redirect | One execution per request |
| C2.3 | Route handlers | Next.js Route Handlers | The assistant, image-matching, voice-listing, and scheduler endpoints | One execution per request |
| C3 | Scheduler | Node.js process (`node cron.js`), launched with C2 by `concurrently` | Sends the periodic trigger; never starts a tick while the previous one is pending | Long-running; remembers only whether a tick is pending |
| C4 | PostgreSQL | PostgreSQL 16 in a Docker container | Stores all persistent data; the shared integration point for all components | Long-running; all persistent state (Docker volume `postgres_data`) |
| C5 | Ollama | Local model server; HTTP port 11434 | Hosts the chat model (default `qwen2:7b`), the vision model (`qwen2.5vl:3b`), and the speech-recognition model (`frozenlab/qwen3-asr:0.6b`) | Long-running. Keeps models loaded in memory; the vision model is kept alive for 10 minutes after use |
| C6 | Meal classifier | Short-lived `python3` process, one per image request | Resizes the image, queries the vision model, prints the catalog ID | Lives for one request; stateless |

*Table 35: Runtime connectors.*

| ID | Connector | Protocol and data | Initiator and target | Interaction | Authentication | Timeout | Failure behavior |
|----|-----------|-------------------|----------------------|-------------|----------------|---------|------------------|
| K1 | Page request | HTTP GET; returns HTML and the React Server Components payload | C1 to C2.1 | Synchronous | Session cookie; optional on public pages | Browser default | Next.js error page |
| K2 | Server action call | HTTP POST with form data, identified by a framework action ID; the response revalidates pages or redirects | C1 to C2.2 | Synchronous | Session cookie, checked by each action | Browser default | The action returns without effect, or redirects (for example to `/login`) |
| K3 | API call | HTTP POST: JSON for chat, multipart for image and WAV uploads | C1 to C2.3 | Synchronous | Session cookie and role | None on the client side | A JSON `error` with an HTTP status; the interface shows the message |
| K4 | Database connection | PostgreSQL protocol over TCP 5432, unencrypted, through Prisma Client and a `node-postgres` pool; supports transactions and row locks | C2 to C4 | Synchronous | Credentials in `DATABASE_URL`; the port is published on the loopback interface only by default (`POSTGRES_BIND_ADDRESS`) | Driver defaults | The error propagates and the request fails |
| K5 | Inference call | HTTP POST to `/api/chat`, non-streaming JSON with tools, a format schema, or base64 images and audio. The prompts contain personal data | C2.3 and C6 to C5 | Synchronous | None: Ollama has no authentication, so C5 stays on the loopback interface, or a remote host is reached as Section 3.5.4 requires | 55 s per request (chat rounds share it, and so do the two voice calls); image model call 45 s | Mapped to HTTP 503 with a fallback message |
| K6 | Process invocation | `execFile(python, [script, image, "--catalog", file, "--id-only", "--timeout", "45"])`; standard output carries the ID; exit code; the child inherits the environment | C2.3 to C6 | Synchronous | Operating-system process | 55 s (the process is killed); a client disconnect also kills it | Mapped to HTTP 503; the temporary directory is always removed |
| K7 | Periodic trigger | HTTP POST `/api/scheduler/tick` to `APP_BASE_URL` with the `x-cron-secret` header, every 60 s (`setInterval`) | C3 to C2.3 | Asynchronous with respect to users | Shared secret, compared in constant time | 5 minutes (C3 stops waiting) | Logs the HTTP status or a warning and tries again on the next tick; a tick is skipped while the previous one is pending |

**Relations.** Connector roles are attached to component ports as listed in the "Initiator and target" column. Only C2 holds connections to C4. The Prisma command-line tools (M6) also connect to C4, but only during setup.

**Interfaces.** The externally visible ports are:

- C2: HTTP on port 3000 (pages, server actions, and `/api/*`; see Tables 20 and 21).
- C4: TCP on port 5432, published on 127.0.0.1 by default.
- C5: HTTP on port 11434, endpoint `/api/chat`, on 127.0.0.1 by default (Ollama's `OLLAMA_HOST`).
- C6: its command-line arguments, standard output, exit code, and two temporary files.

**Behavior.**

- C2 handles each request on the Node.js event loop and keeps no request state in memory. All coordination between concurrent requests happens in C4 (AA-5).
- Notifications are *pulled*. The bell component loads the list when the page is mounted and does not poll, so a new notification appears after the next page load.

**Constraints.** These constraints define the trust boundary:

- Everything that comes from C1 is untrusted and is validated in C2.
- Output from C5 and C6 is also treated as untrusted and validated before use. Catalog IDs must belong to the catalog that was sent; numbers must be within range; dates must be in the future. Chat answers are only displayed and never acted upon.
- C3 authenticates to C2 with the shared secret.
- No component other than C2 accesses C4 at runtime.
- C4 and C5 accept connections without TLS, and C5 without authentication. Both must therefore stay on the loopback interface, or be reached only as Section 3.5.4 requires.

###### 3.4.5.1.3 Context Diagram

See Figure 1. The users, the scheduler, and Ollama are the environment of the runtime system.

###### 3.4.5.1.4 Variability Mechanisms

See Section 3.4.4.

###### 3.4.5.1.5 Architecture Background

C6 runs as a separate process rather than inside C2 because the image matcher was first developed as a standalone Python experiment (commits `d33b6d5` and `6455f30`). Keeping it as a command-line tool preserved that work and isolates image decoding from the Node.js process.

The cost is a dependency on a Python runtime on the server, and a third Ollama client (D-14). If the Python script is ever retired, C2 could resize the image and call C5 directly, as the voice route does.

###### 3.4.5.1.6 Related View Packets

- Children: 3.4-B to 3.4-E.
- In the deployment view: 3.5-A (where each component runs).

##### 3.4.5.2 View Packet 3.4-B: Marketplace Transactions

###### 3.4.5.2.1 Primary Presentation

```mermaid
sequenceDiagram
    autonumber
    actor S as Student
    participant B as Browser
    participant P as Page renderer
    participant A as Server actions
    participant L as Order lifecycle M3.1
    participant DB as PostgreSQL
    S->>B: Click Reserve meal on /orders
    B->>A: claimListing with listingId
    A->>A: requireRole STUDENT
    A->>L: settleUnavailableOrders
    L->>DB: expire listings and settle due orders
    A->>DB: BEGIN and lock the listing row FOR UPDATE
    A->>DB: count open orders of this student for the listing
    A->>DB: read the listing, which must be ACTIVE with stock and an open window
    A->>DB: decrement quantityRemaining where quantityRemaining is at least 1
    opt last unit taken
        A->>DB: set the listing SOLD_OUT and notify the listing creator
    end
    A->>DB: insert Order PENDING_PAYMENT with price snapshot, fees and paymentRef, then COMMIT
    A-->>B: redirect to /pay/[ref]
    B->>P: GET /pay/[ref]
    P->>L: settleUnavailableOrders
    P->>DB: load the caller's own order by paymentRef, otherwise 404
    P-->>B: order summary, total with fees, simulated QR code
    S->>B: Click Scan and Pay
    B->>A: confirmPayment with ref
    A->>DB: BEGIN, then conditional update to RESERVED with paidAt and pickupCode
    Note over A,DB: matches only a PENDING_PAYMENT order of the caller, created less than 10 min ago, on a listing that is still open
    alt one row updated
        A->>DB: notifications to the student and to the listing creator
        opt pickup window already open
            A->>DB: claim reminderOpenSent, then the open-now reminder
        end
        A->>DB: COMMIT
    else no row updated
        A->>DB: COMMIT with no effect, so a repeated payment is idempotent
    end
    A-->>B: revalidate, and the page shows the pickup code
```

*Figure 13: Reservation and simulated payment.*

```mermaid
sequenceDiagram
    autonumber
    actor S as Student
    actor T as Staff member
    participant B as Staff browser
    participant A as Server actions
    participant L as Order lifecycle M3.1
    participant DB as PostgreSQL
    S->>T: Shows the pickup code at the counter
    T->>B: Types the code next to the order on /merchant
    B->>A: confirmPickup with orderId and pickupCode
    A->>A: requireRole SUPERVISOR with an assigned dining hall
    A->>L: settleUnavailableOrders
    A->>DB: find the order with this id and code, RESERVED, in the staff dining hall, window open
    alt order found
        A->>DB: BEGIN, then conditional update from RESERVED to PICKED_UP with pickedUpAt
        opt exactly one row updated
            A->>DB: pickup confirmation notification to the student
        end
        A->>DB: COMMIT
        A->>DB: impact record of the order (M3.6)
    else not found
        A->>A: no effect and no message
    end
    A-->>B: revalidate /merchant
```

*Figure 14: Pickup confirmation.*

###### 3.4.5.2.2 Element Catalog

**Elements.** C1, C2.1, C2.2, and C4. The modules involved are M2.1, M3.1, M3.6, M3.7, M3.9, M3.10, M3.11, and M4.1.

**Relations.** As shown in Figures 13 and 14.

**Interfaces.** The server actions of Table 20.

**Behavior.**

*Withdrawal and settlement.*

- `withdrawListing` marks an ACTIVE or SOLD_OUT listing of the staff member's dining hall as WITHDRAWN, if its window has not ended, and then runs settlement.
- Settlement cancels the listing's open orders. Paid orders are refunded in full: meal price plus the platform fee and the service fee, ¥0.25 each.
- For each paid order, settlement notifies the student and every staff member of the dining hall. It writes these notifications in the same transaction as the order's conditional transition, so a notification exists exactly when its transition happened.

*Notification delivery.* Every notification is written in the same database transaction as the state change that causes it: the reservation's sold-out notice, the payment confirmations and the open-now reminder, the pickup confirmation, the settlement notices, and the timed reminders, which first claim their flag with a conditional update (M3.11). A crash rolls back both writes, and a repeated or overlapping request cannot repeat them. Because notifications are rows in the same database, this gives exactly-once delivery without a separate outbox. Before version 1.3, delivery was at-most-once, and timed reminders could be duplicated (D-9).

*Consistency mechanisms.* The table below gives the concurrency-control mechanism of every state transition in the system, including the transitions of packets 3.4-C and 3.4-E.

*Table 36: Concurrency-control mechanism of every state transition.*

| Transition | Entry point | Mechanism | Guarantee |
|------------|-------------|-----------|-----------|
| Reserve one unit | M2.1 `claimListing` | Interactive transaction; `SELECT … FOR UPDATE` on the listing; conditional decrement (`quantityRemaining ≥ 1`, status ACTIVE) | No overbooking; the open-order limit is counted under the lock (QAS-1) |
| Confirm payment | M2.1 `confirmPayment` | Transaction: conditional update (owner, PENDING_PAYMENT, created less than 10 minutes ago, listing still open), then the notifications and the claimed open-now reminder | Exactly one transition, with its notifications; late payment rejected (QAS-2) |
| Confirm pickup | M2.1 `confirmPickup` | Transaction: conditional update (RESERVED, matching code, window open) and the student's notification | At most one pickup, with exactly one notification |
| Withdraw listing | M2.1 `withdrawListing` | Conditional update: own dining hall, ACTIVE or SOLD_OUT, window open; then settlement | Listings that are expired or already withdrawn cannot be withdrawn |
| Expire listings | M3.1 | Conditional bulk update: ACTIVE or SOLD_OUT, window ended | Idempotent |
| Settle an order | M3.1 | One transaction per order; conditional update on the order's previous status (and on its creation time, for holds); stock released and the notifications of paid orders written in the same transaction | Each order settled at most once; stock released exactly once; one set of notifications per settled order (QAS-2) |
| Automatic markdown | M3.2 | Conditional update on `discountRate`, `priceCents`, and `lastAutoPriceReviewAt`, as well as status, stock, and window | No double markdown; a newer state is never overwritten (QAS-8) |
| Create rescue route | M2.1 `recommendRescueRoute` | Interactive transaction; `SELECT … FOR UPDATE` on the listing; open-dispatch check under the lock | At most one live dispatch per listing; no race with reservations |
| Approve, complete, or cancel a route | M2.1 | Transaction; conditional update on the dispatch's current status | Each transition applied once; units restored once |
| Write impact records | M3.6 | Upsert on the unique pair (`orderId`, `methodVersion`) | Running it again never double-counts |
| Send reminders | M3.11, called by M2.7 (and by M2.1 for the open-now reminder) | Transaction: conditional update of the flag from `false` to `true`, then the notification only if one row changed | Each reminder exactly once, also with overlapping ticks or a crash (D-9 resolved) |
| Create listing | M2.1 `createListing`, through M3.10 | Transaction: `SELECT … FOR UPDATE` on the dining hall's row, duplicate check, insert | At most one active listing of a food per hall, also for simultaneous submissions (I-4) |
| Mark a notification as read | M2.3, through M3.7 | Conditional update on `id` and the caller's `userId` | Changes only the caller's own notification (D-3 resolved) |
| Delete expired personal data | M3.12, called by M2.7 | Bulk deletes by expiry and age | Idempotent: running it again deletes nothing more |
| Generate surplus forecasts | M3.14, called by M2.7 and by M2.8 `setSurplusForecasting` | Forecasts already written are skipped; the rest of one hall and day are inserted in one transaction with `skipDuplicates` against the unique key on hall, day, category, service, and model version, so a row a concurrent run wrote first is skipped without rolling back the others. Only a run that inserted a forecast alerts, and only staff members who do not yet have the high-risk alert of that day | Each forecast written once, and at most one high-risk alert per staff member and day, also with overlapping ticks, an opt-in during a tick, or a series that becomes forecastable later that day (QAS-2, REQ-FUNC-021 AC9). Forecast rows are never updated |
| Log or correct production | M2.8 `logDailyProduction`, through M3.14 | Upsert on the unique hall, day, service, and category | One row per service and category; a correction replaces the figures and records who made it |
| Turn forecasting on or off | M2.8 `setSurplusForecasting` | Single-row update of the caller's own hall | Last write wins; turning it off keeps the hall's logs and earlier forecasts |

**Constraints.**

- Every new state transition must use one of the mechanisms above and be added to Table 36.
- The payment hold is 10 minutes.
- Each order is for one unit, and a student may have at most two open orders per listing.
- The fees are ¥0.25 each.
- The pickup code consists of 10 characters drawn from a 30-character alphabet that excludes easily confused characters, formatted `XXXX-XXXX-XX`.

###### 3.4.5.2.3 Context Diagram

See Figure 12. This packet uses connectors K1, K2, and K4.

###### 3.4.5.2.4 Variability Mechanisms

The fee and hold constants (Appendix A.2).

###### 3.4.5.2.5 Architecture Background

See AA-5, AA-6, and AA-12. The row lock in `claimListing` is needed in addition to the conditional decrement because the open-order limit is a count over several rows. Without the lock, two concurrent reservations by the same student could both see one open order and both proceed.

###### 3.4.5.2.6 Related View Packets

- Parent: 3.4-A. Siblings: 3.4-C and 3.4-E, whose transitions appear in Table 36.
- In the data model view: 3.3-A (state machines and invariants).

##### 3.4.5.3 View Packet 3.4-C: Scheduled Background Processing

###### 3.4.5.3.1 Primary Presentation

```mermaid
sequenceDiagram
    autonumber
    participant C as Scheduler cron.js
    participant R as Scheduler API M2.7
    participant L as Order lifecycle M3.1
    participant P as Pricing policy M3.2
    participant M as Reminders M3.11
    participant I as Impact sync M3.6
    participant T as Retention M3.12
    participant F as Surplus engine M3.14
    participant DB as PostgreSQL
    loop every 60 s, skipped while the previous tick is pending
        C->>R: POST /api/scheduler/tick with x-cron-secret
        alt secret missing or wrong
            R-->>C: 401 Unauthorized, logged by the scheduler
        else secret valid
            R->>L: settleUnavailableOrders
            L->>DB: expire listings, settle holds, refund, release stock, notify in the same transactions
            R->>P: adjustAutomaticListingPrices
            P->>DB: review due opted-in listings and apply conditional markdowns
            R->>M: sendDueReminders
            M->>DB: opening-soon, already-open and closing-soon reminders, each claimed and written in one transaction
            R->>I: syncImpactRecords for pickups that have no record
            I->>DB: upsert impact records
            R->>T: purgeExpiredPersonalData
            T->>DB: delete expired sessions and notifications older than 90 days
            R->>F: generateSurplusForecasts, in its own try/catch
            F->>DB: for each opted-in hall, today's and tomorrow's missing forecasts and tomorrow's high-risk alert, one transaction per hall and day
            R-->>C: 200 with counts of reviews, markdowns, reminders, records, deletions, forecasts and alerts, and surplusForecastFailed
        end
    end
```

*Figure 15: One scheduler tick.*

###### 3.4.5.3.2 Element Catalog

**Elements.** C3, C2.3 (M2.7), M3.1, M3.2, M3.6, M3.11, M3.12, M3.14, and C4.

**Relations.** C3 is attached to C2.3 by connector K7.

**Interfaces.** `POST /api/scheduler/tick` (Table 21).

**Behavior.** The order of the steps in a tick matters.

1. **Settlement runs first.** As a result, the reminder sweeps never select an order that has just expired, and the pricing review never selects a listing whose window has just ended.
2. **Automatic pricing** reviews ACTIVE, opted-in listings that have stock, whose window has not ended, and whose last review is at least 10 minutes old. For each listing it computes:
   - the elapsed share of the period from publication to the end of the window;
   - paid sell-through, counting RESERVED and PICKED_UP orders;
   - the remaining inventory ratio;
   - recent paid demand, counting units paid for in the last 20 minutes. Demand is weak when fewer than max(1, ⌈20% of the quantity⌉) units were paid for.

   A 5-point markdown is applied, up to 80%, when either rule fires:
   - **Mid-window rule:** at least 40% of the period has elapsed, at least 40% of the stock remains, sell-through is below 60% of the elapsed share, and demand is weak.
   - **Late rule:** at most 15 minutes remain, at least 20% of the stock remains, sell-through is below 80%, and demand is weak.

   Every review stores a reason, whether or not the price changed.
3. **Reminders.** Three sweeps of M3.11 select RESERVED orders whose relevant flag is still false:
   - windows opening within the next 10 minutes;
   - windows that are already open, which receive the "open now" reminder;
   - windows closing within the next 30 minutes.

   For each order, the sweep sets the flag with a conditional update and writes the notification in the same transaction, only if the update changed one row. A reminder is therefore sent exactly once, even when ticks overlap or a tick stops halfway.
4. **Impact records** are added for picked-up orders that have none yet. Normally there are none, because `confirmPickup` records each pickup at once; this step covers a pickup whose own sync failed.
5. **Retention** deletes expired sessions and notifications older than 90 days (Table 30).
6. **Surplus forecasts** (version 1.5) run last and are isolated: a failure is caught, logged, and reported as `surplusForecastFailed: true`, and the earlier steps are already done. For each hall that opted in, M3.14 forecasts today and tomorrow (campus days) for every meal service and food category with enough history (Table 36). When tomorrow has a HIGH-risk series, the hall's staff receive one notification in the same transaction; it states that the forecast is a suggestion. Because forecasts are written once, a tick after the first one of the day finds nothing to do.

**Constraints.**

- The interval is a fixed 60 seconds (`setInterval`). C3 skips a tick while the previous request is pending, and stops waiting for a request after 5 minutes. Ticks that overlap anyway, for example from two scheduler processes, are safe, because every step is idempotent.
- The first tick fires 60 seconds after the scheduler starts.
- The server must be reachable at `APP_BASE_URL` (default `http://localhost:3000`).
- While the development server is compiling, ticks fail and are logged as warnings. This is harmless, because the next tick repeats the work.

###### 3.4.5.3.3 Context Diagram

See Figure 12. This packet uses connectors K7 and K4.

###### 3.4.5.3.4 Variability Mechanisms

- `CRON_SECRET` and `APP_BASE_URL`.
- The interval, which is a constant in `cron.js`.
- The pricing, reminder, and surplus-forecast thresholds (Appendix A.2).
- Each hall's forecasting opt-in (`DiningHall.surplusForecastEnabled`).

###### 3.4.5.3.5 Architecture Background

See AA-6 and AA-7. A one-minute tick, plus up to one minute of processing, keeps due work within the 2-minute target of REQ-NFR-04 while the scheduler runs. When it does not run, lazy settlement preserves correctness but not timeliness, and reminders, markdowns, and forecasts stop. Forecasting runs last because it is advisory: nothing in a transaction depends on it, so it must never delay or block the steps that keep orders and personal data correct.

###### 3.4.5.3.6 Related View Packets

- Parent: 3.4-A. Sibling: 3.4-B, which contains the consistency table.
- In the deployment view: 3.5-A (co-location of C3 and C2).

##### 3.4.5.4 View Packet 3.4-D: Local AI Services

###### 3.4.5.4.1 Primary Presentation

```mermaid
sequenceDiagram
    autonumber
    actor U as Signed-in user
    participant W as ChatWidget M1.8
    participant R as Assistant API M2.4
    participant O as Ollama client M4.4
    participant T as Assistant tools M3.8
    participant M as Ollama chat model
    participant DB as PostgreSQL
    U->>W: Types a question
    W->>R: POST /api/chat with the conversation
    R->>R: getCurrentUser, otherwise 401
    R->>R: keep the last 12 messages, validate roles and lengths
    R->>DB: dining-hall name for staff users
    R->>O: runChatWithTools with system prompt, messages, the caller's tools (4 for students, 5 for staff and administrators) and a 55 s budget
    loop at most 5 rounds, ends when the model answers
        O->>M: POST /api/chat, non-streaming, with tools
        alt model requests tool calls
            M-->>O: tool calls
            O->>T: executeChatTool with name, arguments and the caller
            T->>DB: read queries scoped to the caller, after settlement
            T-->>O: compact JSON result
        else model answers
            M-->>O: final text
        end
    end
    O-->>R: reply text
    R-->>W: 200 with the reply, or 503 when Ollama is unreachable or the budget runs out
    W-->>U: Shows the answer or the fallback message
```

*Figure 16: Conversational assistant with tool calling.*

```mermaid
sequenceDiagram
    autonumber
    actor T as Staff member
    participant F as FoodImageMatcher M1.8
    participant R as Image-matching API M2.5
    participant DB as PostgreSQL
    participant FS as Temporary directory
    participant Py as Meal classifier M4.5
    participant M as Ollama vision model
    T->>F: Chooses a photo and clicks Process
    F->>F: client-side check of type and size
    F->>R: POST multipart image
    R->>R: session and SUPERVISOR role, size, MIME type, file signature
    R->>DB: load the Food catalog with id, name and description
    R->>FS: create a directory, write the image and catalog.json
    R->>Py: execFile classify_meal.py with --id-only and --timeout 45, killed after 55 s
    Py->>Py: validate catalog and image, resize to at most 1024 px JPEG
    Py->>M: POST /api/chat with JSON schema, temperature 0 and the image
    M-->>Py: food_id or null
    Py->>Py: reject an id outside the catalog
    Py-->>R: standard output with the id, or nothing
    R->>R: the id must exist in the catalog that was sent
    R->>FS: remove the directory on every path
    R-->>F: 200 with foodId and foodName, or 422, 502 or 503
    F->>F: select the food in the listing form through element id foodId
    F-->>T: Asks for confirmation before publishing
```

*Figure 17: Meal image matching.*

```mermaid
sequenceDiagram
    autonumber
    actor T as Staff member
    participant V as VoiceListingAssistant M1.8
    participant R as Voice-listing API M2.6
    participant ASR as Ollama speech model
    participant LLM as Ollama text model
    participant DB as PostgreSQL
    T->>V: Start voice input, speak, then stop or reach the 60 s limit
    V->>V: capture with MediaRecorder, decode and resample to 16 kHz mono 16-bit WAV
    V->>R: POST multipart audio
    R->>R: session and SUPERVISOR role, size, MIME type, WAV header, 60 s maximum
    R->>ASR: POST /api/chat with base64 audio, capped at 30 s (REQ-NFR-09)
    ASR-->>R: transcript
    R->>DB: load Food catalog ids and names
    R->>LLM: POST /api/chat with JSON schema, temperature 0, catalog, server time and the transcript marked as untrusted, within the remaining budget
    LLM-->>R: candidate fields, each a value or null
    R->>R: keep only catalog ids, positive whole quantities, valid prices, discounts 0 to 100, future ISO times
    R-->>V: 200 with transcript, fields and foodName
    V->>V: fill only the non-null fields into the form by element id
    V-->>T: Shows the transcript and asks for review before publishing
```

*Figure 18: Voice listing input.*

###### 3.4.5.4.2 Element Catalog

**Elements.** C1 (with M1.8), C2.3 (M2.4, M2.5, M2.6), M4.4, M3.8, C6 (M4.5), and C5 with its three models.

**Relations.** As shown in Figures 16, 17, and 18.

**Interfaces.** The HTTP endpoints of Table 21; the assistant tools and the classifier command line of Table 23.

**Behavior.** The three integrations share the guardrails summarized below.

*Table 37: Guardrails of the AI integrations.*

| Guardrail | Assistant (M2.4) | Image matching (M2.5) | Voice input (M2.6) |
|-----------|------------------|-----------------------|--------------------|
| Who may call | Any signed-in user | `SUPERVISOR` | `SUPERVISOR` |
| Input limits | Last 12 messages, each at most 2000 characters | At most 10 MiB; JPEG, PNG, WebP, or GIF; file signature checked | WAV, mono, 16 kHz, 16-bit; at most 60 s and 16 MiB |
| Model | `OLLAMA_MODEL` | `OLLAMA_VISION_MODEL` | `OLLAMA_ASR_MODEL`, then `OLLAMA_MODEL` |
| Output constraint | Only read-only tools: 4 for students, 5 for staff members and administrators (`chatToolsFor`); at most 5 rounds | JSON schema with a single field, `food_id` (a string or null); temperature 0; at most 16 tokens | JSON schema of 6 nullable fields; temperature 0 |
| Time limit | 55 s for all rounds; cancelled when the client disconnects | Model call 45 s; the process is killed at 55 s or when the client disconnects | Speech recognition 30 s (`ASR_TIMEOUT_MS`); transcription and extraction then share the 55 s budget; a transcription timeout answers HTTP 504 with the time-limit message; cancelled when the client disconnects |
| Server-side validation | Allergen names in tool arguments are validated; tool results are scoped to the caller; pickup codes are returned only for RESERVED orders; forecast results are limited to the halls of `forecastHallScope` (M3.9), a student's direct call is refused, and the system prompt tells the model to present forecasts as suggestions with their range | The ID must belong to the catalog that was sent, checked both in Python and in the route | Catalog ID membership; integer ranges; times must be in the future |
| Prompt-injection posture | System-prompt rules; tools cannot write; data is scoped to the caller | The prompt says to ignore any text in the image | The prompt says the transcript is untrusted data, not instructions |
| Persistence | None (the conversation is kept in the browser) | Temporary files deleted on every path | None (audio and transcript are kept only in memory) |
| On failure | HTTP 503 (also when the time limit is reached) or 500; the interface says Ollama must be running | HTTP 503, 422, or 502; manual selection remains available | HTTP 503 or 422; the manual form remains available |

**Constraints.**

- AI output never writes to the database.
- Publication is always a separate, explicit action by staff.
- Every AI request ends within 60 s, with an answer or a fallback (REQ-NFR-02, REQ-NFR-03, REQ-NFR-09). The client components also stop waiting after 65 s, which guards against a request that never returns.
- The models require a host with at least 16 GB of RAM (REQ-NFR-07).

###### 3.4.5.4.3 Context Diagram

See Figure 12. This packet uses connectors K3, K5, K6, and K4.

###### 3.4.5.4.4 Variability Mechanisms

The model and base-URL variables (Appendix A.1). Changing any model requires the AI acceptance evaluation of SRS §3.6 to be run again.

###### 3.4.5.4.5 Architecture Background

See AA-8. Constraining output with a schema and validating it against the catalog turns probabilistic model output into an input that can be checked deterministically. A model that hallucinates can at worst produce "no match" or a wrong suggestion, which the staff member sees and corrects.

The 55 s budget is shorter than the time that a CPU-only host may need to load the vision model. The first image after the model is loaded can therefore time out; staff then select the food manually or try again, because the model stays loaded for 10 minutes. The requirements accept this: they bound the waiting time, not the success rate of the first request.

###### 3.4.5.4.6 Related View Packets

- Parent: 3.4-A.
- In the decomposition view: 3.1-B and 3.1-C (modules M2.4 to M2.6, M3.8, M4.4, and M4.5).

##### 3.4.5.5 View Packet 3.4-E: Rescue Routing Workflow

###### 3.4.5.5.1 Primary Presentation

```mermaid
sequenceDiagram
    autonumber
    actor T as Staff member
    participant P as Staff dashboard M1.5
    participant A as Server actions M2.1
    participant RR as Routing rules M3.3
    participant RD as Dispatch store M3.4
    participant DB as PostgreSQL
    T->>P: Open /merchant
    P->>RD: loadRescueDestinations, capacity minus kg committed in the last 24 h
    P->>RR: isRescueCandidate, buildRescueRouteInput and evaluateRescueRoute for each listing
    P-->>T: Suggestions with reason, explanation, candidates, fallback and approval flag
    T->>A: recommendRescueRoute with listingId
    A->>DB: BEGIN and lock the listing row FOR UPDATE
    A->>RD: hasOpenRescueDispatch, which must be false
    A->>RD: loadRescueDestinations
    A->>RR: buildRescueRouteInput and evaluateRescueRoute
    alt recommendation or fallback exists
        A->>DB: create RescueDispatch with listingId, PLANNED if approval is required, otherwise DISPATCHED
        opt listing still on sale
            A->>DB: take the unclaimed units off sale and set the listing SOLD_OUT
        end
        A->>DB: ListingEvent RESCUE_ROUTE_CREATED with full metadata, then COMMIT
    else nothing feasible and no fallback
        A->>DB: ListingEvent RESCUE_ROUTE_NO_DESTINATION, then COMMIT
    end
    T->>A: approveRescueRoute, completeRescueRoute with delivered kg, or cancelRescueRoute
    A->>DB: conditional status update and the matching ListingEvent
    Note over A,DB: cancelling returns the withdrawn units to sale if the pickup window is still open
```

*Figure 19: Rescue routing workflow.*

###### 3.4.5.5.2 Element Catalog

**Elements.** C1, C2.1 (M1.5), C2.2 (M2.1), M3.3, M3.4, and C4.

**Relations.** As shown in Figure 19.

**Interfaces.** The rescue actions of Table 20; the interfaces of M3.3 and M3.4 in Table 23.

**Behavior.** The routing rules of M3.3 are summarized below. Their authoritative statement is in SRS REQ-FUNC-024, and their constants are in Appendix A.2.

1. **Candidates.** A listing is a candidate if it has units that can be routed: unclaimed units while its window is open, or units not picked up within 6 hours after the window ended.
2. **Handoff deadline.** The deadline is the end of the window plus 120 minutes. Once the deadline has passed, the food is unfit for people.
3. **Weight.** The weight is the number of units times the food's unit weight, or 0.45 kg per unit when no weight is recorded.
4. **Eligibility.** A destination is eligible when it is active and all of the following hold:
   - its remaining capacity covers the weight;
   - for human-facing destinations, the food is still fit for people;
   - for a pantry or shelter, the food has no allergen flags;
   - for human-facing destinations, enough time remains for the handoff: 45 minutes for a pantry or shelter, 20 for the staff kitchen.
5. **Priority.** Pantry, then shelter, then staff kitchen, then compost, then other.
6. **Fallback.** The highest-priority compost or other destination that is not the recommendation, preferably one with enough capacity.
7. **Approval.** Approval is required when the weight is at least 8 kg, when the destination is a pantry or shelter, when a human-facing destination has less than 60 minutes left, or when only the fallback is available.

The dashboard preview and the action evaluate the same pure function. The action re-evaluates it under the lock, so a route is never created from a stale preview.

*Handoff to rescue partners.* Rescue partners (Section 1.4) have no access to the system. When a dispatch becomes DISPATCHED, a staff member arranges the handoff with the partner outside the system: by phone or message, within the partner's receiving hours, and leaving at least the minimum handoff time above (45 minutes for a pantry or shelter, 20 for the staff kitchen). Allergen-flagged food is never routed to a pantry or shelter. When the partner confirms receipt, the staff member records the delivered weight with `completeRescueRoute`; if the partner cannot take the food, the staff member cancels the dispatch, and the units return to sale while the window is open. Each partner's capacity and active flag are agreed with campus operations, which is their steward (Section 3.3.4).

**Constraints.**

- There is at most one live dispatch per listing.
- There is no separate approver role at this baseline: the staff member who plans a route may also approve it, and the approver is recorded (SRS §4.3).
- The three rescue tables are created by the committed migrations (D-1 resolved).

###### 3.4.5.5.3 Context Diagram

See Figure 12. This packet uses connectors K1, K2, and K4.

###### 3.4.5.5.4 Variability Mechanisms

- Destinations and their capacities are data.
- The thresholds are constants (Appendix A.2).

###### 3.4.5.5.5 Architecture Background

See AA-4, AA-9, and AA-11. The rule core is deliberately not an AI model: food-safety decisions must be predictable, explainable, and testable. Future AI assistance may only rank or explain destinations that have already passed every rule (SRS §3.6).

###### 3.4.5.5.6 Related View Packets

- Parent: 3.4-A.
- In the data model view: 3.3-B (rescue entities and the dispatch state machine).
- In the decomposition view: 3.1-C (M3.3 and M3.4).

### 3.5 Deployment View

#### 3.5.1 View Description

This view conforms to the Deployment viewpoint (Section 1.5.5). It allocates the runtime components of Section 3.4 to the execution environment of the reference local deployment, documents the ports, configuration, and persistence of that environment, and describes the continuous-integration environment in which the software is built and checked.

#### 3.5.2 View Packet Overview

This view has been divided into the following view packets for convenience of presentation:

*Table 38: View packets of the Deployment view.*

| Packet | Content | Section |
|--------|---------|---------|
| 3.5-A Reference local deployment | Client device, application host, database container, Ollama service | 3.5.5.1 |
| 3.5-B CI and quality environment | GitHub repository, GitHub Actions runner, CodeQL | 3.5.5.2 |

Together, the two packets cover every environment in which SecondHelping software is run or built, and each environment appears in exactly one packet.

#### 3.5.3 Architecture Background

A local deployment on a single host is the only supported environment in this phase (SRS §2.5 and §3.1.2). The host runs the web application and the scheduler natively, PostgreSQL in Docker, and Ollama as a native service. The same host layout is used in two deployment profiles, which differ in who can reach the host and what data it holds: developer-local and course demonstration (Section 3.5.4). A shared production deployment is outside the scope of this phase; its prerequisites are listed in Section 3.5.5.1.5.

#### 3.5.4 Variability Mechanisms

- **Host ports.** `POSTGRES_PORT` changes the host port of the database, and `DATABASE_URL` must match it. `POSTGRES_BIND_ADDRESS` (default `127.0.0.1`) chooses the interface on which that port is published.
- **Ollama location.** `OLLAMA_BASE_URL` moves the Ollama service to another host, for example one with a GPU, under the rules for a remote Ollama host below.
- **Scheduler target.** `APP_BASE_URL` tells the scheduler where the application listens.
- **Execution mode.** `pnpm dev` runs development mode, with hot reload. `pnpm build` followed by `pnpm start` runs production mode.

All parameters are listed in Appendix A.1.

**Deployment profiles.** Each deployment follows one of three profiles. The deployment diagram (Figure 20) is the same for all of them; the profiles add the network and operating rules.

- **P1 Developer-local.** One developer's machine, with demonstration data only.
  - *Network.* Everything listens on the loopback interface: PostgreSQL (`POSTGRES_BIND_ADDRESS=127.0.0.1`, the default), Ollama (its default `OLLAMA_HOST=127.0.0.1`), and the application, which is opened at `http://localhost:3000`. `next dev` and `next start` listen on all interfaces by default, so on an untrusted network the host firewall must block port 3000, or the server must be started with `-H 127.0.0.1`.
  - *Data and secrets.* The seed may be run. `.env` holds the secrets and is never committed.
- **P2 Course demonstration.** One host on a controlled network, such as a classroom or lab LAN, reached by the presenters' and reviewers' devices.
  - *Network.* Only port 3000 is reachable from the network. The host firewall allows inbound TCP 3000 from the local subnet and blocks every other inbound port, while PostgreSQL (5432) and Ollama (11434) stay on loopback.
  - *TLS.* Plain HTTP is accepted, because the profile holds no real personal data or credentials; the session cookie is then not `Secure`.
  - *Data.* Seeded demonstration records and the demonstration accounts only, with no real student data.
  - *Secrets.* `.env` is readable only by the account that runs the application (mode 600), with a random `CRON_SECRET` of at least 32 bytes and a non-default `POSTGRES_PASSWORD`.
  - *Backups.* None, because the seed recreates the data.
  - *Supervision.* An operator watches the terminal that runs `pnpm start`.
- **P3 Shared campus deployment.** A server used with real accounts. It is outside the scope of this phase (SRS §1.2 and §2.5). Section 3.5.5.1.5 lists the prerequisites it must meet.

**Remote Ollama host.** In any profile, `OLLAMA_BASE_URL` may place C5 on another host, for example a GPU server. Ollama has no authentication, and the prompts contain personal data: users' questions and order details in chat, and staff voice recordings. The connection must therefore stay inside the campus and be protected in one of two ways:

- both hosts are on a private network or VPN that only they can reach; or
- C5 sits behind a reverse proxy that terminates TLS (`OLLAMA_BASE_URL` then starts with `https://`) and accepts connections only from C2's address.

C2 cannot send credentials to Ollama yet, so a proxy that requires a token would first need an authentication header in M4.4, M2.6, and M4.5. Port 11434 must never be reachable from outside these paths. CON-5 still applies: the remote host must be a campus machine, never an external AI service.

#### 3.5.5 View Packets

##### 3.5.5.1 View Packet 3.5-A: Reference Local Deployment

###### 3.5.5.1.1 Primary Presentation

```mermaid
flowchart TB
    subgraph N1["N1 Client device"]
        br["C1 Modern browser<br/>Chrome, Edge, Firefox or Safari<br/>microphone optional"]
    end
    subgraph N2["N2 Application host, reference laptop or campus server with 16 GB RAM or more"]
        subgraph proc["Node.js 20 or later, both processes started by concurrently"]
            next["C2 next dev or next start<br/>port 3000"]
            cron["C3 node cron.js"]
        end
        py["C6 Python 3.10 or later with Pillow<br/>app/scripts/classify_meal.py"]
        tmp[("Operating-system temporary directory")]
        subgraph N3["N3 Docker Engine"]
            pg[("C4 container local_postgres<br/>postgres:16-alpine, published on 127.0.0.1:5432<br/>volume postgres_data")]
        end
        subgraph N4["N4 Ollama service, 127.0.0.1:11434"]
            ol["C5 models qwen2:7b, qwen2.5vl:3b<br/>and frozenlab/qwen3-asr:0.6b"]
        end
    end
    br -->|HTTP port 3000, the only port open to the network in P2| next
    cron -->|HTTP POST to APP_BASE_URL| next
    next -->|TCP port 5432| pg
    next -->|HTTP port 11434| ol
    next -->|spawns per image| py
    py -->|HTTP port 11434| ol
    next -.-> tmp
    py -.-> tmp
```

*Figure 20: Reference local deployment. N4 runs on the application host by default; `OLLAMA_BASE_URL` can place it on another host.*

###### 3.5.5.1.2 Element Catalog

**Elements.**

*Table 39: Environment elements.*

| Node | Platform and resources | Software that must be installed | Components hosted | Ports |
|------|------------------------|--------------------------------|-------------------|-------|
| N1 Client device | Any operating system with a current Chrome, Edge, Firefox, or Safari (REQ-NFR-06) | None | C1 | None |
| N2 Application host | macOS, Linux, or Windows. Reference: at least 16 GB of RAM (REQ-NFR-07). Inference on CPU only is supported, without latency guarantees | Node.js 20 or later (CI uses 22), pnpm 12.5.1, Python 3.10 or later with the packages of `requirements.txt` (Pillow), Docker Engine, Ollama | C2, C3, C6 | 3000 (HTTP); in profile P2, the only port reachable from the network |
| N3 Database container `local_postgres` | Image `postgres:16-alpine`; restart policy `unless-stopped`; health check `pg_isready` every 10 s; environment from `.env`; `init-scripts/` mounted read-only (currently empty); bridge network `local_net` | Docker Engine on N2 | C4 | 5432, published on `POSTGRES_BIND_ADDRESS`:`POSTGRES_PORT` (default `127.0.0.1:5432`) |
| N4 Ollama service | Native service on N2 by default, or a remote host under the rules of Section 3.5.4 | The three models, pulled with `ollama pull` | C5 | 11434 on 127.0.0.1 (Ollama's default) |

**Relations.**

*Table 40: Allocation of software elements.*

| Software element | Allocated to | Notes |
|------------------|--------------|-------|
| C1 Web client and the client components (M1.8) | N1 | Server-rendered by C2, then hydrated in the browser |
| C2 Next.js server: M1 server parts, M2, M3, M4.1 to M4.4 | N2 | One process |
| C3 Scheduler (M5) | N2 | Usually co-located with C2; `APP_BASE_URL` allows another host |
| C6 Meal classifier (M4.5) | N2 | Needs Python and Pillow on the same host as C2 |
| C4 PostgreSQL | N3 (on N2) | Data persists in the named volume `postgres_data` |
| C5 Ollama | N4 (on N2 by default) | Located by `OLLAMA_BASE_URL` |
| Build artifacts: `.next/` (`pnpm build`) and `app/generated/prisma/` (`pnpm db:generate`) | File system of N2 | Not version-controlled |
| `.env` (secrets and configuration) | File system of N2 | Ignored by Git; created from `.env.example`; readable only by the account that runs the application |

**Interfaces.** The configuration parameters are listed in Appendix A.1. The network paths are those of Figure 20.

**Behavior.** The startup procedure documented in the README, with this SAD's annotations, is:

1. `pnpm install`.
2. Create `.env` from `.env.example`, and set `DATABASE_URL` and a random `CRON_SECRET`.
3. `docker compose up -d` starts N3.
4. `pnpm db:migrate`, then `pnpm db:generate`, apply the committed migrations, which create every table of the schema, and generate the client. A local database that already has the rescue tables, for example one built with `prisma db push`, must first be recreated (README).
5. `pnpm db:seed` loads the demonstration data. This step is destructive.
6. `ollama pull` each of the three models, and make sure `ollama serve` is running.
7. Install Python 3.10 or later and the packages of `requirements.txt` (Pillow).
8. `pnpm dev`, or `pnpm build` followed by `pnpm start`, starts C2 and C3 together.

`docker compose down` stops the database but keeps its volume.

**Constraints.**

- C3 calls `APP_BASE_URL`, which must match where C2 listens.
- The Docker Compose file publishes port 5432 on `127.0.0.1` only, unless `POSTGRES_BIND_ADDRESS` says otherwise. It may be changed only behind a firewall that admits C2 alone.
- The session cookie is marked `Secure` only when `NODE_ENV=production`. A production deployment therefore needs HTTPS.
- The network rules of each profile, and those for a remote Ollama host, are given in Section 3.5.4.

###### 3.5.5.1.3 Context Diagram

The users' devices (N1) reach N2 over the local network or the campus network. No external internet service is called at runtime. The fonts loaded through `next/font/google` are downloaded when the application is built, or when the development server first compiles it, and are then served by C2.

###### 3.5.5.1.4 Variability Mechanisms

See Section 3.5.4 and Appendix A.1.

###### 3.5.5.1.5 Architecture Background

Only PostgreSQL is containerized. The application runs natively, which gives fast hot reload during development, and Ollama runs natively so that it can use the host's GPU or Apple Metal acceleration. This keeps the development setup simple, at the cost of more manual installation steps.

Profiles P1 and P2 need only the rules of Section 3.5.4. Before a shared deployment (profile P3), the following must be in place:

1. **TLS.** Terminate HTTPS in front of C2 at a reverse proxy, and set `NODE_ENV=production`, so the session cookie is `Secure`.
2. **Firewall.** Allow inbound HTTPS to the proxy only. Keep PostgreSQL and Ollama on loopback, or on a private network reachable only from C2; never publish 5432 or 11434.
3. **Supervision.** Run C2 and C3 under a process manager that restarts them (for example systemd), instead of `concurrently` in a terminal.
4. **Secrets.** Keep `.env` outside the repository with mode 600, use strong random values for `CRON_SECRET` and `POSTGRES_PASSWORD`, and rotate them if they leak. Remove the demonstration accounts, and never run the seed.
5. **Backups.** Back up the database daily (for example with `pg_dump` from the `postgres_data` volume) and test a restore.
6. **Data.** Apply the schema only with `pnpm db:migrate`, never with `prisma db push`.
7. **Open requirements.** Implement login rate limiting, account deletion, and order anonymization (SRS §3.4 and §4.3).
8. **Remote Ollama.** If C5 runs on another host, follow the rules of Section 3.5.4.

###### 3.5.5.1.6 Related View Packets

- Sibling: 3.5-B.
- In the runtime view: 3.4-A (the components allocated here).

##### 3.5.5.2 View Packet 3.5-B: CI and Quality Environment

###### 3.5.5.2.1 Primary Presentation

```mermaid
flowchart LR
    dev(["Team member"])
    repo["N6 GitHub repository<br/>bhsei/26C"]
    subgraph N5["N5 GitHub-hosted runner, ubuntu-latest"]
        ci["CI workflow, Lint and build<br/>Node.js 22, pnpm 12.5.1<br/>unit, integration and HTTP tests"]
        pgs[("Service container postgres:16")]
        cq["CodeQL workflow<br/>javascript-typescript analysis"]
    end
    dev -->|push or pull request to main| repo
    repo -->|on push, pull request or manual run| ci
    repo -->|on push, pull request or weekly| cq
    ci -->|migrate, drift check, seed, integration and HTTP tests| pgs
```

*Figure 21: Continuous-integration environment.*

###### 3.5.5.2.2 Element Catalog

**Elements.**

- **N6 GitHub repository.** The source of truth for code, documentation, and this SAD.
- **N5 GitHub-hosted runner.** Runs two workflows:
  - **`ci.yml`, job "Lint and build"** (20-minute timeout; read-only permissions; concurrent runs of the same branch cancel each other). Steps: check out; set up pnpm 12.5.1 and Node.js 22; `pnpm install --frozen-lockfile`; `pnpm db:generate`; `pnpm db:validate`; `pnpm test` (unit); `pnpm db:migrate` against an empty `postgres:16` service container; `pnpm db:check-drift`; `pnpm db:seed`; `pnpm test:integration`; `pnpm lint`; `pnpm build`; then `next start` on the built application and `pnpm test:e2e` against it.
  - **`codeql.yml`.** CodeQL analysis of JavaScript and TypeScript, with permission to write security events. It runs on pushes and pull requests to `main`, and weekly on Mondays at 06:23 UTC.

**Relations.** Pushes and pull requests to `main` trigger both workflows. The CI job builds its service database from the migrations alone, so every run repeats the clean-install procedure of the README.

**Interfaces.** Results appear as GitHub check runs on commits and pull requests. CodeQL findings appear in the repository's code-scanning alerts.

**Behavior.** A pull request is considered healthy when both workflows pass.

**Constraints.** CI does not run the AI integrations, because it has no Ollama, and it runs no performance tests. A regression such as D-1 now fails the drift check (exit code 2).

###### 3.5.5.2.3 Context Diagram

The team's development machines (instances of N2) push to N6.

###### 3.5.5.2.4 Variability Mechanisms

None.

###### 3.5.5.2.5 Architecture Background

The CI job builds the production bundle against a real PostgreSQL service, so that a broken migration or a type error tied to the schema fails the build. Since version 1.3 the same job also runs the three test levels and the drift check on a database built only from the migrations (review finding 11).

###### 3.5.5.2.6 Related View Packets

- Sibling: 3.5-A.
- In the decomposition view: 3.1-A (module M7).

## 4. Relations Among Views

Each view in Section 3 gives a different perspective on the system, and each is valid and useful in its own right. The views are not independent, however: elements of one view are related to elements of other views. For example, a module of the decomposition view executes inside one of the runtime components of the C&C view, and that component is allocated to a node of the deployment view. In general, mappings between views are many to many. Section 4 describes these relations and, as ANSI/IEEE 1471-2000 requires, the known inconsistencies among the views.

### 4.1 General Relations Among Views

- **Decomposition and layered views.** The two module views share one set of modules. Every module of M1 to M4 belongs to exactly one layer, and the layer follows from the top-level module (M1 is L1, M2 is L2, M3 is L3, M4 is L4). M5 to M7 are outside the layers.
- **Module views and runtime view.** All TypeScript modules except M1.8 and M5 execute inside the runtime component C2. M1.8 executes in C1, M5 is C3, and M4.5 is C6.
- **Data model and the other views.** The data model view is related to the module views through the access matrix in Section 4.2, and to the runtime view through the state machines, whose transitions are the connectors' effects listed in Table 36.
- **Runtime view and deployment view.** Every runtime component is allocated to exactly one environment element (Table 40).

**Known inconsistencies.** The following inconsistencies are known, both among the views and between the views and other artifacts:

1. **Unowned entities.** The five reserved entities of packet 3.3-D (`ListingDraft`, `MediaAsset`, `PricingPolicy`, `PriceChange`, `SimulationScenario`) have no owning module in the decomposition view. This is intentional (AA-11) and must be resolved when their modules are added. Version 1.5 resolved it for the five forecasting entities, which M3.14 and M3.15 now own.
2. **Writes from the presentation layer.** Layer rule LC-3 says user-requested writes enter through L2, while the runtime view shows page renders (K1) performing settlement writes. The two views are reconciled by bridge B-2.
3. **Location of the generated client.** It lives physically under `app/`, which corresponds to L1 and L2 in the decomposition view, but belongs logically to L4 (M4.3).
4. **Voice route.** The voice route (M2.6) still sends its requests to C5 itself, outside the L4 adapter of the layered view, although it now takes its time budget from that adapter (D-14).
5. **Older diagrams.** The entity-relationship diagrams in `docs/database/` are older than the data model view (D-15, accepted).

The inconsistency between the schema and the migrations, listed first in earlier versions, was resolved in version 1.3 (D-1).

### 4.2 View-to-View Relations

**Module, layer, runtime component, and node.**

*Table 41: Mapping of modules to layers, runtime components, and deployment nodes.*

| Module | Layer (Section 3.2) | Runtime component (Section 3.4) | Deployment node (Section 3.5) |
|--------|---------------------|---------------------------------|-------------------------------|
| M1.1 to M1.7 and M1.9 Pages and shell | L1 | C2.1 (rendered on the server; the HTML is shown in C1) | N2 (and N1) |
| M1.8 Client components | L1 | C1, after being rendered by C2.1 | N1 |
| M2.1 to M2.3 and M2.8 Server actions | L2 | C2.2 | N2 |
| M2.4 to M2.7 Route handlers | L2 | C2.3 | N2 |
| M3.1 to M3.15 Domain logic | L3 | Inside C2, wherever called from (C2.1, C2.2, C2.3) | N2 |
| M4.1 to M4.4 Infrastructure | L4 | Inside C2 | N2 |
| M4.5 Meal image classifier | L4 | C6 | N2 |
| M5 Scheduler | Outside the layers | C3 | N2 |
| M6 Schema and migrations | Outside the layers | Used at build time by M4.3; applied to C4 by the Prisma command-line tools | N2 and N3 |
| M6 Seed and password migration | Outside the layers | Short-lived Node.js processes run by developers | N2 |
| M7 Build, verification and operations | Outside the layers | Build-time only; the tests run on N2 and N5 | N2 and N5 |

**Modules and data entities.** The access matrix below relates the module views to the data model view. C = create, R = read, U = update, D = delete. Accesses made through another module are attributed to the module that executes the query.

*Table 42: Access matrix (modules × entities).*

| Module | DiningHall | User | AuthSession | Food | Listing | Order | Notification | RescueDestination | RescueDispatch | ListingEvent | EmissionFactor | ImpactRecord | Packet 3.3-D (5 live, 5 reserved) |
|--------|------------|------|-------------|------|---------|-------|--------------|-------------------|----------------|--------------|----------------|--------------|---------------------------|
| M1 Pages | R | R | – | R | R | R | – | – | R | – | – | – | – |
| M2.1 Marketplace actions | R | R | – | R | RU | CRU | C | – | CRU | C | – | – | – |
| M2.2 Authentication actions | – | CR | – | – | – | – | – | – | – | – | – | – | – |
| M2.3 Notification actions | – | – | – | – | – | – | R | – | – | – | – | – | – |
| M2.4 Assistant API | R | – | – | – | – | – | – | – | – | – | – | – | – |
| M2.5 and M2.6 Image and voice APIs | – | – | – | R | – | – | – | – | – | – | – | – | – |
| M2.7 Scheduler API | – | – | – | – | – | – | – | – | – | – | – | – | – |
| M2.8 Forecast actions | U (own hall's opt-in flag) | – | – | – | – | – | – | – | – | – | – | – | – (through M3.14) |
| M3.1 Settlement | R | R | – | R | RU | RU | C | – | – | – | – | – | – |
| M3.2 Automatic pricing | – | – | – | – | RU | R | – | – | – | – | – | – | – |
| M3.4 Dispatch store | – | – | – | – | – | – | – | R | R | R | – | – | – |
| M3.6 Impact sync and report | – | – | – | R | R | R | – | – | – | – | R | CRUD | – |
| M3.7 Order notifications | R | R | – | R | R | R | CU | – | – | – | – | – | – |
| M3.8 Assistant tools | R | – | – | R | R | R | – | – | – | – | – | – | – |
| M3.10 Listing publication | R | – | – | – | CR | – | – | – | – | – | – | – | – |
| M3.11 Pickup reminders | – | – | – | R | R | RU | C | – | – | – | – | – | – |
| M3.12 Data retention | – | – | D | – | – | – | D | – | – | – | – | – | – |
| M3.14 Surplus engine | R | R | – | – | – | – | C | – | – | – | – | – | `DailyProduction` CRU; `SurplusForecast` CR; `ModelVersion` CR; `WeatherObservation` R; `CampaignEvent` R |
| M3.15 Surplus read model | R | – | – | – | R | R (picked-up quantities only) | – | – | – | – | R | – | `DailyProduction` R; `SurplusForecast` R; `ModelVersion` R; `CampaignEvent` R |
| M4.1 Sessions | – | R | CRD | – | – | – | – | – | – | – | – | – | – |
| M6 Seed | CD | CD | D | CD | CD | CD | CD | CD | CD | CD | CD | D (creation through M3.6) | CD (all 10) |
| M6 Password migration | – | RU | – | – | – | – | – | – | – | – | – | – | – |

Reading the matrix:

- Every entity in use has at least one runtime writer, except `Food`, `RescueDestination`, `EmissionFactor`, `WeatherObservation`, and `CampaignEvent`, and except `DiningHall` apart from its opt-in flag (written by M2.8). These are reference or context data with no administration interface (SRS §4.3), so the seed maintains them on behalf of their stewards (Section 3.3.4).
- `ImpactRecord` is written at runtime by M3.6, after each pickup (from M2.1) and on every scheduler tick (from M2.7); D-5 is resolved.
- M2.7 accesses no entity itself: it orchestrates M3.1, M3.2, M3.6, M3.11, M3.12, and M3.14. The pure modules M3.9 and M3.13 access no entity either; M3.9 only builds the filters and hall scopes that M1.1, M1.4, M1.9, M3.7, and M3.8 apply.
- M3.15 reads rescue capacity through M3.4, so those reads are attributed to M3.4. It reads orders only to count picked-up units; no individual order or user leaves it (REQ-FUNC-028 AC6).
- The reserved entities of packet 3.3-D are touched only by the seed. `SurplusForecast` is written only by M3.14.

## 5. Referenced Materials

*Table 43: Referenced materials.*

| Key | Reference |
|-----|-----------|
| Barbacci 2003 | Barbacci, M.; Ellison, R.; Lattanze, A.; Stafford, J.; Weinstock, C.; and Wood, W. *Quality Attribute Workshops (QAWs), Third Edition* (CMU/SEI-2003-TR-016). Pittsburgh, PA: Software Engineering Institute, Carnegie Mellon University, 2003. |
| Bass 2003 | Bass, L.; Clements, P.; and Kazman, R. *Software Architecture in Practice*, second edition. Addison-Wesley, 2003. |
| Clements 2001 | Clements, P.; Kazman, R.; and Klein, M. *Evaluating Software Architectures: Methods and Case Studies*. Addison-Wesley, 2001. |
| Clements 2002 | Clements, P.; Bachmann, F.; Bass, L.; Garlan, D.; Ivers, J.; Little, R.; Nord, R.; and Stafford, J. *Documenting Software Architectures: Views and Beyond*. Addison-Wesley, 2002. |
| Clements 2010 | Clements, P.; Bachmann, F.; Bass, L.; Garlan, D.; Ivers, J.; Little, R.; Merson, P.; Nord, R.; and Stafford, J. *Documenting Software Architectures: Views and Beyond*, second edition. Addison-Wesley, 2010. Source of the decomposition, uses, layered, data model, C&C, and deployment styles used in this SAD. |
| IEEE 1471 | ANSI/IEEE 1471-2000, *IEEE Recommended Practice for Architectural Description of Software-Intensive Systems*, 21 September 2000. Superseded by ISO/IEC/IEEE 42010; cited as the source of the terminology of the Views and Beyond template (Section 1.5). |
| ISO 42010 | ISO/IEC/IEEE 42010:2022, *Software, systems and enterprise — Architecture description*. The current edition; it replaced ISO/IEC/IEEE 42010:2011, which replaced IEEE 1471-2000. This SAD does not claim formal conformance to it (Section 1.5). |
| SEI 2006 | Software Engineering Institute. *"Views and Beyond" Architecture Documentation Template*, 05 February 2006. The template this SAD instantiates. |
| SRS | The Debuggers. *Software Requirements Specification for SecondHelping*, version 1.8, 2026/12/09. `docs/SRS.md`. |
| Review #11 | Team E. *Software Architecture Document Review (SecondHelping SAD)*. GitHub issue `bhsei/26C#11`, 2026-11-27. The review that version 1.3 responds to. |
| README | The Debuggers. *SecondHelping README*: setup, commands, and project structure. `README.md`. |
| TEAM_LOG | The Debuggers. *Team Contributions Log*. `docs/TEAM_LOG.md`. |
| Schema | `prisma/schema.prisma` and `prisma/migrations/`, at the revision baseline of Section 1.1. |
| ERD 2026-10-17 | Entity-relationship diagrams, `docs/database/` (`.png` and `.drawio`). Historical; superseded by Section 3.3. |
| Next.js | Vercel. *Next.js Documentation* (App Router, Server Components, Server Actions, Route Handlers). https://nextjs.org/docs |
| Prisma | Prisma Data. *Prisma Documentation* (schema, migrations, client, transactions). https://www.prisma.io/docs |
| PostgreSQL | PostgreSQL Global Development Group. *PostgreSQL 16 Documentation* (row locking, isolation). https://www.postgresql.org/docs/ |
| Ollama | Ollama. *Ollama documentation and HTTP API* (`/api/chat`, tool calling, structured outputs). https://ollama.com |
| Mermaid | Mermaid. *Mermaid diagram syntax* (flowchart, sequence, state, and entity-relationship diagrams). https://mermaid.js.org |
| PIPL | *Personal Information Protection Law of the People's Republic of China*, effective 1 November 2021. |

## 6. Directory

### 6.1 Index

The index lists the identifiers and names used for architectural elements, relations, and properties, with the section where each is defined and the sections where it is used.

*Table 44: Index of architectural elements, relations, and properties.*

| Name | Kind | Defined in | Used in |
|------|------|------------|---------|
| AA-1 to AA-12 | Architectural approach | 2.2.1 | 2.2.3, 3.1 to 3.5 (architecture background) |
| B-1 to B-3 | Layer bridge | 3.2.5.1 | 3.1.5.2, 4.1 |
| C1 to C6 (and C2.1 to C2.3) | Runtime component | 3.4.5.1 | 3.4.5.2 to 3.4.5.5, 3.5.5.1, 4.2 |
| CON-1 to CON-8 | Constraint | 2.1.2 | 2.2.1, 2.2.3 |
| D-1 to D-15 | Deviation (conformance finding) | 2.2.2 | 2.2.3, 3.1 to 3.5, 4.1 |
| FD-1 to FD-6 | Functional driver | 2.1.3 | 2.2.1 |
| G1 to G5 | Architectural goal | 2.1.2 | 2.2.1 |
| I-1 to I-12 | Data invariant | 3.3.5.1 | 2.2.3, 3.4.5.2 |
| K1 to K7 | Runtime connector | 3.4.5.1 | 3.4.5.2 to 3.4.5.5, 3.5.5.1 |
| L1 to L4 | Layer | 3.2.5.1 | 3.1.5.1, 4.1, 4.2 |
| LC-1 to LC-5 | Layer constraint | 3.2.5.1 | 2.2.2, 4.1 |
| M1 to M7 | Top-level module | 3.1.5.1 | 3.2, 3.4, 4.2 |
| M1.1 to M1.9, M2.1 to M2.8 | Presentation and entry-point modules | 3.1.5.2 | 2.2.2, 2.2.3, 3.2.5.1, 3.4, 4.2 |
| M3.1 to M3.15, M4.1 to M4.5 | Domain and infrastructure modules | 3.1.5.3 | 2.2.2, 2.2.3, 3.2.5.1, 3.4, 4.2 |
| N1 to N4 | Environment element (local deployment) | 3.5.5.1 | 4.2 |
| N5, N6 | Environment element (CI) | 3.5.5.2 | 4.2 |
| P1 to P3 | Deployment profile | 3.5.4 | 2.2.2, 3.5.5.1 |
| QAS-1 to QAS-11 | Quality-attribute scenario | 2.1.3 | 2.2.1, 2.2.2, 3.4 |
| `DiningHall`, `User`, `AuthSession`, `Food`, `Listing`, `Order`, `Notification` | Data entity | 3.3.5.1 | 3.4.5.2, 4.2 |
| `RescueDestination`, `RescueDispatch`, `ListingEvent` | Data entity | 3.3.5.2 | 3.4.5.5, 4.2 |
| `EmissionFactor`, `ImpactRecord` | Data entity | 3.3.5.3 | 2.2.2, 4.2 |
| `DailyProduction`, `SurplusForecast`, `ModelVersion`, `WeatherObservation`, `CampaignEvent` | Data entity (surplus forecasting, live) | 3.3.5.4 | 2.2.1, 2.2.3, 3.3.4, 3.4.5.2, 3.4.5.3, 4.2 |
| `ListingDraft`, `MediaAsset`, `PricingPolicy`, `PriceChange`, `SimulationScenario` | Data entity (forward-provisioned, reserved) | 3.3.5.4 | 2.2.3, 4.1, 4.2 |
| Packets 3.1-A to 3.5-B | View packet | 3.1.2, 3.2.2, 3.3.2, 3.4.2, 3.5.2 | Section 3 |
| *is-part-of* | Relation | 1.5.1, 3.1 | 3.1.5.1 |
| *allowed-to-use*, *uses* | Relation | 1.5.2, 3.2 | 3.2.5.1, 4.1 |
| Association (with cardinality) | Relation | 1.5.3, 3.3 | 3.3.5.1 to 3.3.5.4 |
| *attachment* | Relation | 1.5.4, 3.4 | 3.4.5.1 |
| *allocated-to*, *communicates-via* | Relation | 1.5.5, 3.5 | 3.5.5.1, 4.2 |
| Purity | Module property | 1.5.1 | 3.1.5.3, 3.2.5.1 |
| Runtime status (in use, live, or reserved) | Entity property | 1.5.3 | 3.3.2, 3.3.5.4 |
| Personal-data classification | Entity property | 1.5.3 | 3.3.5.1 |
| Timeout, authentication, failure behavior | Connector properties | 1.5.4 | 3.4.5.1 |

### 6.2 Glossary

*Table 45: Glossary.*

| Term | Definition |
|------|------------|
| Allowed-to-use relation | The relation between layers that states which layer's modules may use which other layer's modules. |
| Baseline forecast | The surplus forecast (`surplus-baseline-v2` since version 1.6): the median leftovers of the same weekday over the previous four weeks, with the lowest and highest of those weeks as its range. A statistical method, not a trained model (M3.13). |
| Bridge (layer bridge) | A documented use that skips a layer, for example a page that queries the database directly. |
| Campus administrator | A user with the role `ADMIN`. Sees the read-only campus dashboard of every dining hall, and no individual orders; changes nothing. |
| Closing bag | A discounted offer of surplus food published by a dining hall near closing time. |
| Compare-and-set (conditional update) | A database update whose `WHERE` clause restates the expected current state. Success is judged from the number of rows affected, which makes concurrent and repeated transitions safe. |
| Component | A runtime element: a process, service, or subprocess (Section 3.4). |
| Connector | A runtime interaction mechanism between components, such as an HTTP request, SQL over TCP, or a process invocation. |
| Deployment profile | A set of network and operating rules for one kind of deployment: developer-local (P1), course demonstration (P2), or shared campus deployment (P3, out of scope) (Section 3.5.4). |
| Dining hall | A campus food-service location; the scope of its staff members, listings, and reports. |
| Element catalog | The part of a view packet that details its elements, relations, interfaces, behavior, and constraints. |
| Emission factor | A per-kilogram conversion from diverted food to avoided CO₂e, saved water, and saved land, for one food category and validity date. |
| Exactly-once delivery | A notification is created if and only if the state change that causes it happens, once. Achieved by writing the notification in the same database transaction as the change. |
| Forward-provisioned entity | A table defined in the schema for a planned capability. A *reserved* one has no runtime reader or writer yet; since version 1.5, five of them are *live* (packet 3.3-D). |
| Functional core | The pure rule modules (M3.3, M3.5, M3.9, and M3.13), which perform no I/O and can therefore be unit-tested deterministically. |
| Guest | An unauthenticated visitor who can browse the overview and the listings. |
| Impact record | A derived row holding one picked-up order's impact metrics, their bases, and their assumptions, under one method version. |
| Lazy settlement | Running the idempotent settlement routine at the start of page renders and actions, in addition to the periodic scheduler. |
| Listing | A meal offer with prices, discount, quantity, pickup window, and status, referencing a catalog food. |
| Listing event | An append-only audit record attached to a listing, used by rescue routing. |
| Meal service | LUNCH or DINNER: the unit of service a production log entry and a forecast refer to (`MealService`). |
| Metric basis | Whether an impact metric is MEASURED, ESTIMATED, or UNAVAILABLE. |
| Module | A unit of implementation with an assigned responsibility (Section 3.1). |
| Order | The reservation of one unit of a listing, with a price snapshot and payment, refund, pickup, and reminder state. |
| Payment hold | The 10-minute period during which an unpaid order keeps one unit reserved. |
| Pickup code | A unique code in the format `XXXX-XXXX-XX`, issued when payment is confirmed and checked by staff at pickup. |
| Pickup window | The period during which a listing's food can be collected. |
| Price snapshot | The price, discount, fee, and pickup-window fields copied from a listing into an order at reservation time. |
| Production log | One dining hall's record, per day, meal service, and food category, of the meals prepared, sold, and left over (`DailyProduction`), entered by its staff (REQ-FUNC-027). |
| React Server Component (RSC) | A React component that renders on the server and can read data directly. |
| Reference-data steward | The business owner who is accountable for the accuracy of a reference data set (food catalog, allergens, dining halls, rescue destinations, emission factors) and approves changes to it (Section 3.3.4). |
| Rescue destination | A configured recovery or disposal pathway (pantry, shelter, staff kitchen, compost, or other) with a capacity. |
| Rescue dispatch | A routed batch of unsold food from a dining hall to a rescue destination. |
| Rescue partner | An external organization or unit that receives routed food: a food pantry, a shelter, the staff kitchen, or the compost operator. It has no access to the system. |
| Retention schedule | The rule that says how long each kind of personal data is kept and what happens to it afterwards (Table 30). |
| Route handler | A Next.js HTTP endpoint under `app/api/`. |
| Safe holding time | 120 minutes after the end of the pickup window. After it, food is routed only to disposal pathways. |
| Server action | A Next.js server function invoked from a form as an RPC over HTTP POST. |
| Settlement | Expiring listings and moving outstanding orders to EXPIRED or CANCELLED, with refunds and stock release as appropriate. |
| Software architecture | The structure or structures of the system, which comprise software elements, the externally visible properties of those elements, and the relationships among them [Bass 2003]. |
| Staff member | A user with the role `SUPERVISOR`, assigned to a dining hall. Staff members also keep their hall's production log and decide whether it uses surplus forecasting. |
| Student | A user with the role `STUDENT`, who reserves and collects meals. |
| Surplus forecast | The expected leftover meals of one dining hall, day, meal service, and food category, with a range, kilograms, risk, and a suggested preparation reduction. Advisory: staff decide (REQ-FUNC-021). |
| Time budget | The maximum time an AI request may take, 55 s, after which the server answers with a fallback (Section 3.4.5.4). Speech recognition is capped more tightly, at 30 s. |
| Tool calling | The pattern in which the language model asks the server to run a bounded function and receives its result. |
| View | A representation of a whole system from the perspective of a related set of concerns [IEEE 1471]. A view conforms to a viewpoint. |
| View packet | The smallest package of architectural documentation that could usefully be given to a stakeholder. The documentation of a view consists of one or more view packets. |
| Viewpoint | A specification of the conventions for constructing and using a view: its concerns, element and relation types, notations, and analysis techniques [IEEE 1471]. |

### 6.3 Acronym List

*Table 46: Acronyms.*

| Acronym | Meaning |
|---------|---------|
| AI | Artificial Intelligence |
| API | Application Programming Interface |
| ASR | Automatic Speech Recognition |
| ATAM | Architecture Tradeoff Analysis Method |
| C&C | Component-and-Connector |
| CI | Continuous Integration |
| CO₂e | Carbon-dioxide equivalent |
| CRUD | Create, Read, Update, Delete |
| ER | Entity-Relationship |
| FK | Foreign Key |
| GPU | Graphics Processing Unit |
| HTML | HyperText Markup Language |
| HTTP(S) | HyperText Transfer Protocol (Secure) |
| IEEE | Institute of Electrical and Electronics Engineers |
| JSON | JavaScript Object Notation |
| LLM | Large Language Model |
| MIME | Multipurpose Internet Mail Extensions (media type) |
| NFR | Non-Functional Requirement |
| ORM | Object-Relational Mapping |
| PIPL | Personal Information Protection Law (of the PRC) |
| PK | Primary Key |
| QAS | Quality-Attribute Scenario |
| QAW | Quality Attribute Workshop |
| RAM | Random-Access Memory |
| RPC | Remote Procedure Call |
| RSC | React Server Component |
| SAD | Software Architecture Document |
| SEI | Software Engineering Institute |
| SQL | Structured Query Language |
| SRS | Software Requirements Specification |
| TCP | Transmission Control Protocol |
| TLS | Transport Layer Security |
| UI | User Interface |
| UK | Unique Key (in entity-relationship diagrams) |
| UML | Unified Modeling Language |
| URL | Uniform Resource Locator |
| UTC | Coordinated Universal Time |
| VLM | Vision-Language Model |
| VPN | Virtual Private Network |
| WAV | Waveform Audio File Format |

## Appendix A: Configuration Parameters and Business-Rule Constants

This appendix lists the variability mechanisms referred to throughout Section 3. Section 1.8 requires it to be updated whenever a parameter or constant changes.

### A.1 Configuration Parameters

*Table 47: Environment variables.*

| Variable | Read by | Default | Purpose |
|----------|---------|---------|---------|
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Docker container N3 (through `env_file`) and its health check | Example values in `.env.example` | Database bootstrap credentials |
| `POSTGRES_PORT` | `docker-compose.yml` (host port mapping) | `5432` | Host port of PostgreSQL |
| `POSTGRES_BIND_ADDRESS` | `docker-compose.yml` (host port mapping) | `127.0.0.1` | Interface on which the database port is published. Change it only behind a firewall (Section 3.5.4) |
| `DATABASE_URL` | M4.3 (`lib/prisma.ts`), `prisma7.config.ts` (command-line tools), seed, password migration | None (required) | Connection string |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Nothing | Example values | Present in `.env.example` but unused. Candidates for removal |
| `OLLAMA_BASE_URL` | M4.4, M2.6, and M4.5 (inherited from the environment) | `http://localhost:11434` | Location of C5. A remote host only under the rules of Section 3.5.4 |
| `OLLAMA_MODEL` | M4.4 (chat) and M2.6 (field extraction) | `qwen2:7b` | Text model with tool support |
| `OLLAMA_VISION_MODEL` | M4.5 | `qwen2.5vl:3b` | Vision model for meal matching |
| `OLLAMA_ASR_MODEL` | M2.6 | `frozenlab/qwen3-asr:0.6b` | Speech-recognition model |
| `PYTHON_PATH` | M2.5 | `python` on Windows, otherwise `python3` | Python executable for C6 |
| `CRON_SECRET` | M2.7 and M5 | None. When unset, the endpoint rejects every call | Shared secret for the scheduler endpoint; at least 32 random bytes |
| `APP_BASE_URL` | M5 (`cron.js`) | `http://localhost:3000` | Where the scheduler reaches C2 |
| `E2E_BASE_URL` | `tests/e2e` (tests only) | `http://127.0.0.1:3000` | Where the HTTP smoke tests reach the application |
| `NODE_ENV` | M4.1 (`Secure` cookie flag) and M4.3 (development-time client caching) | Set by Next.js | Development or production behavior |

### A.2 Business-Rule and Operational Constants

*Table 48: Business-rule and operational constants.*

| Area | Constant and value | Location | Requirement |
|------|--------------------|----------|-------------|
| Fees | `PLATFORM_FEE_CENTS = 25`, `SERVICE_FEE_CENTS = 25` (¥0.25 each, refunded) | `app/actions.ts` | REQ-FUNC-006 AC3 |
| Payment hold | 10 minutes (`PAYMENT_HOLD_MS`; repeated as a literal in `lib/order-lifecycle.ts`, D-14) | `app/actions.ts`, `lib/order-lifecycle.ts` | REQ-FUNC-010 AC9, 011 AC6 |
| Reservation limits | 1 unit per order; at most 2 open orders per student per listing | `app/actions.ts` | REQ-FUNC-010 AC10 |
| Pickup code | 10 characters from `23456789ABCDEFGHJKMNPQRSTVWXYZ`, formatted `XXXX-XXXX-XX`, cryptographically random | `app/actions.ts` | REQ-FUNC-013 |
| Sessions | `SESSION_DAYS = 7`; cookie `secondhelping_session` (HTTP-only, `SameSite=Lax`) | `lib/auth.ts` | REQ-FUNC-004 |
| Passwords | scrypt with a 16-byte salt and a 64-byte key; minimum length 8 | `lib/password.ts`, `app/auth-actions.ts` | REQ-FUNC-002; CON-3 |
| Automatic pricing | `AUTO_PRICING_MAX_DISCOUNT_RATE = 80`; review interval 10 minutes; recent-demand window 20 minutes; step 5 points; weak demand = fewer than max(1, ⌈0.2 × quantity⌉) paid units; mid-window rule: elapsed ≥ 40%, stock ≥ 40%, sell-through < 0.6 × elapsed; late rule: ≤ 15 minutes left, stock ≥ 20%, sell-through < 80%. A listing published with automatic pricing must start at a discount of 80% or less | `lib/dynamic-pricing.ts`, `app/actions.ts` | REQ-FUNC-026 |
| Rescue routing | `DEFAULT_UNIT_WEIGHT_KG = 0.45`; `SAFE_HOLDING_MINUTES = 120`; `RESCUE_LOOKBACK_HOURS = 6`; `APPROVAL_KG_THRESHOLD = 8`; minimum handoff time 45 minutes for a pantry or shelter, 20 for the staff kitchen, 0 for compost or other; human-facing destinations need approval below 60 minutes; priority pantry, shelter, staff kitchen, compost, other; capacity window 24 hours | `lib/rescue-routing.ts`, `lib/rescue-dispatch.ts` | REQ-FUNC-024 |
| Impact estimation | `METHOD_VERSION = "impact-v1.0"`; fallback category `MIXED_FOOD` (fallback off by default); 0.45 kg inferred portion weight when only a forecast is available | `lib/estimator.ts` | REQ-FUNC-025 |
| AI time budget | `AI_REQUEST_BUDGET_MS = 55000` (55 s per chat, image, or voice request); speech recognition in the voice request is capped at `ASR_TIMEOUT_MS = 30000`; the client components stop waiting after 65 s | `lib/ollama.ts`, `app/api/voice-listing-assistant/route.ts`; the three AI components | REQ-NFR-02, 03, 09 |
| Assistant | At most 12 messages; at most 2000 characters per message; at most 5 tool rounds, sharing the time budget; at most 12 listings and 8 orders per tool result | `app/api/chat/route.ts`, `lib/ollama.ts`, `lib/chat-tools.ts` | REQ-FUNC-019 |
| Image matching | At most 10 MiB; JPEG, PNG, WebP, or GIF; model call at most 45 s (`--timeout`), process killed at 55 s; image resized to at most 1024 × 1024, JPEG quality 80; temperature 0; at most 16 output tokens; model kept loaded for 10 minutes | `app/api/food-image-match/route.ts`, `app/scripts/classify_meal.py` | REQ-FUNC-020; REQ-NFR-03 |
| Voice input | At most 16 MiB; WAV mono 16 kHz 16-bit, at most 60 s; speech recognition capped at 30 s and answering HTTP 504 with the time-limit message; transcription and extraction share the 55 s time budget; temperature 0; quantity at most 100 000; price at most 100 000 000 cents | `app/api/voice-listing-assistant/route.ts`, `app/components/VoiceListingAssistant.tsx` | REQ-FUNC-020; REQ-NFR-09 |
| Scheduler and reminders | Tick every 60 s, skipped while the previous tick is pending; 5-minute request timeout; opening reminder 10 minutes before the window opens; closing reminder 30 minutes before it closes | `cron.js`, `lib/reminders.ts` | REQ-FUNC-018; REQ-NFR-04 |
| Retention | Sessions: 7 days, deleted once expired; notifications: 90 days (`NOTIFICATION_RETENTION_DAYS`) | `lib/auth.ts`, `lib/retention.ts` | SRS §3.4 |
| Surplus forecast | Model `surplus-baseline-v2`, label `v2.0`, method `seasonal-moving-median` (median of the history, also for the expected prepared meals); `HISTORY_WEEKS = 4`; `MIN_HISTORY_WEEKS = 2`; range = lowest to highest of the history; preparation suggestion = the lowest; risk HIGH when expected leftovers are ≥ 20% of expected prepared meals (`HIGH_RISK_SHARE = 0.2`) and ≥ 10 meals (`MIN_ALERT_MEALS = 10`), MEDIUM when ≥ 10% (`MEDIUM_RISK_SHARE = 0.1`), otherwise LOW; kilograms per meal from the weighed leftovers of the history, else `DEFAULT_UNIT_WEIGHT_KG = 0.45`; today and tomorrow generated on each tick; alerts only for tomorrow's HIGH-risk series; latest weather observation of the last 2 days linked as context; `CAMPUS_TIME_ZONE = "Asia/Shanghai"`; evaluation over the last `EVALUATION_DAYS = 28` days against the seasonal naive forecast (same weekday last week) | `lib/surplus-forecast.ts`, `lib/surplus-engine.ts`, `lib/surplus-dashboard.ts` | REQ-FUNC-021, 028 |
| Production log | Entries for today or the 13 days before it (`PRODUCTION_LOG_WINDOW_DAYS = 14`); prepared meals 1 to 5000; sold meals at most prepared; leftovers blank (then prepared − sold) or with sold + leftovers ≤ prepared; leftover weight optional, 0 to 2 kg per leftover meal (and 0 when nothing is left over); meal service LUNCH or DINNER | `lib/surplus-forecast.ts` (`parseProductionEntry`) | REQ-FUNC-027 |
| Reporting period | "This term" = from the first day of the month four months before the current month | `app/merchant/page.tsx` | REQ-FUNC-015 AC3 |
