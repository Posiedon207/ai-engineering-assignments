import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import NewSubmission from "./pages/NewSubmission.jsx";
import Rubrics from "./pages/Rubrics.jsx";
import Submissions from "./pages/Submissions.jsx";

const PAGES = { Submissions, "New submission": NewSubmission, Rubrics };

export default function App() {
  const [page, setPage] = useState("Submissions");
  const [data, setData] = useState(null);
  const [selectedId, setSelectedId] = useState("");
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setError("");
    try {
      const [rubrics, submissions] = await Promise.all([api("/rubrics"), api("/submissions")]);
      setData({ rubrics, submissions });
    } catch (e) {
      setError(e.message);
    }
  }, []);
  useEffect(() => void reload(), [reload]);

  const Page = PAGES[page];
  return (
    <>
      <header>
        <div>
          <span className="brand">Project Reviewer</span>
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
            <button className="button quiet" onClick={reload}>Try again</button>
          </div>
        )}
        {data === null ? (
          !error && <p role="status">Loading…</p>
        ) : (
          <Page
            {...data}
            reload={reload}
            selectedId={selectedId}
            select={setSelectedId}
            openSubmission={async (id) => {
              setSelectedId(id);
              await reload();
              setPage("Submissions");
            }}
          />
        )}
      </main>
    </>
  );
}
