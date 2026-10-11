export const MODEL = "qwen3.8-27b-fp8";

export const DEFAULT_SETTINGS = {
  max_tokens: 128,
  temperature: 0.7,
  top_p: 0.8,
  top_k: 20,
  presence_penalty: 1.5,
  enable_thinking: false,
};

export type Settings = typeof DEFAULT_SETTINGS;
export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

export function validateRequest(input: unknown) {
  if (!input || typeof input !== "object") throw new Error("Invalid request.");
  const body = input as Record<string, unknown>;
  const messages = body.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 64) {
    throw new Error("Send between 1 and 64 messages. Start a new chat if needed.");
  }
  let length = 0;
  const cleanMessages = messages.map((message): ChatMessage => {
    if (!message || !["system", "user", "assistant"].includes(message.role) || typeof message.content !== "string" || !message.content.trim()) {
      throw new Error("Every message needs a valid role and non-empty text.");
    }
    length += message.content.length;
    return { role: message.role, content: message.content };
  });
  if (length > 64000) throw new Error("Conversation is too long. Start a new chat.");
  const settings = { ...DEFAULT_SETTINGS };
  const limits = {
    max_tokens: [1, 8192], temperature: [0, 2], top_p: [0.01, 1],
    top_k: [1, 100], presence_penalty: [-2, 2],
  } as const;
  for (const key of Object.keys(limits) as (keyof typeof limits)[]) {
    const value = body[key] ?? DEFAULT_SETTINGS[key];
    const [min, max] = limits[key];
    if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max || ((key === "max_tokens" || key === "top_k") && !Number.isInteger(value))) {
      throw new Error(`${key} must be ${key === "max_tokens" || key === "top_k" ? "an integer " : ""}between ${min} and ${max}.`);
    }
    settings[key] = value;
  }
  if (body.enable_thinking !== undefined && typeof body.enable_thinking !== "boolean") throw new Error("Thinking must be on or off.");
  if (body.stream !== undefined && typeof body.stream !== "boolean") throw new Error("Streaming must be on or off.");
  const stream = body.stream ?? true;
  return {
    model: MODEL,
    messages: cleanMessages,
    max_tokens: settings.max_tokens,
    temperature: settings.temperature,
    top_p: settings.top_p,
    top_k: settings.top_k,
    presence_penalty: settings.presence_penalty,
    chat_template_kwargs: { enable_thinking: body.enable_thinking ?? false },
    stream,
    ...(stream ? { stream_options: { include_usage: true } } : {}),
  };
}
