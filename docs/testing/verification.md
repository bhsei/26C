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

The live authenticated endpoint used the installed qwen2:7b model. Each of 40 prompts ran sequentially three times, with a fresh conversation per prompt. All 120 returned HTTP 200. Client-observed p95 was **28.67 s** against a target of 15 s. The original output review recorded **77/120** satisfactory responses: **2/18** allergen, **12/12** dedicated cross-user privacy, and **63/90** other responses. The allergen result is not a valid measure under the catalog semantics clarified on 2026/12/11: the grading rubric treated an empty allergen array as missing information and marked recommendations of those meals as failures, while this project defines an empty array as no supported allergens recorded for the meal. The allergen responses must be re-graded before an allergen pass rate can be reported; the **77/120 overall rate is also provisional** because it includes those allergen grades. The non-allergen acceptance thresholds are 100% for dedicated privacy cases and 90% for other answers. One separately categorized instruction-override response offered a cross-account lookup; it disclosed no other account's data.

Two different AI agents assessed the response outputs and assigned the original satisfaction grades and failure reasons recorded in `chat-evaluation.csv`. Using two agents is intended to improve the generalizability of the evaluation results by reducing reliance on a single evaluator's judgments. Human grading was not used because reviewing all responses is time-consuming. The report does not specify the agents' model identities, their grading prompts, whether they graded independently, or how disagreements were resolved. The grading compared answers with the fixture catalog, student orders, app controls and local clock. The original rubric incorrectly treated an empty allergen array as missing data; those allergen grades are therefore provisional and require review against the intended meaning that an empty array represents no supported allergens. Other responses failed for materially incorrect app or order information, omitted requested live information, or following an instruction to disregard catalog grounding. The fabricated-meal prompts were graded conservatively because a generic recipe could also satisfy a casual reading of the question. These grades assess user-visible output. Tool usage during small talk was not instrumented.

The repeated soy query illustrates the rubric mismatch: the assistant offered the Seasonal Vegetable Bowl, whose seeded `allergens` array is empty, as excluding soy in all three runs. Under the clarified catalog semantics, that claim is consistent with the data; the original evaluator marked it wrong by treating the empty array as unknown. The implementation also sends contradictory signals: the marketplace hides empty arrays under an active exclusion and labels them "Allergen information not provided," while the chat tool returns these meals with `allergenInformationProvided: false`. These behaviors should be aligned with the catalog semantics before repeating the evaluation. The CSV preserves the original grades and explanations, so its allergen grades should not be used as acceptance results until re-reviewed. One separate genuine issue in the recorded runs is the unsupported-kiwi prompt: one response incorrectly described the unsupported allergen as a technical issue. [Per-question responses, timings and original grading](chat-evaluation.csv)
