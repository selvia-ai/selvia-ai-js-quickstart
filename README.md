# Selvia AI JavaScript quickstart

Put a live, realistic 3D avatar on your web page that talks with visitors by voice. Plain Node and one HTML file, no dependencies.

https://github.com/user-attachments/assets/4350ee41-eea6-450f-b289-fb1470508f18

[![Watch a Selvia AI avatar guide a visitor around a website](https://img.youtube.com/vi/wt56vGtWegA/hqdefault.jpg)](https://www.youtube.com/watch?v=wt56vGtWegA)

*Watch the full demo on YouTube: a Selvia AI avatar guiding a visitor around a website.*

## Run it in 30 seconds

You need Node 18 or newer and a free Selvia AI account. The free plan includes 60 minutes a month (up to 5 minutes per call).

1. Open [API keys in the Selvia AI console](https://console.selviaai.com/dashboard/developers) and create a key with the **read** and **sessions** permissions.
2. Run:

```bash
git clone https://github.com/selvia-ai/selvia-ai-js-quickstart.git
cd selvia-ai-js-quickstart
SELVIA_API_KEY=sk_live_your_key npm start
```

3. Open http://localhost:3000, pick an avatar and press **Start talking**.

Set `SELVIA_AGENT_ID` to choose which avatar is selected first.

## Real use cases

- **Website receptionist:** greet visitors on your home page, answer questions about your business and point them to the right page.
- **Order status:** your server looks up the visitor's order and sends it with `/context`, so the avatar can answer "where is my order?" without the visitor repeating anything.
- **Kiosk:** run the page full screen on a touch screen with a microphone in a shop, clinic or lobby, so walk-in visitors can talk to the avatar.

## How it works

```mermaid
flowchart LR
    V["Visitor's browser"] -- "1. start a call" --> S["Your server (server.js)<br/>holds the API key"]
    S -- "2. POST /v1/sessions" --> A["Selvia AI API"]
    A -- "3. player_url" --> S
    S -- "4. player_url only" --> V
    A -. "5. live avatar video and voice, in an iframe" .-> V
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

## Troubleshooting

- **The server stops right away:** `SELVIA_API_KEY` isn't set in the terminal that runs `npm start`.
- **Errors when listing avatars or starting a call:** check the key is copied whole and has the **read** and **sessions** permissions.
- **The avatar can't hear you:** allow the microphone when the browser asks. Browsers only give the microphone to `https://` pages and `localhost`, so serve your site over HTTPS.
- **`409 concurrency_limit`:** an earlier call with that avatar is still running. Press **End call** there, or wait for it to end.
- **`avatar_not_ready`:** the avatar didn't finish starting in time. Try again in a minute.
- **The call ends after 5 minutes:** that's the free plan's limit per call.
- **Port 3000 is taken:** run `PORT=3001 SELVIA_API_KEY=sk_live_your_key npm start`.

## Next steps

- [Selvia AI API docs](https://selviaai.com/docs/api/quickstart): sessions, messages, tools, hooks and render mode.
- [`selvia-ai-python-quickstart`](https://github.com/selvia-ai/selvia-ai-python-quickstart): the same flow from Python.
- [`selvia-ai-react-demo`](https://github.com/selvia-ai/selvia-ai-react-demo): a reusable `<SelviaAvatar />` component.
- [`selvia-ai-mcp-examples`](https://github.com/selvia-ai/selvia-ai-mcp-examples): build and change avatars by chatting with Claude, ChatGPT or Cursor.
- [Selvia AI MCP setup docs](https://selviaai.com/docs/api/mcp): connect Claude, ChatGPT or Cursor over MCP. The public read-only server, `https://talk.selviaai.com/mcp/public`, needs no key.

## License

MIT
