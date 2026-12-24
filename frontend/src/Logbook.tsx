import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import { useApi } from "./useApi";
import ApiError from "./ApiError";
import type { LogEntry } from "./types";

// Page for endpoint #3: every log entry
function Logbook() {
  const callApi = useApi();
  const [entries, setEntries] = useState<LogEntry[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    callApi("/api/entries")
      .then((data: LogEntry[]) => setEntries(data))
      .catch((err) => setError(err));
  }, [callApi]);

  return (
    <section>
      <h2>Logbook</h2>
      {error !== null && <ApiError error={error} />}
      {!entries && error === null && <p>Loading...</p>}
      {entries && (
        <ul>
          {/* Each entry links to its own page, /entries/3 and so on */}
          {entries.map((entry) => (
            <li key={entry.id}>
              <NavLink to={`/entries/${entry.id}`}>
                Day {entry.day}: {entry.title}
              </NavLink>{" "}
              ({entry.author}, {entry.location}, {entry.status})
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default Logbook;