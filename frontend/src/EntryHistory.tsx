import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { useApi } from "./useApi";
import ApiError from "./ApiError";
import type { AuditEntry } from "./types";

// Page for endpoint #9: the story of one entry, oldest first
function EntryHistory() {
  const { id } = useParams();
  const callApi = useApi();
  const [lines, setLines] = useState<AuditEntry[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    callApi(`/api/entries/${id}/history`)
      .then((data: AuditEntry[]) => setLines(data))
      .catch((err) => setError(err));
  }, [callApi, id]);

  return (
    <section>
      <h2>History of entry #{id}</h2>
      {error !== null && <ApiError error={error} />}
      {!lines && error === null && <p>Loading...</p>}
      {/* An empty list is a real answer: nothing has happened to this entry yet */}
      {lines && lines.length === 0 && <p>No recorded changes for this entry.</p>}
      {lines && lines.length > 0 && (
        <ol>
          {lines.map((line) => (
            <li key={line.id}>
              {new Date(line.at).toLocaleString()}: {line.userId} sent {line.method} {line.path} and got{" "}
              {line.status === 403 ? "DENIED [403]" : line.status}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

export default EntryHistory;
