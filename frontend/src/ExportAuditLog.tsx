import { useState } from "react";
import { useDownload } from "./useApi";
import ApiError from "./ApiError";

// Page for endpoint #12: download the audit log as a CSV file
function ExportAuditLog() {
  const download = useDownload();
  const [error, setError] = useState<unknown>(null);
  const [working, setWorking] = useState(false);

  function handleExport() {
    setWorking(true);
    setError(null);
    download("/api/audit-logs/export", "audit-log.csv")
      .catch((err) => setError(err))
      // finally runs after success OR failure, so the button always comes back
      .finally(() => setWorking(false));
  }

  return (
    <section>
      <h2>Export audit log</h2>
      <p>Downloads every write and denied request as a CSV file for Excel or Google Sheets.</p>
      {error !== null && <ApiError error={error} />}
      <button onClick={handleExport} disabled={working}>
        {working ? "Preparing..." : "Download CSV"}
      </button>
    </section>
  );
}

export default ExportAuditLog;