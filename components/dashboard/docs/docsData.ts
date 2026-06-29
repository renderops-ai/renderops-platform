// Static content for the Documentation page (Figma node 645:3861).
// Authored copy: FAQ answers are not present in the Figma (collapsed state) and
// were written here to be consistent with the platform's billing/runtime model.

export type DocsNavItem = { label: string; anchor?: string };
export type DocsNavGroup = { label: string; collapsible: boolean; items?: DocsNavItem[] };

// Left docs sidebar structure.
export const DOCS_NAV: DocsNavGroup[] = [
  {
    label: "Getting Started",
    collapsible: false,
    items: [
      { label: "Introduction", anchor: "introduction" },
      { label: "Quickstart", anchor: "quickstart" },
      { label: "Installation" },
      { label: "Authentication" },
    ],
  },
  { label: "Sandboxes", collapsible: true },
  { label: "AI Agents", collapsible: true },
  { label: "SDKs", collapsible: true },
  { label: "Examples", collapsible: true },
  { label: "Reference", collapsible: true },
];

// Right-rail "On this page" anchors (must match section ids in DocsContent).
export const ON_THIS_PAGE: { id: string; label: string }[] = [
  { id: "introduction", label: "Introduction" },
  { id: "quickstart", label: "Quickstart" },
  { id: "platform", label: "Platform" },
  { id: "browser-automation", label: "Browser Automation" },
  { id: "cli", label: "CLI" },
  { id: "faq", label: "FAQ" },
];

// Quickstart stepper — step 1 is complete, step 2 is expanded (with code),
// steps 3-5 are collapsed rows. Matches the Figma state exactly.
export const ENV_SNIPPET = `# .env
RENDEROPS_API_KEY=rk_live_...`;

// PLATFORM grid cards.
export type PlatformCard = { title: string; body: string };
export const PLATFORM_CARDS: PlatformCard[] = [
  { title: "Sandboxes", body: "Isolated Linux microVMs with configurable\nCPU, RAM, and disk. Boot in 200ms." },
  { title: "Browser Automation", body: "Full Chromium inside the sandbox. Drive\nPlaywright and Puppeteer natively." },
  { title: "Persistence", body: "Snapshots, volumes, and object storage.\nCheckpoint state between runs." },
  { title: "Networking", body: "Custom domains, egress control, and private\nVPC peering." },
  { title: "Logs & Metrics", body: "Real-time log streaming, structured events,\nand OpenTelemetry export." },
  { title: "Templates", body: "Pre-built environments for Python, Node, Rust,\nGo, and custom Dockerfiles." },
];

// Chromium code block (TypeScript / Python tabs).
export const CHROMIUM_CODE_TS = `import { chromium } from 'playwright'

// Get the CDP endpoint from the sandbox
const cdpUrl = await sandbox.browser.cdpUrl()

// Connect Playwright to the in-sandbox browser
const browser = await chromium.connectOverCDP(cdpUrl)
const page = await browser.newPage()

await page.goto('https://example.com')
const title = await page.title()

// Take a screenshot – saved inside sandbox filesystem
await page.screenshot({ path: '/sandbox/screenshot.png' })

console.log(title) // 'Example Domain'
await browser.close()`;

export const CHROMIUM_CODE_PY = `from playwright.sync_api import sync_playwright

# Get the CDP endpoint from the sandbox
cdp_url = sandbox.browser.cdp_url()

# Connect Playwright to the in-sandbox browser
with sync_playwright() as p:
    browser = p.chromium.connect_over_cdp(cdp_url)
    page = browser.new_page()

    page.goto("https://example.com")
    title = page.title()

    # Take a screenshot – saved inside sandbox filesystem
    page.screenshot(path="/sandbox/screenshot.png")

    print(title)  # 'Example Domain'
    browser.close()`;

export type ConsoleLine = { ok: boolean; text: string; ms?: string; child?: boolean };
export const CHROMIUM_CONSOLE: ConsoleLine[] = [
  { ok: true, text: "Browser started – Chromium 124.0.6367", ms: "88ms" },
  { ok: true, text: "Connected via CDP", ms: "91ms" },
  { ok: true, text: "Navigated to https://example.com", ms: "340ms" },
  { ok: true, text: "Example Domain", child: true },
  { ok: true, text: "Screenshot saved – 1440×900px", ms: "390ms" },
];

// CLI command reference.
export type CliCommand = { cmd: string; desc: string };
export const CLI_COMMANDS: CliCommand[] = [
  { cmd: "renderops ls", desc: "List all active sandboxes" },
  { cmd: "renderops create", desc: "Boot a new sandbox interactively" },
  { cmd: "renderops exec", desc: "Run a command inside a sandbox" },
  { cmd: "renderops logs", desc: "Stream logs from a running sandbox" },
  { cmd: "renderops kill", desc: "Kill a sandbox and stop billing" },
  { cmd: "renderops templates", desc: "Browse and apply environment templates" },
];

// FAQ — questions are from the Figma; answers are authored here.
export type FaqItem = { q: string; a: string };
export const FAQ: FaqItem[] = [
  {
    q: "How does billing work?",
    a: "You're billed per second of runtime at $0.024 per sandbox-hour (1 vCPU / 2 GB). Sleeping sandboxes bill at 25% of the running rate, and stopped sandboxes are free except for retained storage. Every new account starts with $25 in free credits — no credit card required.",
  },
  {
    q: "What's the maximum sandbox lifetime?",
    a: "Sandboxes can stay active as long as you need them. With auto-shutdown enabled, idle sandboxes go to sleep on their own — most teams use a 15-minute idle timeout. You can also cap a run explicitly with timeoutMs when you create the sandbox.",
  },
  {
    q: "Is network access available inside the sandbox?",
    a: "Yes. Each sandbox has outbound internet by default, and you can expose a port over a public HTTPS URL. Egress can be restricted or disabled per template when running untrusted code.",
  },
  {
    q: "Can I run GPU workloads?",
    a: "Yes. GPU-backed templates (such as A10G) are available for inference and fine-tuning. GPU sandboxes are metered separately from CPU and memory — see the Usage page for current rates.",
  },
];
