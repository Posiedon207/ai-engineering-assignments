import { useEffect, useState } from "react";
import { api } from "../api.js";
import ProfilePicker from "../ProfilePicker.jsx";

export default function History(props) {
  const { profiles, profileId } = props;
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true; // ignore a slow response for a profile that is no longer selected
    setReviews(null);
    setError("");
    if (profileId)
      api(`/profiles/${profileId}/reviews`)
        .then((list) => current && setReviews(list))
        .catch((e) => current && setError(e.message));
    return () => { current = false; };
  }, [profileId]);

  if (!profiles.length) return <><h1>Feedback history</h1><p className="lead">Create a profile first.</p></>;

  return (
    <>
      <h1>Feedback history</h1>
      <p className="lead">Every answer you have had reviewed, newest first.</p>
      <ProfilePicker {...props} />
      <section className="panel" aria-label="Saved feedback">
        {error && <p role="alert" className="error">{error}</p>}
        {!reviews && !error && <p role="status">Loading feedback…</p>}
        {reviews?.length === 0 && <p className="muted">No feedback for this profile yet.</p>}
        <ul className="list">
          {reviews?.map((r) => (
            <li key={r._id}>
              <h2>{r.question}</h2>
              <p className="muted">{new Date(r.createdAt).toLocaleString()} · {r.rubric} review</p>
              <h3>Your answer</h3>
              <p className="text">{r.answer}</p>
              <h3>Feedback</h3>
              <p className="text">{r.feedback}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
