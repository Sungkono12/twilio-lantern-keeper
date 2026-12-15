import { test } from "node:test";
import assert from "node:assert/strict";
import { newGame, reply } from "../src/brain.mjs";
import { encodeText, decodeFrame, acceptKey } from "../src/ws.mjs";
import { twiml } from "../server.mjs";

test("full playthrough wins by voice commands only", () => {
  const g = newGame();
  const script = ["look", "take", "go north", "take", "go east", "take", "inventory",
    "go west", "go south", "go east", "use"];
  const out = script.map((s) => reply(g, s));
  assert.match(out.at(-1), /You win, keeper/);
  assert.equal(g.won, true);
  assert.deepEqual(g.inventory, ["brass key", "silver bell", "tide chart"]);
});

test("blocked direction and missing items are graceful", () => {
  const g = newGame();
  assert.match(reply(g, "go west"), /No path leads west/);
  reply(g, "go east");
  assert.match(reply(g, "unlock"), /still need: brass key, silver bell, tide chart/);
  assert.match(reply(g, "blah blah"), /fog swallows/);
  assert.match(reply(g, ""), /missed that/);
});

test("restart resets state", () => {
  const g = newGame(); reply(g, "take"); reply(g, "restart");
  assert.equal(g.room, "dock"); assert.equal(g.inventory.length, 0);
});

test("websocket text frame roundtrip with client mask", () => {
  const payload = Buffer.from(JSON.stringify({ type: "prompt", voicePrompt: "look" }));
  const mask = Buffer.from([1, 2, 3, 4]);
  const masked = Buffer.from(payload.map((b, i) => b ^ mask[i % 4]));
  const frame = Buffer.concat([Buffer.from([0x81, 0x80 | payload.length]), mask, masked]);
  const decoded = decodeFrame(frame);
  assert.equal(JSON.parse(decoded.text).voicePrompt, "look");
  assert.ok(encodeText("hello").length > 5);
  assert.equal(acceptKey("dGhlIHNhbXBsZSBub25jZQ=="), "s3pPLMBiTxaQ9kYGzzhZRbK+xOo=");
});

test("TwiML connects ConversationRelay over wss", () => {
  const x = twiml("example.com");
  assert.match(x, /ConversationRelay url="wss:\/\/example\.com\/relay"/);
  assert.match(x, /welcomeGreeting=/);
});
