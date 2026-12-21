import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
// Auth0's React library: handles login, logout and tokens for us
import { Auth0Provider } from "@auth0/auth0-react";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <Auth0Provider
            domain={import.meta.env.VITE_AUTH0_DOMAIN}
            clientId={import.meta.env.VITE_AUTH0_CLIENT_ID}
            authorizationParams={{
                // after login the user is returned here( this must be allowed in the auth0 application URL callabck settings)
                redirect_uri: window.location.origin,
                // ask for an access token for the API, so it carries the aud and permissions
                audience: import.meta.env.VITE_AUTH0_AUDIENCE
            }}>
            <App />
        </Auth0Provider>
    </StrictMode>
);
