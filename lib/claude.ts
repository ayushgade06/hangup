import "server-only";
import Anthropic from "@anthropic-ai/sdk";

let client: Anthropic | null = null;
export function getClient(): Anthropic {
  // Reads ANTHROPIC_API_KEY (or other SDK-supported credentials) from the environment.
  client ??= new Anthropic({ maxRetries: 0 });
  return client;
}

export function aiEnabled(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY) && process.env.DRILLS_AI_ENABLED !== "false";
}

export const TURN_MODEL = () => process.env.TURN_MODEL || "claude-opus-5-5";

export class FallbackError extends Error {
  constructor(public reason: "timeout" | "refusal" | "invalid" | "upstream" | "disabled") {
    super(reason);
  }
}

/**
 * One structured-output call. Returns parsed JSON (unvalidated) or throws FallbackError.
 * - output_config.format = JSON schema (structured outputs)
 * - output_config.effort per route
 * - server-side refusal fallbacks enabled (beta server-side-fallback-2026-07-01, fallbacks: "default")
 * - no temperature, no prefill, no forced tool_choice
 */
export async function structuredCall(opts: {
  system: string;
  user: string;
  schema: Record<string, unknown>;
  effort: "low" | "medium";
  timeoutMs: number;
  maxTokens: number;
  signal?: AbortSignal;
}): Promise<unknown> {
  if (!aiEnabled()) throw new FallbackError("disabled");
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), opts.timeoutMs);
  opts.signal?.addEventListener("abort", () => ac.abort());
  try {
    const res = await getClient().beta.messages.create(
      {
        model: TURN_MODEL(),
        max_tokens: opts.maxTokens,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        system: opts.system,
        messages: [{ role: "user", content: opts.user }],
        output_config: {
          effort: opts.effort,
          format: { type: "json_schema", schema: opts.schema },
        },
      } as unknown as Anthropic.Beta.Messages.MessageCreateParamsNonStreaming,
      { signal: ac.signal },
    );
    if (res.stop_reason === "refusal") throw new FallbackError("refusal");
    const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
    try {
      return JSON.parse(text);
    } catch {
      throw new FallbackError("invalid");
    }
  } catch (e) {
    if (e instanceof FallbackError) throw e;
    if (ac.signal.aborted) throw new FallbackError("timeout");
    if (e instanceof Anthropic.APIError) {
      console.log(JSON.stringify({ evt: "anthropic_error", status: e.status, type: e.name }));
    }
    throw new FallbackError("upstream");
  } finally {
    clearTimeout(timer);
  }
}
