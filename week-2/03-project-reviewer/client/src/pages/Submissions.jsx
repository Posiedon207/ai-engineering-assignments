import SubmissionDetail from "./SubmissionDetail.jsx";

export default function Submissions({ submissions, selectedId, select, reload }) {
  const selected = submissions.find((s) => s._id === selectedId) ?? submissions[0];
  return (
    <>
      <h1>Submissions</h1>
      <p className="lead">The AI drafts feedback. Nothing is final until you approve it.</p>
      {!selected ? (
        <p className="panel">No submissions yet. Create a rubric, then add a submission.</p>
      ) : (
        <div className="split">
          <section className="panel" aria-label="All submissions">
            <ul className="list">
              {submissions.map((s) => (
                <li key={s._id}>
                  <button className="pick" aria-pressed={s._id === selected._id} onClick={() => select(s._id)}>
                    <strong>{s.projectName}</strong>
                    <span className={s.status === "pending" ? "tag waiting" : "tag"}>{s.status}</span>{" "}
                    <span className="muted">{s.rubricId?.title ?? "Rubric deleted"}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <SubmissionDetail key={selected._id} submission={selected} onApproved={reload} />
        </div>
      )}
    </>
  );
}
