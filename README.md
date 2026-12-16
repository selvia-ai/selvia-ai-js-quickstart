# Selvia AI JavaScript quickstart

Put a live, realistic 3D avatar on your web page that talks with visitors by voice. Plain Node and one HTML file, no dependencies.

## Run it in 30 seconds

You need Node 18 or newer and a free Selvia AI account. The free plan includes 60 minutes a month (up to 5 minutes per call).

1. Open [API keys in the Selvia AI console](https://console.selviaai.com/dashboard/developers) and create a key with the **read** and **sessions** permissions.
2. Run:

```bash
git clone https://github.com/selvia-ai/js-quickstart.git
cd js-quickstart
SELVIA_API_KEY=sk_live_your_key npm start
```

3. Open http://localhost:3000, pick an avatar and press **Start talking**.

Set `SELVIA_AGENT_ID` to choose which avatar is selected first.

## How it works

```
browser ──► your server (server.js) ──► Selvia AI API
   ▲              holds the API key        POST /v1/sessions
   └──── iframe ◄── player_url ◄───────────┘
```

1. The page asks your server to start a call.
2. `server.js` calls `POST /v1/sessions` with your key and returns only the `player_url`.
3. The page shows `player_url` in an iframe with microphone access. The visitor talks; the avatar answers in real time.
4. **End call**, or closing the tab, calls `POST /v1/sessions/{id}/stop`.

The **Send** box shows one more trick: `POST /v1/sessions/{id}/context` tells the avatar something mid-call (the page the visitor is on, an order status) and it brings it up at the next pause.

## Things worth knowing

- **Keep the key on the server.** Never put `sk_live_...` in browser code.
- **Always stop sessions.** A session is billed per minute until it ends. Selvia AI also ends it when the player page closes or the visitor drops off.
- **Busy avatar?** The API can answer `202 {"status": "starting", "retry_after": 15}`. Nothing is billed; `server.js` waits and retries for you.
- **One call per avatar at a time** by default. A second start answers `409 concurrency_limit` until the first call is stopped.

## Next steps

- [Selvia AI API docs](https://selviaai.com/docs/api/quickstart): sessions, messages, tools, hooks and render mode.
- [`python-quickstart`](https://github.com/selvia-ai/python-quickstart): the same flow from Python.
- [`react-demo`](https://github.com/selvia-ai/react-demo): a reusable `<SelviaAvatar />` component.
- [`mcp-examples`](https://github.com/selvia-ai/mcp-examples): build and change avatars by chatting with Claude, ChatGPT or Cursor.

## License

MIT
