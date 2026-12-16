// Selvia AI JavaScript quickstart: put a live 3D talking avatar on a web page.
//
// The API key stays on this server. The browser only ever sees the player_url
// of the session it is watching.
//
// Run:  SELVIA_API_KEY=sk_live_... SELVIA_AGENT_ID=7 node server.js
// Then open http://localhost:3000
//
// No dependencies: Node 18+ (built-in fetch and http).

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const API = process.env.SELVIA_API_BASE || "https://talk.selviaai.com/v1";
const KEY = process.env.SELVIA_API_KEY;
const AGENT_ID = Number(process.env.SELVIA_AGENT_ID);
const PORT = Number(process.env.PORT || 3000);

if (!KEY || !KEY.startsWith("sk_")) {
  console.error("Set SELVIA_API_KEY to a key from the Selvia AI console (API keys).");
  process.exit(1);
}

// Call the Selvia AI API with the key from the environment.
async function selvia(method, route, body) {
  const res = await fetch(API + route, {
    method,
    headers: {
      Authorization: `Bearer ${KEY}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : {}; } catch { data = { raw: text }; }
  return { status: res.status, data };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Start a conversation session. If no avatar is free yet, the API answers 202
// {"status": "starting", "retry_after": 15}: nothing is billed, so wait and ask again.
async function startSession(agentId) {
  for (let attempt = 0; attempt < 10; attempt++) {
    const { status, data } = await selvia("POST", "/sessions", { agent_id: agentId });
    if (status === 202 && data.status === "starting") {
      await sleep((data.retry_after || 15) * 1000);
      continue;
    }
    return { status, data };
  }
  return { status: 504, data: { error: "avatar_not_ready" } };
}

function sendJson(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  try { return raw ? JSON.parse(raw) : {}; } catch { return {}; }
}

// Session ids this server started, so the page can only stop its own sessions.
const ours = new Set();

const server = http.createServer(async (req, res) => {
  try {
    // Your avatars, for the picker on the page (id and name only).
    if (req.method === "GET" && req.url === "/api/agents") {
      const { status, data } = await selvia("GET", "/agent/list");
      if (status !== 200) return sendJson(res, status, data);
      const list = Array.isArray(data) ? data : data.agents || [];
      return sendJson(res, 200, {
        default_agent_id: AGENT_ID || null,
        agents: list.map((a) => ({ id: a.id, name: a.name })),
      });
    }

    // Start a session and hand the page its player_url.
    if (req.method === "POST" && req.url === "/api/session") {
      const body = await readJson(req);
      const agentId = Number(body.agent_id) || AGENT_ID;
      if (!agentId) return sendJson(res, 400, { error: "Set SELVIA_AGENT_ID or pick an avatar." });
      const { status, data } = await startSession(agentId);
      if (status >= 300) return sendJson(res, status, data);
      ours.add(data.session_id);
      return sendJson(res, 200, { session_id: data.session_id, player_url: data.player_url });
    }

    // Stop a session. Sessions are billed until they end, so always stop them.
    const stop = req.url.match(/^\/api\/session\/([0-9a-f-]{36})\/stop$/);
    if (req.method === "POST" && stop) {
      if (!ours.has(stop[1])) return sendJson(res, 404, { error: "unknown session" });
      const { status, data } = await selvia("POST", `/sessions/${stop[1]}/stop`);
      ours.delete(stop[1]);
      return sendJson(res, status, data);
    }

    // Tell the avatar something mid-call, e.g. which page the visitor is on.
    const ctx = req.url.match(/^\/api\/session\/([0-9a-f-]{36})\/context$/);
    if (req.method === "POST" && ctx) {
      if (!ours.has(ctx[1])) return sendJson(res, 404, { error: "unknown session" });
      const body = await readJson(req);
      const text = String(body.text || "").slice(0, 2000);
      if (!text) return sendJson(res, 400, { error: "text is required" });
      const { status, data } = await selvia("POST", `/sessions/${ctx[1]}/context`, {
        messages: [{ text, when: "next_pause" }],
      });
      return sendJson(res, status, data);
    }

    // Static page.
    if (req.method === "GET" && (req.url === "/" || req.url === "/index.html")) {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return fs.createReadStream(path.join(__dirname, "public", "index.html")).pipe(res);
    }

    sendJson(res, 404, { error: "not found" });
  } catch (err) {
    console.error(err);
    sendJson(res, 500, { error: "server error" });
  }
});

server.listen(PORT, () => {
  console.log(`Selvia AI quickstart on http://localhost:${PORT}`);
});
