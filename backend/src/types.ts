// The real list of locations, which the server can check against.
// "as const" means these exact strings, never changed.
export const locations = [
  "Command", "Mess Hall", "Med Bay", "Armory", "Generators",
  "Mine Head", "Landing Pad", "Level 2 Upper Mine", "Level 3 Deep Mine",
] as const;

// The Location type, built from the list: any one of those strings
export type Location = (typeof locations)[number];
// One entry in the Carrow Deep logbook
export type LogEntry = {
  id: number;
  title: string;
  body: string;
  author: string;
  location: Location;
  status: "draft" | "published";
  day: number; // Day 1 to Day 30
};