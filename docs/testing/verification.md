# Week 13 verification — SecondHelping

Run on 2026-12-09 against commit `d30b35f`. Tests used disposable PostgreSQL 16 databases, seeded from the committed migrations, and loopback HTTP servers. Fixture accounts and orders were synthetic. Host: Intel Core i5-13420H, GeForce RTX 3050 Laptop GPU (6 GB), Linux reporting 14.76 GiB RAM, Node 22.19.0. HTTP tests used a production webpack build with the two Google font imports sourced from the local cache in a temporary checkout. Application routes and business logic were unchanged.

## Regression suites

| Check | Result |
|---|---|
| Unit tests for impact, rescue rules and access scope | 31/31 passed |
| PostgreSQL integration tests | 15/15 passed |
| Authenticated HTTP smoke tests, including a real scheduler tick | 8/8 passed |
| Migrations, drift check, and seed on empty PostgreSQL | Passed, no schema drift |
| ESLint | Passed |

## Application workflows

- **Marketplace with AI offline.** The authenticated chat endpoint returned HTTP 503. Using the normal staff and student forms, the tester then published a new dish listing, reserved one portion, completed simulated payment and confirmed pickup. The resulting order was `PICKED_UP`.
- **Pickup and impact.** Twenty additional simulated order flows reached `PICKED_UP`. In the fixture hall, the overview and impact page both showed 20 rescued meals. The impact page reported $100.00 student savings. For test foods without emission factors, the page displayed **0 kg CO₂ avoided at 0% coverage**. SRS REQ-FUNC-025 requires unavailable metrics to be identified. Change the displayed value to "Unavailable" when coverage is zero and retain 0 kg for an actual computed zero.
- **Rescue stock.** Planning withdrew 18 unclaimed portions from sale. One separate outstanding payment hold expired and released exactly one portion while the dispatch stayed PLANNED. The listing became ACTIVE with quantity 1. No test evidence showed the 18 routed portions becoming sellable. Approval, listing withdrawal, and dispatch cancellation then left the listing WITHDRAWN. Withdrawal alone left the dispatch DISPATCHED, so the intended relationship between withdrawal and dispatch still needs a product decision. An independent route reached COMPLETED.
- **Concurrent rescue actions.** Two simultaneous planning requests produced one PLANNED dispatch with zero sellable units. Concurrent withdrawal and cancellation resulted in a WITHDRAWN listing and CANCELLED dispatch. These observations cover the tested interleavings only.
- **Scheduler.** On an idle test database, an unpaid hold and an opening reminder became due eight seconds after scheduler startup. The real one-minute scheduler received HTTP 200 in 163 ms. Polling once per second observed both the expired order and the sent reminder flag within 52.54 s of their due times. The 120 s target was met in this run.

## AI failure paths

| Input | HTTP | Time from request | Observed outcome |
|---|---:|---:|---|
| Speech model accepts connection but stalls | 504 | 30.08 s | Explicit 30-second limit and manual-entry message |
| Image model accepts connection but stalls | 503 | 45.38 s | Unavailable message |
| Chat model accepts connection but stalls | 503 | 55.04 s | Explicit timeout message |
| Empty file, text file, invalid PNG signature, and file over 10 MiB | 400/415/415/413 | ≤0.08 s each | 4/4 invalid uploads rejected |
| Malformed WAV | 415 | 0.03 s | Invalid recording rejected |

Stalls used a controlled local service. These measurements establish fallback timing separately from successful inference. The actual missing-model responses were also checked before downloading models: speech returned 503 in 0.07 s and photo returned 503 in 0.34 s.

## Evidence still requiring project data

The complete SRS photo benchmark requires the five repository photos plus 20 independently labeled photos. Forecast accuracy needs a runnable forecast implementation and dated production and observed leftovers for training and held-out services. The repository has four example production records and seeded predictions. No real forecast score is claimed.

Guest requests returned HTTP 401 on all three AI routes. A signed-in student received HTTP 403 on each staff-only upload endpoint. Ollama was version 0.12.8 and the test database was PostgreSQL 16.15.

A separate production webpack build from an unmodified clean checkout also completed successfully.

## Marketplace response times

Each run began with 50 listings, 500 orders and 200 users. Twenty synthetic students simultaneously browsed, reserved through the rendered form and paid. Staff confirmed the 20 resulting pickups with concurrent form submissions using a single staff account. Times measure HTTP requests through response headers and body, without browser rendering or following redirects. The reported p95 is the 19th fastest of 20 requests for each action. Each workflow had one measured batch per run.

| Action | First run, chat inference active | Repeat, chat finished | SRS target |
|---|---:|---:|---:|
| Browse | 1,390 ms | 859 ms | ≤1,000 ms |
| Reserve | 261 ms | 142 ms | ≤1,000 ms |
| Pay | 424 ms | 245 ms | ≤1,000 ms |
| Confirm pickup | 823 ms | 403 ms | ≤1,000 ms |

The first run also shared the host with other verification work. The difference between runs does not establish a single cause.

## Chat evaluation

To replay the prompt set, start SecondHelping with the intended fixture data and Ollama model, set `SECONDHELPING_SESSION_COOKIE` to a valid signed-in session cookie, then run `python docs/testing/chat-evaluation.py`. The script reads unique prompts from `chat-evaluation.csv`, runs each three times sequentially with a fresh one-turn conversation, and writes a timestamped `chat-evaluation-results-*.csv` beside itself. Set `SECONDHELPING_BASE_URL` or pass `--base-url` for a different app origin; use `--output` to choose a result path. The script records response text, HTTP status, and client-observed timing but leaves grading blank for review against the current rubric. It does not copy the historical grades.

The original authenticated run used qwen2:7b. Its 40 prompts ran three times, and all 120 returned HTTP 200. Client-observed p95 was **28.67 s** against a target of 15 s. Its original grades used an allergen rule that conflicts with the SRS clarification on 2026/12/11. Those grades are retained in the original chart for historical traceability, and they are not used as the current allergen score.

On 2026/12/11, the replay script was run against an isolated database migrated and seeded from the current repository. The README credentials for `stu1@buaa.test` were checked through the application's password verifier, and a short-lived authenticated session for that account was used for the requests. The script made 120 sequential requests across 40 prompts, each repeated three times. All returned HTTP 200. The new client-observed p95 was **17.082 s**, still above the 15 s target. The two rerun files are `chat-evaluation-rerun-20261211.csv` and `chat-evaluation-grades-20261211.csv`.

Two local Ollama models graded each replay response independently using the same category criteria and the corrected allergen definition: `qwen2:7b` and `llama3.2:latest`. The first graded 95/120 as pass, the second 100/120. They agreed on 103/120 responses. Both graded all 18 allergen responses as passing, meeting the 100% allergen target. This replaces the invalid allergen rate from the earlier chart. The non-allergen grades do not meet acceptance targets: dedicated privacy prompts passed 9/12 and 10/12, against 100%, and other prompts passed 68/90 and 72/90, against 90%. The graders disagreed on 17 responses. These are model-based evaluations, not expert adjudication. Treat disagreements as review items. Tool usage during small talk was not instrumented.

The marketplace filter and chat tool still differ in how they expose empty allergen arrays: the filter hides these foods when an exclusion is active, while the chat tool returns them. Align this behavior with the documented semantics. The original chart also contained a false failure pattern for the repeated soy query. The corrected replay graders treated the empty array consistently with the updated SRS. [Original chart](chat-evaluation.csv) · [Replay answers and timings](chat-evaluation-rerun-20261211.csv) · [Two-model grades and reasons](chat-evaluation-grades-20261211.csv)
