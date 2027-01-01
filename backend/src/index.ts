// Express is the library used to turn this into a web server
import express from "express";
// cors adds the headers that tell the browser which other sites may read our responses
import cors from "cors";
// Auth0's library that checks access tokens, plus its 401 error type
import { auth, UnauthorizedError } from "express-oauth2-jwt-bearer";
// Types for the error handler's parameters
import type { NextFunction, Request, Response } from "express";
// Node's built-in file reader
import fs from "node:fs";
// Turns YAML text into a JS object
import YAML from "yaml";
// Serves the interactive API docs page
import swaggerUi from "swagger-ui-express";
import { requirePermission } from "./requirePermission.js";
import { entries, settings } from "./seed.js";
import { locations } from "./types.js";
import type { LogEntry } from "./types.js";
import { checkEntryFields } from "./checkEntryFields.js";
import { auditEntries, auditLog } from "./auditLog.js";
import { checkSettingsFields } from "./checkSettingsFields.js";
import { managementApi } from "./auth0Management.js";
import type { CrewMember } from "./types.js";
import { ManagementApiError } from "./auth0Management.js";
// App is the server. We attach the routes to it below
const app = express();
// Don't announce "x-powered-by: Express" to everyone
app.disable("x-powered-by");
// Read settings from backend/.env once
const issuerBaseURL = process.env.AUTH0_ISSUER_BASE_URL;
const audience = process.env.AUTH0_AUDIENCE;
const frontendOrigin = process.env.FRONTEND_ORIGIN;
const mgmtClientId = process.env.AUTH0_MGMT_CLIENT_ID;
const mgmtClientSecret = process.env.AUTH0_MGMT_CLIENT_SECRET;
// Fail fast: refuse to start if any setting is missing.
// After this check, TypeScript knows all three are strings (narrowing).
if (!issuerBaseURL || !audience || !frontendOrigin || !mgmtClientId || !mgmtClientSecret) {
    throw new Error("Missing a setting in backend/.env (see .env.example)");
}

// Only the Vite dev site may call this API from a browser
app.use(cors({ origin: frontendOrigin }));
// Reads JSON request bodies into req.body
app.use(express.json());
// The API runs on port 3000. Vite uses 5173, so the two don't conflict
const PORT = 3000;

// Endpoint #1: it's public, so no token check here
app.get("/api/public/status", (req, res) => {
    // res.json sends a JS object back as JSON with the right header
    res.json({ station: "Carrow Deep", status: "systems online" });
});
// Load the API description once at startup (the path is relative to backend/)
const openapiSpec = YAML.parse(fs.readFileSync("openapi.yaml", "utf8"));

// Interactive API docs at /docs. It's outside /api, so no token is needed to read them
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapiSpec));
// Checks the token: signature (from Auth0's public keys), issuer, audience, expiry.
// No token or a bad one gets 401.
const checkJwt = auth({ issuerBaseURL, audience });

// Every /api route defined BELOW this line needs a valid token
app.use("/api", checkJwt);

// Record writes and 403s (after checkJwt, so we know who the user is)
app.use("/api", auditLog);

// Endpoint #2: Who am I? Any valid token works, no permissions required
app.get("/api/me", (req, res) => {
    // checkJwt verified the token and put the contents into req.auth
    const payload = req.auth?.payload;
    res.json({
        userId: payload?.sub,
        // ?? [] = if there is no permissions give back an empty list
        permissions: payload?.permissions ?? []
    });
});
// Endpoint #3: list log entries. With optional location filter :api/entries?location=Med%20Bay
app.get("/api/entries", requirePermission("read:entries"), (req, res) => {
    const location = req.query.location;
    // Only filter if a location was given in the address
    if (typeof location === "string") {
        res.json(entries.filter((entry) => entry.location === location));
        return;
    }
    res.json(entries);
});
// Endpoint #4: one log entry by its id, example: /api/entries/3
app.get("/api/entries/:id", requirePermission("read:entries"), (req, res) => {
    // id will arive as text
    const id = Number(req.params.id);
    const entry = entries.find((e) => e.id === id);
    if (!entry) {
        res.status(404).json({ error: "not_found" });
        return;
    }
    res.json(entry);
});

// Next id for new entries. Only ever goes up, so deleted ids are never reused
let nextId = entries.length + 1;

// #5: create a draft entry
app.post("/api/entries", requirePermission("create:entries"), (req, res) => {
    const problem = checkEntryFields(req.body);
    if (problem !== null) {
        res.status(400).json({ error: "bad_request", message: problem });
        return;
    }
    const { title, body, author, location, day } = req.body;

    // New entries always start as drafts. Publishing is its own step (#7)
    const entry: LogEntry = { id: nextId, title, body, author, location, day, status: "draft" };
    nextId = nextId + 1;
    entries.push(entry);
    // Tell the audit log which entry this created (the path has no id)
    res.locals.entryId = entry.id;
    // 201 Created: "it worked, and here's the new thing"
    res.status(201).json(entry);
});
// #6: edit an entry
app.put("/api/entries/:id", requirePermission("update:entries"), (req, res) => {
    const entry = entries.find((e) => e.id === Number(req.params.id));
    if (!entry) {
        res.status(404).json({ error: "not_found" });
        return;
    }

    const problem = checkEntryFields(req.body);
    if (problem !== null) {
        res.status(400).json({ error: "bad_request", message: problem });
        return;
    }

    // Change the entry in place. id and status stay as they are
    entry.title = req.body.title;
    entry.body = req.body.body;
    entry.author = req.body.author;
    entry.location = req.body.location;
    entry.day = req.body.day;

    res.json(entry);
});

// #7: publish a draft to the official log
app.post("/api/entries/:id/publish", requirePermission("publish:entries"), (req, res) => {
    const entry = entries.find((e) => e.id === Number(req.params.id));
    if (!entry) {
        res.status(404).json({ error: "not_found" });
        return;
    }

    // The only route that can change status.
    // Publishing something already published just leaves it published
    entry.status = "published";
    res.json(entry);
});
// #8: delete an entry
app.delete("/api/entries/:id", requirePermission("delete:entries"), (req, res) => {
    // findIndex gives the position in the array, or -1 if not found
    const index = entries.findIndex((e) => e.id === Number(req.params.id));
    if (index === -1) {
        res.status(404).json({ error: "not_found" });
        return;
    }

    // splice(index, 1) removes 1 item at that position
    entries.splice(index, 1);

    // 204 No Content: "done, and there's nothing to send back"
    res.status(204).end();
});
// #11: every recorded write and denied request, newest first
app.get("/api/audit-logs", requirePermission("read:audit-logs"), (_req, res) => {
    // reverse() flips the array it's called on, so flip a copy, not the real log
    res.json([...auditEntries].reverse());
});
// #9: every recorded change and denied request for one entry, oldest first
app.get("/api/entries/:id/history", requirePermission("read:audit-logs"), (req, res) => {
    const id = Number(req.params.id);
    // filter keeps every line whose entryId matches. It already makes a new array
    res.json(auditEntries.filter((line) => line.entryId === id));
});
// Turns one value into a safe CSV cell
function csvCell(value: string | number | null): string {
    const text = value === null ? "" : String(value);
    // Wrap every cell in quotes, and double any quotes inside,
    // so a comma or quote in the data can't break the columns
    return `"${text.replaceAll('"', '""')}"`;
}

// #12: download the whole audit log as a CSV file
app.get("/api/audit-logs/export", requirePermission("export:audit-logs"), (_req, res) => {
    const header = "id,at,userId,method,path,status,entryId";

    // One text line per audit entry, cells joined by commas
    const rows = auditEntries.map((line) =>
        [line.id, line.at, line.userId, line.method, line.path, line.status, line.entryId]
            .map(csvCell)
            .join(",")
    );

    // The header first, then every row, one per line
    const csv = [header, ...rows].join("\n");

    res.type("text/csv"); // "this is CSV, not JSON"
    res.attachment("audit-log.csv"); // "download it, and call it audit-log.csv"
    res.send(csv);
});
// Counts how many entries share each value of one field.
// Like { "Command": 1, "Level 3 Deep Mine": 2 }
function countBy(field: "location" | "status" | "author") {
    const counts: Record<string, number> = {};
    for (const entry of entries) {
        const key = entry[field];
        // First time we see this value: start at 0, then add 1
        counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
}

// #10: entry counts by location, status and author
app.get("/api/reports/summary", requirePermission("read:reports"), (_req, res) => {
    res.json({
        total: entries.length,
        byLocation: countBy("location"),
        byStatus: countBy("status"),
        byAuthor: countBy("author")
    });
});
// #15: show the colony settings
app.get("/api/settings", requirePermission("read:settings"), (_req, res) => {
    res.json(settings);
});
// #16: change the colony settings (Admin only)
app.put("/api/settings", requirePermission("update:settings"), (req, res) => {
    const problem = checkSettingsFields(req.body);
    if (problem !== null) {
        res.status(400).json({ error: "bad_request", message: problem });
        return;
    }

    // Change the one settings object in place
    settings.colonyName = req.body.colonyName;
    settings.currentDay = req.body.currentDay;
    settings.oreQuota = req.body.oreQuota;
    settings.maxEntryLength = req.body.maxEntryLength;

    res.json(settings);
});
// #13: list the crew and their roles
app.get("/api/users", requirePermission("read:users"), async (_req, res) => {
    // Every user in the tenant, asking only for the fields we use
    const users = await managementApi("/users?fields=user_id,email,name&include_fields=true");

    // Each user's roles is a separate call. Promise.all runs them all at the same time
    const crew: CrewMember[] = await Promise.all(
        users.map(async (user: any) => {
            // user ids contain "|", which isn't safe in a URL, so encode it
            const roles = await managementApi(`/users/${encodeURIComponent(user.user_id)}/roles`);
            return {
                id: user.user_id,
                email: user.email,
                name: user.name,
                roles: roles.map((role: any) => role.name) // keep just the names
            };
        })
    );

    res.json(crew);
});
// #14: give a crew member one role (or none), replacing what they had
app.patch("/api/users/:id/roles", requirePermission("update:user-roles"), async (req, res) => {
    const userId = String(req.params.id);
    const roleName = req.body?.role; // like "Editor", or null for no role

    // An Admin removing their own Admin role could lock everyone out of this page
    if (userId === req.auth?.payload.sub) {
        res.status(400).json({ error: "bad_request", message: "you can't change your own role" });
        return;
    }

    // Find the role by name in Auth0's list. Only real roles (or null) are allowed
    const allRoles = await managementApi("/roles");
    const newRole = allRoles.find((role: any) => role.name === roleName);
    if (roleName !== null && !newRole) {
        res.status(400).json({
            error: "bad_request",
            message: "role must be Viewer, Editor, Auditor, Admin or null"
        });
        return;
    }

    const path = `/users/${encodeURIComponent(userId)}/roles`;

    // The user's current roles. A 404 from Auth0 means there's no such user
    let currentRoles: any[];
    try {
        currentRoles = await managementApi(path);
    } catch (err) {
        if (err instanceof ManagementApiError && err.status === 404) {
            res.status(404).json({ error: "not_found" });
            return;
        }
        throw err; // anything else is a real server problem: the error handler answers 500
    }

    // Take away every current role...
    if (currentRoles.length > 0) {
        await managementApi(path, "DELETE", { roles: currentRoles.map((role: any) => role.id) });
    }
    // ...then give the new one, unless the new role is "none"
    if (newRole) {
        await managementApi(path, "POST", { roles: [newRole.id] });
    }

    res.json({ id: userId, roles: newRole ? [newRole.name] : [] });
});
// Error handler: turns every error into JSON instead of Express's HTML page.
// Express knows it's an error handler because it has FOUR parameters.
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    // Token problems from checkJwt carry a status (401); anything else is our bug
    if (err instanceof UnauthorizedError) {
        res.status(err.status).json({ error: "unauthorized", message: err.message });
        return;
    }
    // Unexpected error: log the details for us, send a plain message to the caller
    console.error(err);
    res.status(500).json({ error: "server_error" });
});
// Start listening for requests
app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
});
