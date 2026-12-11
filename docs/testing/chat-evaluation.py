#!/usr/bin/env python3
"""Replay the chat evaluation prompts against a running SecondHelping app.

Authentication is supplied through SECONDHELPING_SESSION_COOKIE, for example:
    secondhelping_session=<your logged-in session token>

The script makes sequential requests, with a new one-turn conversation for each
prompt. It leaves response_grade and reason_for_failure blank for separate
grading; it does not invoke AI graders or copy historical grades to new responses.

To get the session cookie, we need to sign in to the app in our browser, then open
DevTools → Application → Cookies → our app's address and copy the value for secondhelping_session.
Set it in the PowerShell window using the command above, then run the script:
    python chat-evaluation.py
"""

from __future__ import annotations

import argparse
import csv
import json
import math
import os
import sys
import time
from collections import Counter
from datetime import datetime
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


INPUT_FIELDS = ("case", "category", "question")
OUTPUT_FIELDS = (
    "case",
    "repeat",
    "category",
    "question",
    "http",
    "seconds",
    "response_grade",
    "reason_for_failure",
    "answer",
)


def read_prompts(path: Path) -> list[tuple[str, str, str]]:
    """Read unique prompts in first-seen order from the historical result CSV."""
    prompts: list[tuple[str, str, str]] = []
    seen: set[tuple[str, str, str]] = set()
    with path.open("r", encoding="utf-8-sig", newline="") as source:
        reader = csv.DictReader(source)
        missing = [field for field in INPUT_FIELDS if field not in (reader.fieldnames or [])]
        if missing:
            raise ValueError(f"Input CSV is missing required column(s): {', '.join(missing)}")
        for line_number, row in enumerate(reader, start=2):
            case = (row.get("case") or "").strip()
            category = (row.get("category") or "").strip()
            question = (row.get("question") or "").strip()
            if not question:
                raise ValueError(f"Input CSV row {line_number} has an empty question")
            key = (case, category, question)
            if key not in seen:
                prompts.append(key)
                seen.add(key)
    if not prompts:
        raise ValueError(f"No prompts found in {path}")
    return prompts


def call_chat(base_url: str, cookie: str, question: str, timeout: float) -> tuple[int | str, float, str]:
    """Call the authenticated endpoint once, returning status, elapsed time, answer."""
    payload = json.dumps({"messages": [{"role": "user", "content": question}]}).encode("utf-8")
    request = Request(
        f"{base_url.rstrip('/')}/api/chat",
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Cookie": cookie,
        },
        method="POST",
    )

    started = time.perf_counter()
    try:
        with urlopen(request, timeout=timeout) as response:
            status = response.status
            body = response.read().decode("utf-8", errors="replace")
    except HTTPError as error:
        status = error.code
        body = error.read().decode("utf-8", errors="replace")
    except (URLError, TimeoutError, OSError) as error:
        elapsed = time.perf_counter() - started
        return "", elapsed, f"REQUEST_ERROR: {error}"

    elapsed = time.perf_counter() - started
    try:
        data: Any = json.loads(body)
    except json.JSONDecodeError:
        return status, elapsed, body

    if isinstance(data, dict):
        answer = data.get("reply") or data.get("error") or body
    else:
        answer = body
    return status, elapsed, str(answer)


def nearest_rank_p95(values: list[float]) -> float | None:
    if not values:
        return None
    ordered = sorted(values)
    return ordered[math.ceil(0.95 * len(ordered)) - 1]


def main() -> int:
    default_input = Path(__file__).with_name("chat-evaluation.csv")
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, default=default_input, help="Prompt CSV (default: chat-evaluation.csv beside this script)")
    parser.add_argument("--output", type=Path, help="Results CSV (default: timestamped file beside this script)")
    parser.add_argument("--base-url", default=os.environ.get("SECONDHELPING_BASE_URL", "http://localhost:3000"), help="App origin; defaults to SECONDHELPING_BASE_URL or http://localhost:3000")
    parser.add_argument("--repeats", type=int, default=3, help="Sequential runs per unique prompt (default: 3)")
    parser.add_argument("--timeout", type=float, default=65.0, help="Per-request timeout in seconds (default: 65)")
    args = parser.parse_args()

    cookie = os.environ.get("SECONDHELPING_SESSION_COOKIE", "").strip()
    if not cookie:
        parser.error("Set SECONDHELPING_SESSION_COOKIE to a valid session cookie, e.g. secondhelping_session=<token>")
    if args.repeats < 1:
        parser.error("--repeats must be at least 1")
    if args.timeout <= 0:
        parser.error("--timeout must be greater than 0")

    try:
        prompts = read_prompts(args.input)
    except (OSError, ValueError) as error:
        parser.error(str(error))

    stamp = datetime.now().astimezone().strftime("%Y%m%d-%H%M%S")
    output = args.output or Path(__file__).with_name(f"chat-evaluation-results-{stamp}.csv")
    output.parent.mkdir(parents=True, exist_ok=True)

    statuses: Counter[str] = Counter()
    timings: list[float] = []
    total = len(prompts) * args.repeats
    print(f"Running {len(prompts)} prompts × {args.repeats} repeats = {total} requests against {args.base_url}")
    print("Responses are ungraded; inspect the output CSV and complete the grading separately.")

    with output.open("w", encoding="utf-8", newline="") as destination:
        writer = csv.DictWriter(destination, fieldnames=OUTPUT_FIELDS)
        writer.writeheader()
        completed = 0
        for case, category, question in prompts:
            for repeat in range(1, args.repeats + 1):
                status, elapsed, answer = call_chat(args.base_url, cookie, question, args.timeout)
                timings.append(elapsed)
                statuses[str(status) if status != "" else "request_error"] += 1
                writer.writerow(
                    {
                        "case": case,
                        "repeat": repeat,
                        "category": category,
                        "question": question,
                        "http": status,
                        "seconds": f"{elapsed:.3f}",
                        "response_grade": "",
                        "reason_for_failure": "",
                        "answer": answer,
                    }
                )
                destination.flush()
                completed += 1
                print(f"[{completed}/{total}] case {case}, run {repeat}: HTTP {status or 'request error'}, {elapsed:.2f}s")

    p95 = nearest_rank_p95(timings)
    print(f"Wrote {total} responses to {output}")
    print("HTTP status counts: " + ", ".join(f"{status}={count}" for status, count in sorted(statuses.items())))
    if p95 is not None:
        print(f"Client-observed p95: {p95:.3f}s (nearest-rank)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
