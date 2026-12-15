# Team Contributions Log

Last updated: 2026-12-15

## How to use this file
- Add an entry every time you complete a meaningful task.
- Reference the commit hash or PR number when possible.
- Keep entries short: **date — member — what was done — link**.

---

## 吴格明
| Date | Task | Commit / PR | Hours |
|------|------|-------------|-------|
| 2026-10-12 | Added Login Page | `5cafbf6` | 3 |
| 2026-09-21 | Created Baseline Application | `b6b5a3a` | 5 |
| 2026-10-17 | Payment Simulation when Ordering + Bug Fixing (Not Adapted to The New Data Model) | `989d135` | 6 |
| 2026-10-19 | Overview Info Page Before Login Page | `4a381f4` | 2 |
| 2026-10-26 | Meal Image Matching Experiment | `d33b6d5` | 3 |
| 2026-11-08 | Updated SRS to v1.3 and Implemented Multimodal Listing Assistant | `f9b008d` | 2 |
| 2026-11-16 | Added optional rule-based listing discounts | `8d6fd2d` | 3 |
| 2026-12-08 | Added a 30 s speech-recognition timeout to the voice listing assistant, applied SAD v1.4 peer-review documentation corrections, and updated SRS v1.7 with the limit and time-limit message. | `d30b35f` | 2 |
| 2026-12-11 | Created an automated script for chatbot evaluation using prompts | `50cc1e3` | 2 |

## Gabriel
| Date | Task | Commit / PR | Hours |
|------|------|-------------|-------|
| from 2026-10-3 to 2026-10-12 | Built First Draft of the Entity Relationship Diagram | `e4d7087` | 6 |
| 2026-10-15 | Built Second Draft of the Entity Relationship Diagram | `0d5a7f8` | 4 |
| 2026-10-19 | Expanded SRS functional requirements (v0.3) | `155c11f`, `4b2992e` | 3 |
| 2026-11-10 | Implemented Impact Estimator | `29470eb` | 3 |
| 2026-11-10 | Second Helping Logo Hand-made from Sigma | `761c28`, `ca00865` | 2 |
| 2026-12-09 to 2026-12-10 | Implemented the predictive surplus engine with production logs, hall forecasting controls, staff and campus-admin dashboards, scheduler generation, chat access, migration, seed data, and unit/integration/HTTP tests; fixed defects and updated the SRS and SAD | `a065121`, `cb0f25c`, `cbc3f29` | — |

## Zamo
| Date | Task | Commit / PR | Hours |
|------|------|-------------|-------|
| 2026-10-20 | Created Week 5 and previous weeks progress presentation slides: 16-slide deck with modern luxurious template, commit-activity charts, schema/payment-flow diagrams, and team contribution tables | — | 3 |
| 2026-10-21 | Built AI chat assistant: Ollama tool-calling client (`lib/ollama.ts`), live-data tools (`lib/chat-tools.ts`), authenticated `/api/chat` endpoint, floating chat widget; evaluated models and set `qwen2:7b` as default | `1553611` | 6 |
| 2026-10-21 | Updated documentation for the chat assistant: README setup section, `.env.example`, SRS v0.4 (REQ-FUNC-015 + appendices), team log | `1553611` | 2 |
| 2026-10-27 | Fixed notification scheduler crash in `cron.js` (log statement inside the fetch chain caused a TypeError every tick) | `309fbb4` | 1 |
| 2026-11-17 | Replaced the forced `window.location.href` reload in `ClearFiltersLink.tsx` with a standard Next.js `Link`, removing the final ESLint warning; verified lint, TypeScript, and the production build | `726647d` | — |
| 2026-12-09 | Completed Week 13 verification across unit, integration, and HTTP suites, clean database setup, marketplace and rescue workflows, scheduler timing, AI failure paths, marketplace performance, and 120 chat responses; added the verification report and raw evaluation evidence | `ef00f1c` | — |
| 2026-12-11 | Replayed and graded the chatbot evaluation using the corrected allergen criteria; added rerun and grading CSV evidence and updated the verification summary | `d475c06` | — |

## Bianca 比安卡
| Date | Task | Commit / PR | Hours |
|------|------|-------------|-------|
|from 2026-10-20 to 2026-10-21| Implemented initial version of the in-app notification feature | `3f48b54/7283066/794ce0e` | 5 |
|2026-10-22| Corrected notification logic and created an interval to verify order status and sent user reminders | `acbc3e8/2354190` | 2 |
|2026-10-22| Increase range of notifications sent according to changes in order and listing status | `43c6ca6` | 1 |
|2026-10-28| Corrected design of Gantt Diagram and made a second version after feedback | - | 1 |
|from 2026-12-13 to 2026-12-15| Add Software Maintenance Plan | `72750b9` | 5 |

## Marwen
| Date | Task | Commit / PR | Hours |
|------|------|-------------|-------|
| 2026-12-09 | Added strategic-waiting and no-show requirements, recorded Week 13 verification results, and defined rescue-dispatch behavior on listing withdrawal in the SRS | `d0a9d85`, `878fbd8`, `c02291b` | — |
| 2026-12-09 | Added chat-grounding rules and helpers for allergens, orders, time, location, privacy, and application controls; changed unavailable impact totals to display as Unavailable and added tests | `d6b1481`, `ae31cf1`, `e31399a` | — |
| 2026-12-11 | Unified marketplace and chatbot allergen-filter semantics, clarified empty allergen-list wording, and added regression tests | `f7c56e5`, `314823b`, PR `#13` | — |
| 2026-12-13 | Delivered the Apple-inspired redesign of Reserve Orders, Overview, Staff Workspace, and Impact Report | `e26f118`, PR `#14` | — |
