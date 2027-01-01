// index.ts already stops the server at startup if any of these are missing
const issuer = process.env.AUTH0_ISSUER_BASE_URL ?? "";
const clientId = process.env.AUTH0_MGMT_CLIENT_ID ?? "";
const clientSecret = process.env.AUTH0_MGMT_CLIENT_SECRET ?? "";

// The issuer may end with "/"; drop it so we can add paths cleanly
const baseUrl = issuer.endsWith("/") ? issuer.slice(0, -1) : issuer;

// The token is reused until it nearly expires, so we don't ask Auth0 every time
let cachedToken: string | null = null;
let expiresAt = 0; // when it expires, in milliseconds since 1970 (like Date.now())

// Trades the backend's client ID and secret for a Management API token
async function getManagementToken(): Promise<string> {
    // Still good for at least another minute? Reuse it
    if (cachedToken !== null && Date.now() < expiresAt - 60_000) {
        return cachedToken;
    }

    const res = await fetch(`${baseUrl}/oauth/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            grant_type: "client_credentials", // "I'm logging in as myself, not a user"
            client_id: clientId,
            client_secret: clientSecret,
            audience: `${baseUrl}/api/v2/` // the Management API's identifier
        })
    });
    if (!res.ok) {
        throw new Error(`Could not get a Management API token (${res.status})`);
    }

    const data = await res.json();
    cachedToken = data.access_token;
    expiresAt = Date.now() + data.expires_in * 1000; // expires_in is in seconds
    return data.access_token;
}

// An error that remembers the Management API's status code
// (the backend twin of ApiRequestError in the frontend)
export class ManagementApiError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

// Calls the Management API with the backend's own token.
// Same shape as callApi in the frontend: path, method, optional body
export async function managementApi(path: string, method = "GET", body?: unknown) {
    const token = await getManagementToken();

    const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
    if (body !== undefined) {
        headers["Content-Type"] = "application/json";
    }

    const res = await fetch(`${baseUrl}/api/v2${path}`, {
        method,
        headers,
        body: body === undefined ? null : JSON.stringify(body)
    });
    if (!res.ok) {
        throw new ManagementApiError(
            res.status,
            `Management API answered ${res.status} for ${method} ${path}`
        );
    }
    if (res.status === 204) {
        return null;
    }
    return res.json();
}
