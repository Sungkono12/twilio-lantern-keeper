# Lantern Keeper — a voice-first NPC

Mara, the Lantern Keeper, lives in a phone line. Call the Twilio number and
relight a dark lighthouse using only your voice: `look`, `take`, `go east`,
`inventory`, `use`. Four rooms, three relics (light, sound, tide), one locked
door, a complete win state, graceful handling of anything the fog swallows.

Built for the **Twilio Voice AI Hackathon, Track 2: The Voice-First NPC**
(deadline 25 Jan 2027 5:00 PM PT = 26 Jan 2027 08:00 WIB; $30,000 pool,
10 cash slots: 2 tracks x $7,500/$3,000 + 6 x $1,500 honorable mentions).

## How Twilio is used

- A Twilio phone number points its Voice webhook at `POST /voice`.
- The TwiML response connects the call to **ConversationRelay**
  (`wss://<host>/relay`) with a spoken welcome greeting. Twilio handles
  speech recognition, text-to-speech, and turn-taking/interruptions.
- The relay WebSocket receives `{type:"prompt", voicePrompt}` messages and
  answers with `{type:"text", token, last:true}` tokens from Mara's brain.
- Zero npm dependencies: the WebSocket layer is a small tested RFC6455
  implementation (`src/ws.mjs`), the NPC brain is deterministic
  (`src/brain.mjs`), so the game needs no paid LLM API and never hallucinates
  a room that does not exist. An LLM can be swapped in behind `reply()` later.

## Run

```bash
node server.mjs          # PORT env optional, default 8080
node --test              # 5 tests: playthrough, errors, restart, WS frames, TwiML
```

Deploy anywhere with HTTPS/WSS (free tiers are fine), then in the Twilio
console set the number's Voice webhook to `https://<host>/voice` (POST).
Judges without a phone can play the identical brain on the landing page
(`GET /`, text demo backed by `POST /demo`).

## AI disclosure

Developed with AI assistance. The shipped NPC is a deterministic state
machine authored for this hackathon; no caller data is stored, no paid APIs
are called, and no real-world claims are made by the character.
