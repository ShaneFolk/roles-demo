// Same shapes as backend/src/types.ts. Keep the two in sync.
export const locations = [
  "Command", "Mess Hall", "Med Bay", "Armory", "Generators",
  "Mine Head", "Landing Pad", "Level 2 Upper Mine", "Level 3 Deep Mine",
] as const;

export type Location = (typeof locations)[number];

export type LogEntry = {
  id: number;
  title: string;
  body: string;
  author: string;
  location: Location;
  status: "draft" | "published";
  day: number;
};

export type AuditEntry = {
  id: number;
  at: string;
  userId: string;
  method: string;
  path: string;
  status: number;
  entryId: number | null;
};
// Same shape as GET /api/reports/summary
export type ReportSummary = {
  total: number;
  byLocation: Record<string, number>;
  byStatus: Record<string, number>;
  byAuthor: Record<string, number>;
};

// Same shape as GET /api/settings
export type Settings = {
  colonyName: string;
  currentDay: number;
  oreQuota: number;
  maxEntryLength: number;
};

// Same shape as GET /api/users
export type CrewMember = {
  id: string;
  email: string;
  name: string;
  roles: string[];
};