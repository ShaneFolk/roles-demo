import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router";
import { useApi } from "./useApi";
import ApiError from "./ApiError";
import type { CrewMember } from "./types";
 
// The choices in the dropdown. "" stands for "No role"
const roleChoices = ["Viewer", "Editor", "Auditor", "Admin"];
 
// Page for endpoint #14: pick a new role for one crew member
function ChangeRole() {
  // React Router gives the id back already decoded, "|" and all
  const { id } = useParams();
  const callApi = useApi();
  const navigate = useNavigate();
 
  const [member, setMember] = useState<CrewMember | null>(null);
  const [choice, setChoice] = useState("");
  const [error, setError] = useState<unknown>(null);
  const [saving, setSaving] = useState(false);
 
  // There is no "one user" endpoint, so load the roster (#13) and find this member
  useEffect(() => {
    callApi("/api/users")
      .then((data: CrewMember[]) => {
        const found = data.find((m) => m.id === id);
        if (!found) {
          setError(new Error("No crew member with that id."));
          return;
        }
        setMember(found);
        setChoice(found.roles[0] ?? ""); // start on their current role
      })
      .catch((err) => setError(err));
  }, [callApi, id]);
 
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
 
    // The API wants a role name, or null for no role
    const role = choice === "" ? null : choice;
    callApi(`/api/users/${encodeURIComponent(id ?? "")}/roles`, "PATCH", { role })
      .then(() => navigate("/users"))
      .catch((err) => {
        setError(err);
        setSaving(false);
      });
  }
 
  return (
    <section>
      <h2>Change role</h2>
      {error !== null && <ApiError error={error} />}
      {!member && error === null && <p>Loading...</p>}
      {member && (
        <form onSubmit={handleSubmit}>
          <p>
            {member.name} ({member.email})
          </p>
          <p>
            <label>
              New role{" "}
              <select value={choice} onChange={(e) => setChoice(e.target.value)}>
                {roleChoices.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
                <option value="">No role</option>
              </select>
            </label>
          </p>
          <p>They will see the new role after they log out and log in again.</p>
          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save role"}
          </button>
        </form>
      )}
    </section>
  );
}
 
export default ChangeRole;
 