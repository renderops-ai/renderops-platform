# Playground

Run `npm ci`, configure `PLAYGROUND_API_URL` and `PLAYGROUND_API_KEY` in
`.env.local` (see `.env.example`), then run `npm run dev`.
Open `http://localhost:3000/playground`, or use your development server's LAN URL.
The supplied endpoint and credential have already been configured locally.
The credential stays in the ignored `.env.local` file and is sent only by the server.

The page uses the existing theme provider, Geist font, and theme color variables.
Send with Enter; use Shift+Enter for a newline. Stop cancels the upstream request
and keeps the partial response. New chat clears the conversation; Reset restores
generation settings. The sidebar model dropdown currently contains only Qwen.
Generation controls remain visible in the Parameters section. The Streaming
switch selects token streaming or a complete response; it is enabled by default.
Chats are held in memory and clear on reload.

The request uses `qwen3.8-27b-fp8` and the supplied defaults, with `stream: true`
and `stream_options.include_usage: true` by default. Turning Streaming off sends
`stream: false` without stream options. Settings apply to the next request.
The conversation and optional system prompt are sent with each message.
A token-limit notice identifies truncated replies. Increase Max tokens
when you need longer output, especially with thinking mode enabled.

In development, the playground works without OAuth. In production, the API
requires a valid Better Auth session and the dashboard's auth/database settings.
Configure the two playground environment variables in your deployment as well.
Requests time out after 180 seconds. The endpoint URL is server-controlled.

Checks:

```bash
node --test tests/playground.test.mjs
npx tsc --noEmit
npm run build
```

No database migration is required. Do not run `db:push` on the shared database.
