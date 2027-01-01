// useAuth0 gives any component the login state and the login/logout functions
import { useAuth0 } from "@auth0/auth0-react";
import MyAccess from "./MyAccess";
// NavLink changes pages without reloading the app (and marks the current page);
// Routes/Route pick which page to show
import { NavLink, Route, Routes } from "react-router";
import Home from "./Home";
import Logbook from "./Logbook";
import LogEntryPage from "./LogEntryPage";
import NewEntry from "./NewEntry";
import EditEntry from "./EditEntry";
import PublishEntry from "./PublishEntry";
import DeleteEntry from "./DeleteEntry";
import AuditLog from "./AuditLog";
import EntryHistory from "./EntryHistory";
import ExportAuditLog from "./ExportAuditLog";
import Reports from "./Reports";
import SettingsPage from "./SettingsPage";
import EditSettings from "./EditSettings";
import CrewRoster from "./CrewRoster";
import ChangeRole from "./ChangeRole";
function App() {
    const { isLoading, isAuthenticated, user, loginWithRedirect, logout } = useAuth0();

    return (
        <main>
            <h1>Carrow Deep</h1>
            <nav>
                <NavLink to="/">Home</NavLink> |{" "}
                <NavLink to="/me">My access</NavLink> |{" "}
                <NavLink to="/entries">Logbook</NavLink> |{" "}
                <NavLink to="/entries/new">New entry</NavLink>|{" "}
                <NavLink to="/audit-logs">Audit log</NavLink>|{" "}
                <NavLink to="/audit-logs/export">Export</NavLink>|{" "}
                <NavLink to="/reports">Reports</NavLink>|{" "}
                <NavLink to="/settings">Settings</NavLink>|{" "}
                <NavLink to="/users">Crew</NavLink> 
                
            </nav>
            {/* While Auth0 checks if we're logged in */}
            {isLoading && <p>Checking login...</p>}

            {/* Logged out: show the login button */}
            {!isLoading && !isAuthenticated && (
                <button onClick={() => loginWithRedirect()}>Log in</button>
            )}

            {/* Logged in: show who, and a logout button */}
            {isAuthenticated && (
                <div>
                    <p>Logged in as {user?.email}</p>
                    <button
                        onClick={() =>
                            logout({ logoutParams: { returnTo: window.location.origin } })
                        }>
                        Log out
                    </button>
                </div>
            )}
            {/* Show the page that matches the current address */}
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/entries" element={<Logbook />} />
                <Route path="/me" element={<MyAccess />} />
                <Route path="/entries/:id" element={<LogEntryPage />} />
                <Route path="/entries/new" element={<NewEntry />} />
                <Route path="/entries/:id/edit" element={<EditEntry />} />
                <Route path="/entries/:id/publish" element={<PublishEntry />} />
                <Route path="/entries/:id/delete" element={<DeleteEntry />} />
                <Route path="/audit-logs" element={<AuditLog />} />
                <Route path="/entries/:id/history" element={<EntryHistory />} />
                <Route path="/audit-logs/export" element={<ExportAuditLog />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/settings/edit" element={<EditSettings />} />
                <Route path="/users" element={<CrewRoster />} />
                <Route path="/users/:id/roles" element={<ChangeRole />} />
            </Routes>
        </main>
    );
}
export default App;
