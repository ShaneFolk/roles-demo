// Checks the fields a client sends for the settings.
// Returns an error message, or null if everything is fine.
export function checkSettingsFields(input: any): string | null {
  if (typeof input?.colonyName !== "string" || input.colonyName.trim() === "") {
    return "colonyName is required";
  }
  if (!Number.isInteger(input.currentDay) || input.currentDay < 1 || input.currentDay > 30) {
    return "currentDay must be a whole number from 1 to 30";
  }
  if (!Number.isInteger(input.oreQuota) || input.oreQuota < 0) {
    return "oreQuota must be a whole number, 0 or more";
  }
  if (!Number.isInteger(input.maxEntryLength) || input.maxEntryLength < 100 || input.maxEntryLength > 5000) {
    return "maxEntryLength must be a whole number from 100 to 5000";
  }
  return null;
}