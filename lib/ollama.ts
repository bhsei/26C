// Minimal client for a locally running Ollama server, using its native
// /api/chat endpoint with tool calling. No external dependencies.

export type ChatMessage = {
  role: "system" | "user" | "assistant" | "tool";
  content: string;
  name?: string;
  tool_calls?: ToolCall[];
};

export type ToolCall = {
  function: { name: string; arguments: Record<string, unknown> };
};

export type ToolDefinition = {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
};

const BASE_URL = process.env.OLLAMA_BASE_URL ?? "http://localhost:11434";
const MODEL = process.env.OLLAMA_MODEL ?? "qwen2:7b";
const MAX_TOOL_ROUNDS = 5;

/**
 * Time budget of one AI request (chat, image matching, or voice input). It leaves
 * a margin under the 60 s limit of REQ-NFR-02 and REQ-NFR-03, so the fallback
 * message always reaches the user within 60 s.
 */
export const AI_REQUEST_BUDGET_MS = 55_000;

/** Ollama is unreachable, returned an error, or did not answer within the time budget. Callers map it to HTTP 503. */
export class OllamaUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OllamaUnavailableError";
  }
}

/** An abort signal that fires at the deadline, or earlier if `outer` (for example the client's request) aborts. */
export function deadlineSignal(deadline: number, outer?: AbortSignal): AbortSignal {
  const timeout = AbortSignal.timeout(Math.max(1, deadline - Date.now()));
  return outer ? AbortSignal.any([outer, timeout]) : timeout;
}

/** True for the error of a fetch that was aborted or timed out. */
export function isAbortError(error: unknown) {
  return error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError");
}

const timeoutError = () =>
  new OllamaUnavailableError(`The local AI model did not answer within ${AI_REQUEST_BUDGET_MS / 1000} seconds. Please try again in a moment.`);

async function callOllama(messages: ChatMessage[], tools: ToolDefinition[], signal: AbortSignal): Promise<ChatMessage> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, messages, tools, stream: false }),
      signal,
    });
  } catch (error) {
    if (isAbortError(error)) throw timeoutError();
    throw new OllamaUnavailableError(`Cannot reach Ollama at ${BASE_URL}. Is it running? Start it with "ollama serve".`);
  }
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new OllamaUnavailableError(`Ollama returned ${response.status}: ${detail.slice(0, 200)}. Is the model "${MODEL}" pulled?`);
  }
  let data: { message?: ChatMessage };
  try {
    data = (await response.json()) as { message?: ChatMessage };
  } catch (error) {
    if (isAbortError(error)) throw timeoutError();
    throw new OllamaUnavailableError("Ollama returned a response that is not valid JSON.");
  }
  if (!data.message) throw new OllamaUnavailableError("Ollama returned an empty response.");
  return data.message;
}

// Runs the conversation, executing tool calls against local handlers until the
// model produces a final text answer (or the round limit is hit). All rounds
// share one time budget; `signal` cancels the model call when the client leaves.
export async function runChatWithTools(
  messages: ChatMessage[],
  tools: ToolDefinition[],
  executeTool: (name: string, args: Record<string, unknown>) => Promise<string>,
  options: { signal?: AbortSignal; budgetMs?: number } = {},
): Promise<string> {
  const deadline = Date.now() + (options.budgetMs ?? AI_REQUEST_BUDGET_MS);
  const history = [...messages];
  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const reply = await callOllama(history, tools, deadlineSignal(deadline, options.signal));
    const calls = reply.tool_calls ?? [];
    if (calls.length === 0) {
      return reply.content.trim() || "I don't have an answer for that right now.";
    }
    history.push({ role: "assistant", content: reply.content ?? "", tool_calls: calls });
    for (const call of calls) {
      const name = call.function?.name ?? "";
      let result: string;
      try {
        result = await executeTool(name, call.function?.arguments ?? {});
      } catch (error) {
        result = `Tool "${name}" failed: ${error instanceof Error ? error.message : "unknown error"}`;
      }
      history.push({ role: "tool", name, content: result });
    }
  }
  return "I wasn't able to finish looking that up. Please try rephrasing your question.";
}
