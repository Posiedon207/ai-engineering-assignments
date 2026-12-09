import { useCallback, useEffect, useState } from "react";
import { api, useAction } from "../api.js";
import ReviewCard from "./ReviewCard.jsx";

export default function SubmissionDetail({ submission, onApproved }) {
  const [reviews, setReviews] = useState(null);
  const [loadError, setLoadError] = useState("");
  const { busy, error, run } = useAction();

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setReviews(await api(`/submissions/${submission._id}/reviews`));
    } catch (e) {
      setLoadError(e.message);
    }
  }, [submission._id]);
  useEffect(() => void load(), [load]);

  const generate = () =>
    run(async () => {
      await api(`/submissions/${submission._id}/reviews`, "POST");
      await load();
    });
  const hasApproved = reviews?.some((r) => r.status === "approved");

  return (
    <div>
      <section className="panel">
        <h2>{submission.projectName}</h2>
        <h3>Student's summary</h3>
        <p className="text">{submission.summary}</p>
        <h3>Code excerpt</h3>
        {submission.codeExcerpt ? <pre className="code" tabIndex={0}>{submission.codeExcerpt}</pre> : <p className="muted">None supplied.</p>}
        {error && <p role="alert" className="error">{error}</p>}
        <button className="button" disabled={busy || !reviews} onClick={generate}>
          {busy ? "Drafting feedback…" : reviews?.length ? "Generate another draft" : "Generate AI draft"}
        </button>
      </section>
      {loadError && (
        <section className="panel">
          <p role="alert" className="error">{loadError}</p>
          <button className="button quiet" onClick={load}>Try again</button>
        </section>
      )}
      {!reviews && !loadError && <p role="status">Loading reviews…</p>}
      {reviews?.map((r) => (
        <ReviewCard
          key={r._id}
          review={r}
          canApprove={!hasApproved}
          onApproved={async () => {
            await load();
            await onApproved();
          }}
        />
      ))}
    </div>
  );
}
