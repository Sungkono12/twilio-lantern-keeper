// Lantern Keeper brain: deterministic voice-first NPC.
// No paid LLM dependency. Optional LLM hook can replace reply() later,
// but the shipped game is fully playable offline and testable.
export const ROOMS = {
  dock: { name: "the foggy dock", exits: { north: "market", east: "lighthouse" },
    look: "You stand on a foggy dock. A brass key glints under a crate. Paths lead north to the market and east to the lighthouse.",
    item: "brass key" },
  market: { name: "the night market", exits: { south: "dock", east: "chapel" },
    look: "Lanterns sway over closed stalls. A silver bell hangs above a spice cart. Paths lead south to the dock and east to the chapel.",
    item: "silver bell" },
  chapel: { name: "the tide chapel", exits: { west: "market" },
    look: "Waves whisper under the floor. A tide chart is pinned beside a locked offering box. The only path leads west to the market.",
    item: "tide chart" },
  lighthouse: { name: "the lighthouse door", exits: { west: "dock" },
    look: "The lighthouse door is locked with a brass lock. Above it, three empty hooks wait for light, sound, and tide. The path leads west to the dock.",
    item: null },
};

export function newGame() {
  return { room: "dock", inventory: [], taken: {}, turns: 0, won: false };
}

const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

export function reply(game, raw) {
  const text = norm(raw);
  game.turns += 1;
  if (game.won) return "The lighthouse is lit, keeper. Say restart if you want to walk the fog again.";
  if (!text) return "I missed that in the fog. Say look, take, go north, or help.";
  if (/\b(restart|start over|reset)\b/.test(text)) {
    Object.assign(game, newGame());
    return "The fog resets. " + ROOMS.dock.look;
  }
  if (/\b(help|what can i say|commands)\b/.test(text)) {
    return "Say look to hear the room, take to pick up what glints here, go north, south, east, or west to move, inventory to hear your pockets, and use at the lighthouse when you carry light, sound, and tide.";
  }
  if (/\b(inventory|pockets|carrying)\b/.test(text)) {
    return game.inventory.length ? `You carry: ${game.inventory.join(", ")}.` : "Your pockets are empty, keeper.";
  }
  if (/\b(look|where am i|describe)\b/.test(text)) return ROOMS[game.room].look;
  if (/\b(take|grab|pick up|get)\b/.test(text)) {
    const item = ROOMS[game.room].item;
    if (!item || game.taken[game.room]) return "Nothing here wants to be carried.";
    game.taken[game.room] = true;
    game.inventory.push(item);
    return `Taken: the ${item}. ${game.inventory.length === 3 ? "You now carry light, sound, and tide. Return to the lighthouse." : "The fog thins a little."}`;
  }
  const dir = text.match(/\b(north|south|east|west)\b/)?.[1];
  if (dir || /\b(go|walk|move)\b/.test(text)) {
    if (!dir) return "Which way, keeper? North, south, east, or west?";
    const next = ROOMS[game.room].exits[dir];
    if (!next) return `No path leads ${dir} from ${ROOMS[game.room].name}.`;
    game.room = next;
    return ROOMS[next].look;
  }
  if (/\b(use|unlock|open|ring|light)\b/.test(text)) {
    if (game.room !== "lighthouse") return "That belongs at the lighthouse door, east of the dock.";
    const need = ["brass key", "silver bell", "tide chart"];
    const missing = need.filter((i) => !game.inventory.includes(i));
    if (missing.length) return `The hooks stay dark. You still need: ${missing.join(", ")}.`;
    game.won = true;
    return `The brass key turns. The silver bell rings once. The tide chart shows the safe minute. The lighthouse blooms with light in ${game.turns} turns. You win, keeper. Say restart to play again.`;
  }
  if (/\b(hello|hi|hey)\b/.test(text)) return "Hello, keeper. I am Mara, voice of the lantern. Say look to begin.";
  if (/\b(who are you|your name)\b/.test(text)) return "I am Mara, the Lantern Keeper. I live in this phone line and guide callers through the fog.";
  return "The fog swallows that. Try look, take, go east, inventory, or help.";
}

export const WELCOME = "Hello, keeper. I am Mara, the Lantern Keeper. A lighthouse has gone dark, and only a voice can relight it. Say look to begin, or help for commands.";
