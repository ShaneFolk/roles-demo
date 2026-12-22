// Express is the library used to turn this into a web server
import express from "express";
// cors adds the headers that tell the browser which other sites may read our responses
import cors from "cors";
// Auth0's library that checks access tokens
import { auth } from "express-oauth2-jwt-bearer";
// Node's built-in file reader
import fs from "node:fs";
// Turns YAML text into a JS object
import YAML from "yaml";
// Serves the interactive API docs page
import swaggerUi from "swagger-ui-express";
// App is the server. We attach the routes to it below
const app = express();
// Don't announce "x-powered-by: Express" to everyone
app.disable("x-powered-by");
// Read settings from backend/.env once
const issuerBaseURL = process.env.AUTH0_ISSUER_BASE_URL;
const audience = process.env.AUTH0_AUDIENCE;
const frontendOrigin = process.env.FRONTEND_ORIGIN;

// Fail fast: refuse to start if any setting is missing.
// After this check, TypeScript knows all three are strings (narrowing).
if (!issuerBaseURL || !audience || !frontendOrigin) {
  throw new Error("Missing a setting in backend/.env (see .env.example)");
}

// Only the Vite dev site may call this API from a browser
app.use(cors({ origin: frontendOrigin }));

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

// Endpoint #2: Who am I? Any valid token works, no permissions required
app.get("/api/me", (req,res) =>{
    // checkJwt verified the token and put the contents into req.auth
    const payload = req.auth?.payload;
    res.json({
        userId: payload?.sub,
        // ?? [] = if there is no permissions give back an empty list
        permissions: payload?.permissions ?? [],
    });
});
// Start listening for requests
app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});