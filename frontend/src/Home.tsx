// useState holds the values that change
// useEffect runs code after the page is drawn
import { useEffect, useState } from "react";
// Read the API address from frontend/.env
const API_URL = import.meta.env.VITE_API_URL;
// The shape of the JSON that /api/public/status sends back
type Status = {
    station: string;
    status: string;
};

function Home() {
    // null = not loaded yet
    const [status, setStatus] = useState<Status | null>(null);
    // holds a message if the call fails
    const [error, setError] = useState<string | null>(null);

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
            <h2>Colony status</h2>
            {/* Show exactly one of these three lines */}
            {error && <p>API error: {error}</p>}
            {!status && !error && <p>Contacting server...</p>}
            {status && (
                <p>
                    {status.station}: {status.status}
                </p>
            )}
        </main>
    );
}
export default Home;
