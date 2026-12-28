import { useEffect, useState } from "react";
import { NavLink, useNavigate, useParams } from "react-router";
import { useApi } from "./useApi";
import ApiError from "./ApiError";
import type { LogEntry } from "./types";

// Page for endpoint #7: confirm, then publish a draft
function PublishEntry() {
  const { id } = useParams();
  const callApi = useApi();
  const navigate = useNavigate();
  const [entry, setEntry] = useState<LogEntry | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [working, setWorking] = useState(false);

  // Load the entry (#4) so the user sees what they are publishing
  useEffect(() => {
    callApi(`/api/entries/${id}`)
      .then((data: LogEntry) => setEntry(data))
      .catch((err) => setError(err));
  }, [callApi, id]);

  // Runs when the button is clicked. No body: the id in the path is enough
  function handlePublish() {
    setWorking(true);
    setError(null);
    callApi(`/api/entries/${id}/publish`, "POST")
      .then(() => navigate(`/entries/${id}`))
      .catch((err) => {
        setError(err);
        setWorking(false);
      });
  }

  return (
    <section>
      <h2>Publish entry</h2>
      {error !== null && <ApiError error={error} />}
      {!entry && error === null && <p>Loading...</p>}
      {entry && (
        <>
          <p>Publish "{entry.title}" to the official log?</p>
          {entry.status === "published" && <p>This entry is already published.</p>}
          <button onClick={handlePublish} disabled={working}>
            {working ? "Publishing..." : "Publish"}
          </button>{" "}
          <NavLink to={`/entries/${id}`}>Cancel</NavLink>
        </>
      )}
    </section>
  );
}

export default PublishEntry;