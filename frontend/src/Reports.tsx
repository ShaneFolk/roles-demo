import { useEffect, useState } from "react";
import { useApi } from "./useApi";
import ApiError from "./ApiError";
import type { ReportSummary } from "./types";

// A small component: one heading and one count per line.
// Used three times below, once for each kind of count
function CountList({ title, counts }: { title: string; counts: Record<string, number> }) {
  return (
    <>
      <h3>{title}</h3>
      <ul>
        {/* Object.entries turns { Command: 1 } into [["Command", 1]] so we can map it */}
        {Object.entries(counts).map(([name, count]) => (
          <li key={name}>
            {name}: {count}
          </li>
        ))}
      </ul>
    </>
  );
}

// Page for endpoint #10: entry counts by location, status and author
function Reports() {
  const callApi = useApi();
  const [report, setReport] = useState<ReportSummary | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    callApi("/api/reports/summary")
      .then((data: ReportSummary) => setReport(data))
      .catch((err) => setError(err));
  }, [callApi]);

  return (
    <section>
      <h2>Reports</h2>
      {error !== null && <ApiError error={error} />}
      {!report && error === null && <p>Loading...</p>}
      {report && (
        <>
          <p>Total entries: {report.total}</p>
          <CountList title="By location" counts={report.byLocation} />
          <CountList title="By status" counts={report.byStatus} />
          <CountList title="By author" counts={report.byAuthor} />
        </>
      )}
    </section>
  );
}

export default Reports;