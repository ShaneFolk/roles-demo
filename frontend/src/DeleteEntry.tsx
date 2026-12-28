import { useEffect, useState } from "react";
import { NavLink, useNavigate, useParams } from "react-router";
import { useApi } from "./useApi";
import ApiError from "./ApiError";
import type { LogEntry } from "./types";

// Page for endpoint #8: confirm, then delete an entry
function DeleteEntry() {
  const { id } = useParams();
  const callApi = useApi();
  const navigate = useNavigate();
  const [entry, setEntry] = useState<LogEntry | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [working, setWorking] = useState(false);

  // Load the entry (#4) so the user sees what they are deleting
  useEffect(() => {
    callApi(`/api/entries/${id}`)
      .then((data: LogEntry) => setEntry(data))
      .catch((err) => setError(err));
  }, [callApi, id]);

  // Runs when the button is clicked. No body: the id in the path is enough
  function handleDelete() {
    setWorking(true);
    setError(null);
    callApi(`/api/entries/${id}`, "DELETE")
      .then(() => navigate("/entries"))
      .catch((err) => {
        setError(err);
        setWorking(false);
      });
  }

  return (
    <section>
      <h2>Delete entry</h2>
      {error !== null && <ApiError error={error} />}
      {!entry && error === null && <p>Loading...</p>}
      {entry && (
        <>
          <p>Delete "{entry.title}"? This can't be undone.</p>
          <button onClick={handleDelete} disabled={working}>
            {working ? "Deleting..." : "Delete"}
          </button>{" "}
          <NavLink to={`/entries/${id}`}>Cancel</NavLink>
        </>
      )}
    </section>
  );
}

export default DeleteEntry;