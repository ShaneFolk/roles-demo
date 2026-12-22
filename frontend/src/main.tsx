import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
// Auth0's React library: handles login, logout and tokens for us
import { Auth0Provider } from "@auth0/auth0-react";
// Lets the app show different pages for different addresses
import { BrowserRouter } from "react-router";
// Read settings from frontend/.env once
const domain = import.meta.env.VITE_AUTH0_DOMAIN;
const clientId = import.meta.env.VITE_AUTH0_CLIENT_ID;
const audience = import.meta.env.VITE_AUTH0_AUDIENCE;

// Fail fast: stop if a setting is missing. After this, TypeScript knows they're strings.
if (!domain || !clientId || !audience) {
    throw new Error("Missing a setting in frontend/.env (see .env.example)");
}

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <BrowserRouter>
            <Auth0Provider
                domain={domain}
                clientId={clientId}
                authorizationParams={{
                    // after login the user is returned here( this must be allowed in the auth0 application URL callabck settings)
                    redirect_uri: window.location.origin,
                    // ask for an access token for the API, so it carries the aud and permissions
                    audience: audience
                }}>
                <App />
            </Auth0Provider>
        </BrowserRouter>
    </StrictMode>
);
