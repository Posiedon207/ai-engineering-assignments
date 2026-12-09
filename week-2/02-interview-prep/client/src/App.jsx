import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import History from "./pages/History.jsx";
import Practice from "./pages/Practice.jsx";
import Profiles from "./pages/Profiles.jsx";

const PAGES = { Profiles, Practice, "Feedback history": History };

export default function App() {
  const [page, setPage] = useState("Profiles");
  const [profiles, setProfiles] = useState(null);
  const [profileId, setProfileId] = useState("");
  const [error, setError] = useState("");

  const loadProfiles = useCallback(async () => {
    setError("");
    try {
      const list = await api("/profiles");
      setProfiles(list);
      setProfileId((current) => current || list[0]?._id || "");
    } catch (e) {
      setError(e.message);
    }
  }, []);
  useEffect(() => void loadProfiles(), [loadProfiles]);

  const Page = PAGES[page];
  return (
    <>
      <header>
        <div>
          <span className="brand">Interview Prep</span>
          <nav aria-label="Main">
            {Object.keys(PAGES).map((name) => (
              <button key={name} aria-current={page === name ? "page" : undefined} onClick={() => setPage(name)}>
                {name}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main>
        {error && (
          <div role="alert" className="error">
            {error}{" "}
            <button className="button quiet" onClick={loadProfiles}>Try again</button>
          </div>
        )}
        {profiles === null ? (
          !error && <p role="status">Loading profiles…</p>
        ) : (
          <Page
            profiles={profiles}
            profileId={profileId}
            selectProfile={setProfileId}
            onCreated={async (profile) => {
              setProfileId(profile._id);
              await loadProfiles();
            }}
            goToPractice={() => setPage("Practice")}
          />
        )}
      </main>
    </>
  );
}
