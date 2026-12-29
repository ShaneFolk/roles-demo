import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import { useApi } from "./useApi";
import ApiError from "./ApiError";
import type { AuditEntry } from "./types";

// Page for endpoint #11: every write and every 403, newest first
function AuditLog() {
  const callApi = useApi();
  const [lines, setLines] = useState<AuditEntry[] | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    callApi("/api/audit-logs")
      .then((data: AuditEntry[]) => setLines(data))
      .catch((err) => setError(err));
  }, [callApi]);

  return (
    <section>
      <h2>Audit log</h2>
      {error !== null && <ApiError error={error} />}
      {!lines && error === null && <p>Loading...</p>}
      {lines && lines.length === 0 && <p>Nothing recorded yet.</p>}
      {lines && lines.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>User</th>
              <th>Request</th>
              <th>Answer</th>
              <th>Entry</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={line.id}>
                {/* toLocaleString shows the time in the viewer's own time zone */}
                <td>{new Date(line.at).toLocaleString()}</td>
                <td>{line.userId}</td>
                <td>
                  {line.method} {line.path}
                </td>
                {/* Denied requests stand out, with the real code still shown */}
                <td>{line.status === 403 ? "DENIED [403]" : line.status}</td>
                <td>
                  {line.entryId !== null && (
                    <NavLink to={`/entries/${line.entryId}/history`}>#{line.entryId} history</NavLink>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default AuditLog;
