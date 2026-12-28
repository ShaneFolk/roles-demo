import { useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { useApi } from "./useApi";
import ApiError from "./ApiError";
import { locations } from "./types";
import type { Location, LogEntry } from "./types";

// Page for endpoint #5: write a new draft entry
function NewEntry() {
    const callApi = useApi();
    // useNavigate gives a function that changes the page from code
    const navigate = useNavigate();

    // One piece of state per form field. The inputs show these values
    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");
    const [author, setAuthor] = useState("");
    const [location, setLocation] = useState<Location>("Command");
    const [day, setDay] = useState(1);

    const [error, setError] = useState<unknown>(null);
    const [saving, setSaving] = useState(false);

    // Runs when the form is submitted (button click or Enter)
    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        // Stop the browser's old-style submit, which would reload the whole page
        event.preventDefault();
        setSaving(true);
        setError(null);

        callApi("/api/entries", "POST", { title, body, author, location, day })
            // 201: go straight to the new entry's page
            .then((created: LogEntry) => navigate(`/entries/${created.id}`))
            .catch((err) => {
                setError(err);
                setSaving(false);
            });
    }

    return (
        <section>
            <h2>New entry</h2>
            {error !== null && <ApiError error={error} />}
            <form onSubmit={handleSubmit}>
                <p>
                    <label>
                        Title{" "}
                        <input value={title} onChange={(e) => setTitle(e.target.value)} required />
                    </label>
                </p>
                <p>
                    <label>
                        Author{" "}
                        <input
                            value={author}
                            onChange={(e) => setAuthor(e.target.value)}
                            required
                        />
                    </label>
                </p>
                <p>
                    <label>
                        Location{" "}
                        {/* The value can only be one of our options, so "as Location" is safe */}
                        <select
                            value={location}
                            onChange={(e) => setLocation(e.target.value as Location)}>
                            {locations.map((loc) => (
                                <option key={loc} value={loc}>
                                    {loc}
                                </option>
                            ))}
                        </select>
                    </label>
                </p>
                <p>
                    <label>
                        Day {/* Inputs always give text, so Number() turns "5" into 5 */}
                        <input
                            type="number"
                            min={1}
                            max={30}
                            value={day}
                            onChange={(e) => setDay(Number(e.target.value))}
                            required
                        />
                    </label>
                </p>
                <p>
                    <label>
                        Entry
                        <br />
                        <textarea
                            rows={6}
                            cols={50}
                            value={body}
                            onChange={(e) => setBody(e.target.value)}
                            required
                        />
                    </label>
                </p>
                <button type="submit" disabled={saving}>
                    {saving ? "Saving..." : "Save draft"}
                </button>
            </form>
        </section>
    );
}

export default NewEntry;
