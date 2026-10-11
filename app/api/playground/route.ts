import { validateRequest } from "@/lib/playground/request";

export const runtime = "nodejs";
export const maxDuration = 180;

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const expectedOrigin = new URL(request.url);
  // Next dev normalizes request.url to localhost even for LAN requests.
  // The browser's Host header retains the address used to open the page.
  const host = request.headers.get("host");
  if (host) expectedOrigin.host = host;
  if (origin && origin !== expectedOrigin.origin) {
    return Response.json({ error: "Cross-origin requests are not allowed." }, { status: 403 });
  }

  // Local development works before OAuth is configured. Deployed instances
  // require a real session so the server credential is never a public relay.
  if (process.env.NODE_ENV !== "development") {
    try {
      const { getUser } = await import("@/lib/auth-session");
      if (!await getUser()) return Response.json({ error: "Sign in to use the playground." }, { status: 401 });
    } catch {
      return Response.json({ error: "Authentication is unavailable. Check the server configuration." }, { status: 503 });
    }
  }

  let payload;
  try {
    const raw = await request.text();
    if (raw.length > 128000) return Response.json({ error: "Request is too large." }, { status: 413 });
    payload = validateRequest(JSON.parse(raw));
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Invalid request." }, { status: 400 });
  }

  const url = process.env.PLAYGROUND_API_URL;
  const key = process.env.PLAYGROUND_API_KEY;
  if (!url || !key) return Response.json({ error: "Set PLAYGROUND_API_URL and PLAYGROUND_API_KEY in .env.local, then restart the server." }, { status: 503 });

  const controller = new AbortController();
  const signal = AbortSignal.any([request.signal, controller.signal, AbortSignal.timeout(180000)]);
  try {
    const upstream = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", Accept: payload.stream ? "text/event-stream" : "application/json" },
      body: JSON.stringify(payload),
      signal,
      cache: "no-store",
      redirect: "error",
    });
    if (!upstream.ok) {
      await upstream.body?.cancel();
      const detail = upstream.status === 401 || upstream.status === 403 ? "Check the server API credential." : upstream.status === 429 ? "The model is busy. Try again shortly." : "Please try again.";
      return Response.json({ error: `Model endpoint returned ${upstream.status}. ${detail}` }, { status: upstream.status });
    }
    if (!payload.stream) {
      const completion = await upstream.json().catch(() => null);
      if (signal.aborted) return Response.json({ error: "The request timed out or was cancelled." }, { status: 504 });
      const choice = completion?.choices?.[0];
      if (!choice?.message || (typeof choice.message.content !== "string" && typeof choice.message.reasoning_content !== "string" && typeof choice.message.reasoning !== "string")) {
        return Response.json({ error: "The model endpoint returned an invalid response." }, { status: 502 });
      }
      return Response.json({ choices: [{
        message: {
          role: "assistant",
          content: typeof choice.message.content === "string" ? choice.message.content : "",
          reasoning_content: typeof choice.message.reasoning_content === "string" ? choice.message.reasoning_content : typeof choice.message.reasoning === "string" ? choice.message.reasoning : "",
        },
        finish_reason: typeof choice.finish_reason === "string" ? choice.finish_reason : null,
      }] }, { headers: { "Cache-Control": "no-store" } });
    }
    if (!upstream.body || !upstream.headers.get("content-type")?.includes("text/event-stream")) {
      await upstream.body?.cancel();
      return Response.json({ error: "The model endpoint did not return a streaming response." }, { status: 502 });
    }
    const reader = upstream.body.getReader();
    let cancelled = false;
    const stream = new ReadableStream({
      async pull(output) {
        try {
          const { done, value } = await reader.read();
          if (cancelled) return;
          if (done) { output.close(); reader.releaseLock(); }
          else output.enqueue(value);
        } catch {
          if (cancelled) return;
          output.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ error: signal.aborted ? "Response timed out or was cancelled." : "The model connection was interrupted." })}\n\n`));
          output.close();
          reader.releaseLock();
        }
      },
      async cancel() {
        cancelled = true;
        controller.abort();
        await reader.cancel().catch(() => {});
        reader.releaseLock();
      },
    });
    return new Response(stream, { headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-store, no-transform",
      "X-Accel-Buffering": "no",
    } });
  } catch {
    return Response.json({ error: signal.aborted ? "The request timed out or was cancelled." : "Could not reach the model endpoint. Check that it is running." }, { status: signal.aborted ? 504 : 502 });
  }
}
