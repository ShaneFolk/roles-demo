// The places an entry can be filed under
export type Location =
  | "Command" | "Mess Hall" | "Med Bay" | "Armory" | "Generators"
  | "Mine Head" | "Landing Pad" | "Level 2 Upper Mine" | "Level 3 Deep Mine";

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