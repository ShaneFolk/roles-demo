import { useEffect, useState } from "react";
import { NavLink, useParams } from "react-router";
import { useApi } from "./useApi";
import ApiError from "./ApiError";
import type { LogEntry } from "./types";

// Page for endpoint #4: one log entry, like /entries/3
function LogEntryPage() {
    // useParams reads the :id placeholder from the address
    const { id } = useParams();
    const callApi = useApi();
    const [entry, setEntry] = useState<LogEntry | null>(null);
    const [error, setError] = useState<unknown>(null);

    // Runs again if the id in the address changes
    useEffect(() => {
        callApi(`/api/entries/${id}`)
            .then((data: LogEntry) => setEntry(data))
            .catch((err) => setError(err));
    }, [callApi, id]);

    return (
        <section>
            <h2>Log entry</h2>
            {error !== null && <ApiError error={error} />}
            {!entry && error === null && <p>Loading...</p>}
            {entry && (
                <article>
                    <h3>{entry.title}</h3>
                    <p>
                        Day {entry.day} · {entry.location} · {entry.author} · {entry.status}
                    </p>
                    <p>{entry.body}</p>
                    <NavLink to={`/entries/${entry.id}/edit`}>Edit</NavLink>
                    {" | "}
                    <NavLink to={`/entries/${entry.id}/publish`}>Publish</NavLink>
                    {" | "}
                    <NavLink to={`/entries/${entry.id}/delete`}>Delete</NavLink>
                    {" | "}
                    <NavLink to={`/entries/${entry.id}/history`}>History</NavLink>
                </article>
            )}
        </section>
    );
}

export default LogEntryPage;
