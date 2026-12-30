import type { LogEntry, Settings } from "./types.js";

// Starter data. It lives in memory, so restarting the server resets it.
export const entries: LogEntry[] = [
  { id: 1, title: "Quota met for the week", body: "Level 2 crews hit 104 percent. Coffee ration restored. Keep it up.", author: "Edda Rusk", location: "Command", status: "published", day: 1 },
  { id: 2, title: "Root stew, night three", body: "I know, I know. Supply drop is Day 6 and I promise something better.", author: "Cora Marsh", location: "Mess Hall", status: "published", day: 2 },
  { id: 3, title: "New seam opened on Level 3", body: "Survey charge at 09:40. Broke into an old cavern, larger than mapped. Air is warm and humid. Sampling tomorrow.", author: "Tamsin Delve", location: "Level 3 Deep Mine", status: "published", day: 3 },
  { id: 4, title: "Settling rock, probably", body: "Knocking behind the east wall of the new seam. Tamsin says rock settles. Rock settles loud down here.", author: "Oren Pike", location: "Level 3 Deep Mine", status: "draft", day: 4 },
];

// One object, not an array: the colony has one set of settings
export const settings: Settings = {
  colonyName: "Carrow Deep",
  currentDay: 4,
  oreQuota: 1200,
  maxEntryLength: 1000,
};