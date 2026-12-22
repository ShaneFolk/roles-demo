import { useCallback } from "react";
import { useAuth0 } from "@auth0/auth0-react";

// Read the API address once and fail fast if its missing
const API_URL = import.meta.env.VITE_API_URL;
if (!API_URL) {
    throw new Error("Missing VITE_API_URL in frontend/.env (see .env.example)");
}

// A custom hook so any component can call useApi() and get back a function
// that calls our API with the access token attached
export function useApi() {
    const { getAccessTokenSilently } = useAuth0();
    // useCallback will keep the same function between renders
    // its safe to list in a useEffect [] without an endless loop
    return useCallback(
        async (path: string) => {
            // Get the access token: from memory, or a fresh one if it expired
            const token = await getAccessTokenSilently();
            // send it as "Authorization: Bearer <token>", which checkJwt looks for
            const res = await fetch(`${API_URL}${path}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!res.ok) throw new Error(`API answered ${res.status}`);
            return res.json();
        },
        [getAccessTokenSilently]
    );
}
