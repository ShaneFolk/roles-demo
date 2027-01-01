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
// One line in the audit log: who tried what, and what happened
export type AuditEntry = {
  id: number;
  at: string;             // when, like "2026-12-28T20:15:00.000Z"
  userId: string;         // the token's "sub", like "auth0|6b27..."
  method: string;         // "POST", "DELETE", ...
  path: string;           // "/api/entries/5"
  status: number;         // the code the API answered: 201, 403, ...
  entryId: number | null; // which entry it touched, if any (for #9 later)
};
// The colony's settings. There is only ever one of these
export type Settings = {
  colonyName: string;
  currentDay: number;      // 1 to 30
  oreQuota: number;        // tonnes per day
  maxEntryLength: number;  // the most characters an entry's body may have
};
// One crew member as our API sends it: who they are and their role names
export type CrewMember = {
  id: string;      // Auth0's user id, like "auth0|6b27..."
  email: string;
  name: string;
  roles: string[]; // like ["Editor"], or [] for no role
};