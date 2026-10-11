export type StreamUpdate = {
  content?: string;
  reasoning?: string;
  tokens?: number;
  finishReason?: string;
};

// SSE frames and UTF-8 characters can both straddle arbitrary network chunks.
export async function readChatStream(
  body: ReadableStream<Uint8Array>,
  onUpdate: (update: StreamUpdate) => void,
) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let data: string[] = [];
  let done = false;
  let finished = false;

  function dispatch() {
    if (!data.length) return;
    const payload = data.join("\n");
    data = [];
    if (payload.trim() === "[DONE]") { done = true; return; }
    let event;
    try { event = JSON.parse(payload); }
    catch { throw new Error("The model returned an invalid stream event."); }
    if (event.error) throw new Error(typeof event.error === "string" ? event.error : event.error.message || "The model request failed.");
    const choice = event.choices?.[0];
    const delta = choice?.delta;
    if (choice?.finish_reason) finished = true;
    onUpdate({
      content: typeof delta?.content === "string" ? delta.content : undefined,
      reasoning: typeof delta?.reasoning_content === "string" ? delta.reasoning_content : typeof delta?.reasoning === "string" ? delta.reasoning : undefined,
      tokens: typeof event.usage?.completion_tokens === "number" ? event.usage.completion_tokens : undefined,
      finishReason: choice?.finish_reason || undefined,
    });
  }

  function consume(flush = false) {
    let newline;
    while ((newline = buffer.indexOf("\n")) !== -1) {
      const line = buffer.slice(0, newline).replace(/\r$/, "");
      buffer = buffer.slice(newline + 1);
      if (line === "") dispatch();
      else if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""));
      if (done) return;
    }
    if (flush) {
      if (buffer.startsWith("data:")) data.push(buffer.slice(5).replace(/^ /, "").replace(/\r$/, ""));
      dispatch();
    }
  }

  try {
    while (!done) {
      const chunk = await reader.read();
      buffer += decoder.decode(chunk.value, { stream: !chunk.done });
      consume(chunk.done);
      if (chunk.done) break;
    }
    if (!done && !finished) throw new Error("The connection ended before the response completed. Please try again.");
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}
