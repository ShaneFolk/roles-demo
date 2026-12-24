import { useEffect, useState } from "react";
import { useApi } from "./useApi";
import ApiError from "./ApiError";
// The shape of what GET /api/me sends back
type Me = {
    userId: string;
    permissions: string[];
};

function MyAccess() {
    const callApi = useApi();
    const [me, setMe] = useState<Me | null>(null);
    const [error, setError] = useState<unknown>(null);

    // ask the API who we are, once callApi is ready
    useEffect(() => {
        callApi("/api/me")
            .then((data: Me) => setMe(data))
            .catch((err) => setError(err));
    }, [callApi]);

    return (
        <section>
            <h2>My access</h2>
            {error !== null && <ApiError error={error} />}
            {!me && !error && <p>Loading...</p>}
            {me && (
                <div>
                    <p>User ID: {me.userId}</p>
                    <p>Permissions ({me.permissions.length}):</p>
                    {me.permissions.length === 0 && <p>None</p>}
                    <ul>
                        {/* permissions are unique so they work as a key */}
                        {me.permissions.map((p) => (
                            <li key={p}>{p}</li>
                        ))}
                    </ul>
                </div>
            )}
        </section>
    );
}

export default MyAccess;
