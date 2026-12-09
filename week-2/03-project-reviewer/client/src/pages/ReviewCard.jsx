import { useState } from "react";
import { api, useAction } from "../api.js";

export default function ReviewCard({ review, canApprove, onApproved }) {
  const [text, setText] = useState(review.draftFeedback);
  const { busy, error, run } = useAction();
  const created = new Date(review.createdAt).toLocaleString();

  if (review.status === "approved")
    return (
      <section className="panel">
        <h2>Approved feedback <span className="tag">approved</span></h2>
        <p className="text">{review.finalFeedback}</p>
        <details>
          <summary>Original AI draft ({created})</summary>
          <p className="text">{review.draftFeedback}</p>
        </details>
      </section>
    );

  if (!canApprove)
    return (
      <section className="panel">
        <h2>Comparison draft <span className="tag waiting">draft</span></h2>
        <p className="muted">{created}. For comparison only, because this submission already has approved feedback.</p>
        <p className="text">{review.draftFeedback}</p>
      </section>
    );

  return (
    <section className="panel">
      <h2>AI draft <span className="tag waiting">draft</span></h2>
      <p className="muted">{created}. Check it against the code and edit it. The original draft is kept.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(async () => {
            await api(`/reviews/${review._id}/approve`, "PATCH", { finalFeedback: text });
            await onApproved();
          });
        }}
      >
        <label>
          Final feedback
          <textarea className="feedback" required maxLength={20000} value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <button className="button" disabled={busy || !text.trim()}>{busy ? "Approving…" : "Approve feedback"}</button>
      </form>
    </section>
  );
}
