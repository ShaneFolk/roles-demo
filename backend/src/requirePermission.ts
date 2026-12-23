import type { NextFunction, Request, Response } from "express";
// Middleware that only lets the request through if the token
// carries the given permission. Without it you get a 403 forbidden
export function requirePermission(permission: string) {
    return (req: Request, res: Response, next: NextFunction) => {
        // checkJwt already ran, so req.auth holds the verified token's contents
        const permissions = req.auth?.payload.permissions;

        // TypeScript doesn't know what's in the token, so check it's really a list
        if (Array.isArray(permissions) && permissions.includes(permission)) {
            next(); // allowed: carry on to the route
            return;
        }
        res.status(403).json({ error: "forbidden", needs: permission });
    };
}
