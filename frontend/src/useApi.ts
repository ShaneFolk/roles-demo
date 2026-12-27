import { useCallback } from "react";
import { useAuth0 } from "@auth0/auth0-react";

// Read the API address once and fail fast if its missing
const API_URL = import.meta.env.VITE_API_URL;
if (!API_URL) {
    throw new Error("Missing VITE_API_URL in frontend/.env (see .env.example)");
}

// An error that remembers the API's status code and missing permissions
export class ApiRequestError extends Error {
    status: number;
    needs: string | undefined;

    constructor(status: number, needs: string | undefined) {
        super(`API answered ${status}`); // sets the normal .message
        this.status = status;
        this.needs = needs;
    }
}
// A custom hook so any component can call useApi() and get back a function
// that calls our API with the access token attached
export function useApi() {
    const { getAccessTokenSilently } = useAuth0();
    // useCallback will keep the same function between renders
    // its safe to list in a useEffect [] without an endless loop
    return useCallback(
        async (path: string, method = "GET", body?: unknown) => {
            // Get the access token: from memory, or a fresh one if it expired
            const token = await getAccessTokenSilently();

            // Always send the token. Only say "this is JSON" when there's a body
            const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
            if (body !== undefined) {
                headers["Content-Type"] = "application/json";
            }
            const res = await fetch(`${API_URL}${path}`, {
                method,
                headers,
                // fetch sends text, so turn the object into a JSON string
                body: body === undefined ? null : JSON.stringify(body)
            });
            if (!res.ok) {
                // Our backend always answers errors with JSON like { error, needs }
                const errorBody = await res.json();
                throw new ApiRequestError(res.status, errorBody.needs);
            }
            // 204 No Content has no body, so there's nothing to read
            if (res.status === 204) {
                return null;
            }
            return res.json(); // success: hand the data back to whoever called callApi
        },
        [getAccessTokenSilently]
    );
}
