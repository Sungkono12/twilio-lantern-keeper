// Lantern Keeper — Twilio ConversationRelay voice NPC. Zero dependencies.
// POST /voice  -> TwiML connecting the call to ConversationRelay (wss /relay)
// WS   /relay  -> ConversationRelay prompt/setup messages in, text tokens out
// GET  /       -> landing page with a browser text demo of the same brain
// GET  /health -> ok
import { createServer } from "node:http";
import { newGame, reply, WELCOME } from "./src/brain.mjs";
import { acceptKey, encodeText, decodeFrame } from "./src/ws.mjs";

const PORT = process.env.PORT || 8080;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

export function twiml(host) {
  return `<?xml version="1.0" encoding="UTF-8"?><Response><Connect><ConversationRelay url="wss://${host}/relay" welcomeGreeting="${esc(WELCOME)}" /></Connect></Response>`;
}

const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lantern Keeper — a voice-first NPC</title>
<style>body{font-family:Georgia,serif;background:#0b1220;color:#f5e9c9;margin:0;padding:2rem}main{max-width:640px;margin:auto}
h1{font-size:2.2rem} .card{background:#141f36;border:1px solid #2b3d63;border-radius:16px;padding:1.2rem}
#log{white-space:pre-wrap;min-height:180px}input{width:75%;padding:.6rem;border-radius:8px;border:0}button{padding:.6rem 1rem;border-radius:8px;border:0;background:#f0b429;font-weight:700}</style></head>
<body><main><h1>🏮 Lantern Keeper</h1><p>Mara lives in a phone line. Call the Twilio number and relight the lighthouse with your voice alone: look, take, go east, inventory, use. This page runs the exact same brain for judges without a phone.</p>
<div class="card"><div id="log"></div><form id="f"><input id="i" placeholder="Say: look" autocomplete="off"><button>Speak</button></form></div>
<p>Built for the Twilio Voice AI Hackathon, Track 2 Voice-First NPC, with ConversationRelay. AI-assisted development disclosed; the shipped NPC brain is deterministic and needs no paid API.</p></main>
<script>
let state=null;const log=document.getElementById('log');
async function say(t){const r=await fetch('/demo',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({state,text:t})});const d=await r.json();state=d.state;log.textContent+=(t?'\\nYou: '+t:'')+'\\nMara: '+d.reply+'\\n';}
document.getElementById('f').onsubmit=e=>{e.preventDefault();const v=document.getElementById('i').value;document.getElementById('i').value='';say(v);};
say('');
</script></body></html>`;

export const server = createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  if (url.pathname === "/health") { res.writeHead(200); return res.end("ok"); }
  if (url.pathname === "/voice") {
    res.writeHead(200, { "content-type": "text/xml" });
    return res.end(twiml(req.headers.host));
  }
  if (url.pathname === "/demo" && req.method === "POST") {
    let body = ""; req.on("data", (c) => body += c); req.on("end", () => {
      try {
        const { state, text } = JSON.parse(body || "{}");
        const game = state && state.room ? state : newGame();
        const out = text ? reply(game, text) : WELCOME;
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ state: game, reply: out }));
      } catch { res.writeHead(400); res.end("{}"); }
    });
    return;
  }
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(PAGE);
});

server.on("upgrade", (req, socket) => {
  if (!req.url.startsWith("/relay") || !req.headers["sec-websocket-key"]) return socket.destroy();
  socket.write("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n" +
    `Sec-WebSocket-Accept: ${acceptKey(req.headers["sec-websocket-key"])}\r\n\r\n`);
  const game = newGame();
  let buf = Buffer.alloc(0);
  socket.on("data", (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    let frame;
    while ((frame = decodeFrame(buf))) {
      buf = frame.rest;
      if (frame.opcode === 8) return socket.end();
      if (frame.opcode !== 1) continue;
      let msg; try { msg = JSON.parse(frame.text); } catch { continue; }
      // ConversationRelay sends {type:"setup",...} then {type:"prompt",voicePrompt,last}
      if (msg.type === "prompt" && msg.voicePrompt) {
        const text = reply(game, msg.voicePrompt);
        socket.write(encodeText(JSON.stringify({ type: "text", token: text, last: true })));
      }
    }
  });
  socket.on("error", () => {});
});

if (import.meta.url === `file://${process.argv[1]}`) {
  server.listen(PORT, () => console.log(`Lantern Keeper on :${PORT}`));
}
