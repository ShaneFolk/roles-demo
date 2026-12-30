import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { useApi } from "./useApi";
import ApiError from "./ApiError";
import type { Settings } from "./types";

// Page for endpoint #16: change the colony settings (Admin only)
function EditSettings() {
  const callApi = useApi();
  const navigate = useNavigate();

  // One piece of state per field, filled in after loading
  const [colonyName, setColonyName] = useState("");
  const [currentDay, setCurrentDay] = useState(1);
  const [oreQuota, setOreQuota] = useState(0);
  const [maxEntryLength, setMaxEntryLength] = useState(1000);

  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);

  // Step 1: load the current settings (#15) and copy them into the form
  useEffect(() => {
    callApi("/api/settings")
      .then((data: Settings) => {
        setColonyName(data.colonyName);
        setCurrentDay(data.currentDay);
        setOreQuota(data.oreQuota);
        setMaxEntryLength(data.maxEntryLength);
        setLoaded(true);
      })
      .catch((err) => setError(err));
  }, [callApi]);

  // Step 2: send every field (#16), then go back to the Settings page
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    callApi("/api/settings", "PUT", { colonyName, currentDay, oreQuota, maxEntryLength })
      .then(() => navigate("/settings"))
      .catch((err) => {
        setError(err);
        setSaving(false);
      });
  }

  return (
    <section>
      <h2>Edit settings</h2>
      {error !== null && <ApiError error={error} />}
      {!loaded && error === null && <p>Loading...</p>}
      {loaded && (
        <form onSubmit={handleSubmit}>
          <p>
            <label>
              Colony name{" "}
              <input value={colonyName} onChange={(e) => setColonyName(e.target.value)} required />
            </label>
          </p>
          <p>
            <label>
              Current day{" "}
              <input
                type="number"
                min={1}
                max={30}
                value={currentDay}
                onChange={(e) => setCurrentDay(Number(e.target.value))}
                required
              />
            </label>
          </p>
          <p>
            <label>
              Ore quota (tonnes per day){" "}
              <input
                type="number"
                min={0}
                value={oreQuota}
                onChange={(e) => setOreQuota(Number(e.target.value))}
                required
              />
            </label>
          </p>
          <p>
            <label>
              Max entry length (characters){" "}
              <input
                type="number"
                min={100}
                max={5000}
                value={maxEntryLength}
                onChange={(e) => setMaxEntryLength(Number(e.target.value))}
                required
              />
            </label>
          </p>
          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save settings"}
          </button>
        </form>
      )}
    </section>
  );
}

export default EditSettings;
