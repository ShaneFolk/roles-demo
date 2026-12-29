import type { NextFunction, Request, Response } from "express";
import type { AuditEntry } from "./types.js";

// Every recorded line lives here, in memory like the entries
export const auditEntries: AuditEntry[] = [];
let nextAuditId = 1;

// Records every write (anything but GET) and every 403, after the answer is sent
export function auditLog(req: Request, res: Response, next: NextFunction) {
    // Save the path now. Like "/api/entries/5/publish", without any ?query
    const path = req.originalUrl.split("?")[0] ?? "";

    // "finish" fires once the response has been sent, so the status code is final
    res.on("finish", () => {
        const isWrite = req.method !== "GET";
        const isDenied = res.statusCode === 403;
        if (!isWrite && !isDenied) {
            return; // a normal read: not worth recording
        }

        // "/api/entries/5/publish" splits into ["", "api", "entries", "5", "publish"]
        const parts = path.split("/");
        // A route can name the entry in res.locals; otherwise read it from the path
        const entryIdFromPath = parts[2] === "entries" && parts[3] ? Number(parts[3]) : null;
        const entryId = res.locals.entryId ?? entryIdFromPath;

        auditEntries.push({
            id: nextAuditId,
            at: new Date().toISOString(),
            userId: String(req.auth?.payload.sub ?? "unknown"),
            method: req.method,
            path,
            status: res.statusCode,
            entryId
        });
        nextAuditId = nextAuditId + 1;
    });

    // Let the request carry on to its route right away
    next();
}
