import { getCloudflareContext } from "@opennextjs/cloudflare";

export type ChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

export type AiConfig = {
  key: string;
  baseUrl: string;
  model: string;
};

const DEFAULT_TIMEOUT_MS = 12_000;

/** Default Workers AI chat model (subscription / Workers AI). */
export const DEFAULT_WORKERS_AI_MODEL =
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

type AiBinding = {
  run: (
    model: string,
    input: Record<string, unknown>,
  ) => Promise<unknown>;
};

type CompletionsResponse = {
  choices?: Array<{ message?: { content?: string | null } }>;
  response?: string;
  result?: { response?: string };
  error?: { message?: string };
};

export function resolveWorkersAiModel(): string {
  return process.env.AI_MODEL?.trim() || DEFAULT_WORKERS_AI_MODEL;
}

export function resolveAiConfig(): AiConfig | null {
  const key = process.env.AI_API_KEY?.trim() || "";
  if (!key) return null;

  const isOpenRouter = key.startsWith("sk-or-");
  const baseUrl = (
    process.env.AI_BASE_URL?.trim() ||
    (isOpenRouter
      ? "https://openrouter.ai/api/v1"
      : "https://api.openai.com/v1")
  ).replace(/\/$/, "");

  const model =
    process.env.AI_MODEL?.trim() ||
    (isOpenRouter ? "openai/gpt-4o-mini" : "gpt-4o-mini");

  return { key, baseUrl, model };
}

/**
 * Pull assistant text from Workers AI / OpenAI-shaped payloads.
 * Workers AI chat models usually return OpenAI `choices`; older text models
 * return `{ response }` or `{ result: { response } }`.
 */
export function extractAiText(data: unknown): string | null {
  if (typeof data === "string") {
    const trimmed = data.trim();
    return trimmed || null;
  }
  if (!data || typeof data !== "object") return null;

  const payload = data as CompletionsResponse;
  const fromChoices = payload.choices?.[0]?.message?.content;
  if (typeof fromChoices === "string" && fromChoices.trim()) {
    return fromChoices.trim();
  }
  if (typeof payload.response === "string" && payload.response.trim()) {
    return payload.response.trim();
  }
  if (
    typeof payload.result?.response === "string" &&
    payload.result.response.trim()
  ) {
    return payload.result.response.trim();
  }
  return null;
}

async function getWorkersAiBinding(): Promise<AiBinding | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const ai = env.AI;
    if (!ai || typeof ai.run !== "function") return null;
    return ai as AiBinding;
  } catch {
    // Outside Workers (unit tests / plain `next start`) there is no binding.
    return null;
  }
}

/**
 * True when Workers AI binding or an OpenAI-compatible API key is available.
 */
export async function hasAiBackend(): Promise<boolean> {
  if (resolveAiConfig()) return true;
  return (await getWorkersAiBinding()) !== null;
}

/**
 * Cloudflare Workers AI via the `AI` binding (preferred on production Workers).
 */
export async function completeWorkersAi(
  messages: ChatMessage[],
  timeoutMs = DEFAULT_TIMEOUT_MS,
  model = resolveWorkersAiModel(),
): Promise<string> {
  const ai = await getWorkersAiBinding();
  if (!ai) {
    throw new Error("Workers AI binding is not available");
  }

  const run = ai.run(model, {
    messages,
    temperature: 0.3,
    max_tokens: 700,
  });

  let timer: ReturnType<typeof setTimeout> | undefined;
  let data: unknown;
  try {
    data = await Promise.race([
      run,
      new Promise<never>((_, reject) => {
        timer = setTimeout(
          () => reject(new Error("AI request timed out")),
          timeoutMs,
        );
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }

  const content = extractAiText(data);
  if (!content) {
    throw new Error("AI returned an empty answer");
  }
  return content;
}

/**
 * OpenAI-compatible chat completions (OpenAI, OpenRouter, etc.).
 * Kept as a local/dev fallback when `AI_API_KEY` is set.
 */
export async function completeChat(
  config: AiConfig,
  messages: ChatMessage[],
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${config.key}`,
    "Content-Type": "application/json",
  };

  // OpenRouter optional attribution headers (ASCII only — fetch rejects non-latin-1).
  if (config.baseUrl.includes("openrouter.ai")) {
    headers["HTTP-Referer"] = "https://www.nguyensosteopathy.com";
    headers["X-Title"] = "Nguyens Osteopathic Clinic Ask";
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        model: config.model,
        temperature: 0.3,
        max_tokens: 700,
        messages,
      }),
    });

    const data = (await response.json()) as CompletionsResponse;
    if (!response.ok) {
      const detail = data.error?.message || response.statusText;
      throw new Error(`AI request failed (${response.status}): ${detail}`);
    }

    const content = extractAiText(data);
    if (!content) {
      throw new Error("AI returned an empty answer");
    }
    return content;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("AI request timed out");
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Prefer Workers AI binding; fall back to OpenAI-compatible HTTP if configured.
 */
export async function completePatientAsk(
  messages: ChatMessage[],
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<string> {
  const workersAvailable = (await getWorkersAiBinding()) !== null;
  if (workersAvailable) {
    try {
      return await completeWorkersAi(messages, timeoutMs);
    } catch (error) {
      // If an HTTP provider is also configured, try it before failing the ask.
      const config = resolveAiConfig();
      if (!config) throw error;
    }
  }

  const config = resolveAiConfig();
  if (!config) {
    throw new Error("No AI backend configured");
  }
  return completeChat(config, messages, timeoutMs);
}
