// useState holds the values that change
// useEffect runs code after the page is drawn
import { useEffect, useState } from "react";
// useAuth0 gives any component the login state and the login/logout functions
import { useAuth0 } from "@auth0/auth0-react";
import MyAccess from "./MyAccess";
const API_URL = import.meta.env.VITE_API_URL;
// The shape of the JSON that /api/public/status sends back
type Status = {
    station: string;
    status: string;
};

function App() {
    // null = not loaded yet
    const [status, setStatus] = useState<Status | null>(null);
    // holds a message if the call fails
    const [error, setError] = useState<string | null>(null);
    const { isLoading, isAuthenticated, user, loginWithRedirect, logout } = useAuth0();
    useEffect(() => {
        fetch(`${API_URL}/api/public/status`)
            .then((res) => {
                // fetch only fails on network errors, so check the status code our selves
                if (!res.ok) throw new Error(`API answered ${res.status}`);
                return res.json();
            })
            .then((data: Status) => setStatus(data))
            .catch((err: Error) => setError(err.message));
        // run this once, when the page first appears
    }, []);

    return (
        <main>
            <h1>Carrow Deep</h1>
            {/* Show exactly one of these three lines */}
            {error && <p>API error: {error}</p>}
            {!status && !error && <p>Contacting server...</p>}
            {status && (
                <p>
                    {status.station}: {status.status}
                </p>
            )}
            {/* While Auth0 checks if we're logged in */}
            {isLoading && <p>Checking login...</p>}

            {/* Logged out: show the login button */}
            {!isLoading && !isAuthenticated && (
                <button onClick={() => loginWithRedirect()}>Log in</button>
            )}

            {/* Logged in: show who, and a logout button */}
            {isAuthenticated && (
                <div>
                    <p>Logged in as {user?.email}</p>
                    <button
                        onClick={() =>
                            logout({ logoutParams: { returnTo: window.location.origin } })
                        }>
                        Log out
                    </button>
                    <MyAccess />
                </div>
                
            )}
        </main>
    );
}
export default App;
