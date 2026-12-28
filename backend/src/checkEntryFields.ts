import { locations } from "./types.js";

// Checks the fields a client sends for an entry.
// Returns an error message, or null if everything is fine.
export function checkEntryFields(input: any): string | null {
  if (typeof input?.title !== "string" || input.title.trim() === "") {
    return "title is required";
  }
  if (typeof input.body !== "string" || input.body.trim() === "") {
    return "body is required";
  }
  if (typeof input.author !== "string" || input.author.trim() === "") {
    return "author is required";
  }
  if (!locations.includes(input.location)) {
    return "location is not a known location";
  }
  if (!Number.isInteger(input.day) || input.day < 1 || input.day > 30) {
    return "day must be a whole number from 1 to 30";
  }
  return null;
}