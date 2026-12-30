import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import { useApi } from "./useApi";
import ApiError from "./ApiError";
import type { Settings } from "./types";

// Page for endpoint #15: show the colony settings
function SettingsPage() {
  const callApi = useApi();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    callApi("/api/settings")
      .then((data: Settings) => setSettings(data))
      .catch((err) => setError(err));
  }, [callApi]);

  return (
    <section>
      <h2>Colony settings</h2>
      {error !== null && <ApiError error={error} />}
      {!settings && error === null && <p>Loading...</p>}
      {settings && (
        <>
          <p>Colony name: {settings.colonyName}</p>
          <p>Current day: {settings.currentDay} of 30</p>
          <p>Ore quota: {settings.oreQuota} tonnes per day</p>
          <p>Max entry length: {settings.maxEntryLength} characters</p>
          {/* Shown to everyone who can read settings. The backend decides who may save */}
          <NavLink to="/settings/edit">Edit settings</NavLink>
        </>
      )}
    </section>
  );
}

export default SettingsPage;