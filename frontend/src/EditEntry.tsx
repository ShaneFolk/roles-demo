import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { useApi } from "./useApi";
import ApiError from "./ApiError";
import { locations } from "./types";
import type { Location, LogEntry } from "./types";

// Page for endpoint #6: edit an entry, like /entries/3/edit
function EditEntry() {
  const { id } = useParams();
  const callApi = useApi();
  const navigate = useNavigate();

  // Same form fields as NewEntry. They start empty and get filled after loading
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [author, setAuthor] = useState("");
  const [location, setLocation] = useState<Location>("Command");
  const [day, setDay] = useState(1);

  // false until the entry has loaded, so we never show an empty form
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);

  // Step 1: load the entry (#4) and copy its values into the form
  useEffect(() => {
    callApi(`/api/entries/${id}`)
      .then((entry: LogEntry) => {
        setTitle(entry.title);
        setBody(entry.body);
        setAuthor(entry.author);
        setLocation(entry.location);
        setDay(entry.day);
        setLoaded(true);
      })
      .catch((err) => setError(err));
  }, [callApi, id]);

  // Step 2: send the edited values (#6), then go back to the entry's page
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    callApi(`/api/entries/${id}`, "PUT", { title, body, author, location, day })
      .then(() => navigate(`/entries/${id}`))
      .catch((err) => {
        setError(err);
        setSaving(false);
      });
  }

  return (
    <section>
      <h2>Edit entry</h2>
      {error !== null && <ApiError error={error} />}
      {!loaded && error === null && <p>Loading...</p>}
      {loaded && (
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
              <input value={author} onChange={(e) => setAuthor(e.target.value)} required />
            </label>
          </p>
          <p>
            <label>
              Location{" "}
              <select value={location} onChange={(e) => setLocation(e.target.value as Location)}>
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
              Day{" "}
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
              <textarea rows={6} cols={50} value={body} onChange={(e) => setBody(e.target.value)} required />
            </label>
          </p>
          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save changes"}
          </button>
        </form>
      )}
    </section>
  );
}

export default EditEntry;
