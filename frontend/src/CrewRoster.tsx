import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import { useApi } from "./useApi";
import ApiError from "./ApiError";
import type { CrewMember } from "./types";
 
// Page for endpoint #13: every crew member and their role
function CrewRoster() {
  const callApi = useApi();
  const [crew, setCrew] = useState<CrewMember[] | null>(null);
  const [error, setError] = useState<unknown>(null);
 
  useEffect(() => {
    callApi("/api/users")
      .then((data: CrewMember[]) => setCrew(data))
      .catch((err) => setError(err));
  }, [callApi]);
 
  return (
    <section>
      <h2>Crew roster</h2>
      {error !== null && <ApiError error={error} />}
      {!crew && error === null && <p>Loading...</p>}
      {crew && (
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {crew.map((member) => (
              <tr key={member.id}>
                <td>{member.name}</td>
                <td>{member.email}</td>
                {/* join turns ["Editor"] into "Editor"; an empty list means no role */}
                <td>{member.roles.length > 0 ? member.roles.join(", ") : "No role"}</td>
                <td>
                  {/* The id contains "|", so encode it for the page address too */}
                  <NavLink to={`/users/${encodeURIComponent(member.id)}/roles`}>Change role</NavLink>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
 
export default CrewRoster;
 