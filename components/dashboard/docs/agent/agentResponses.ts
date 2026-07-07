// Scripted (mock) responses for the docs agent. No LLM/backend — keyword
// matching only. Structured as typed blocks so a real agent can drop in later
// by replacing getAgentResponse() with a streaming API call.

export type Block =
  | { type: "text"; text: string }
  | { type: "code"; lang: string; code: string };

const CREATE_SANDBOX: Block[] = [
  { type: "text", text: "To create a sandbox, you can use the Renderops API. Here's a quick example using cURL:" },
  {
    type: "code",
    lang: "bash",
    code: `curl -X POST https://api.renderops.com/v1/sandboxes \\
  -H "Authorization: Bearer $RENDEROPS_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "image": "ubuntu:22.04",
    "resources": {
      "cpu": 1,
      "memory": "512Mi"
    }
  }'`,
  },
  { type: "text", text: "This will return a sandbox ID that you can use to interact with or start the sandbox." },
];

const TIMEOUT: Block[] = [
  {
    type: "text",
    text: "By default a sandbox has no hard timeout while it's active, but auto-shutdown puts idle sandboxes to sleep — most teams use a 15-minute idle timeout. You can cap a run explicitly with timeoutMs when you create it:",
  },
  {
    type: "code",
    lang: "typescript",
    code: `const sbx = await client.sandboxes.create({
  template: 'python-3.12',
  timeoutMs: 120_000, // 2 minutes
})`,
  },
];

const BILLING: Block[] = [
  {
    type: "text",
    text: "You're billed per second of runtime at $0.024 per sandbox-hour (1 vCPU / 2 GB). Sleeping sandboxes bill at 25% of the running rate, and stopped sandboxes are free except for retained storage. New accounts start with $25 in free credits.",
  },
];

const INSTALL: Block[] = [
  { type: "text", text: "Install the SDK with your preferred package manager:" },
  { type: "code", lang: "bash", code: `npm install @renderops/sdk\n# or\npip install renderops` },
  { type: "text", text: "Then export your API key as RENDEROPS_API_KEY and you're ready to create your first sandbox." },
];

const FALLBACK: Block[] = [
  {
    type: "text",
    text: "I can help with anything in the Renderops docs — creating and running sandboxes, the SDK and CLI, browser automation, persistence, networking, templates, and billing. Try asking something like “How do I create a sandbox?” or “How does billing work?”",
  },
];

// Very small keyword router. Order matters — first match wins.
export function getAgentResponse(question: string): Block[] {
  const q = question.toLowerCase();
  if (/(create|start|boot|new).*(sandbox|vm)|sandbox.*(create|start)/.test(q)) return CREATE_SANDBOX;
  if (/(timeout|idle|shutdown|lifetime|how long)/.test(q)) return TIMEOUT;
  if (/(billing|cost|price|pricing|charge|credit|pay)/.test(q)) return BILLING;
  if (/(install|sdk|setup|get started|api key)/.test(q)) return INSTALL;
  return FALLBACK;
}
