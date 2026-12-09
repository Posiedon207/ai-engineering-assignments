import { useEffect, useState } from "react";
import { api, useAction } from "../api.js";
import ProfilePicker from "../ProfilePicker.jsx";

export default function Practice(props) {
  const { profiles, profileId } = props;
  const [count, setCount] = useState(5);
  const [questions, setQuestions] = useState("");
  const [form, setForm] = useState({ question: "", answer: "", rubric: "conceptual" });
  const [feedback, setFeedback] = useState("");
  const generate = useAction();
  const review = useAction();
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  // Show the latest saved set for this profile, so questions survive a refresh.
  useEffect(() => {
    let current = true;
    setQuestions("");
    setFeedback("");
    if (profileId)
      api(`/profiles/${profileId}/practice-sets`)
        .then((sets) => current && setQuestions((shown) => shown || sets[0]?.questionsText || ""))
        .catch(() => {}); // generating a new set still works
    return () => { current = false; };
  }, [profileId]);

  if (!profiles.length) return <><h1>Practice</h1><p className="lead">Create a profile first.</p></>;

  function generateQuestions(e) {
    e.preventDefault();
    generate.run(async () => {
      const set = await api("/practice/generate", "POST", { profileId, questionCount: Number(count) });
      setQuestions(set.questionsText);
    });
  }
  function submitAnswer(e) {
    e.preventDefault();
    setFeedback("");
    review.run(async () => setFeedback((await api("/practice/review", "POST", { profileId, ...form })).feedback));
  }

  return (
    <>
      <h1>Practice</h1>
      <p className="lead">Generate questions, then answer one and get feedback. Everything is saved to this profile.</p>
      <div className="split">
        <section className="panel">
          <h2>Questions</h2>
          <form onSubmit={generateQuestions}>
            <ProfilePicker {...props} disabled={generate.busy || review.busy} />
            <label>
              Number of questions
              <input type="number" required min="1" max="10" step="1" value={count} onChange={(e) => setCount(e.target.value)} />
            </label>
            {generate.error && <p role="alert" className="error">{generate.error}</p>}
            <button className="button" disabled={generate.busy}>{generate.busy ? "Generating…" : "Generate questions"}</button>
          </form>
          {questions && <p className="text" style={{ marginTop: "1rem" }}>{questions}</p>}
        </section>
        <section className="panel">
          <h2>Your answer</h2>
          <form onSubmit={submitAnswer}>
            <label>
              Question <small>Copy one from the list or write your own</small>
              <textarea required maxLength={2000} value={form.question} onChange={set("question")} />
            </label>
            <label>
              Answer
              <textarea required maxLength={10000} value={form.answer} onChange={set("answer")} />
            </label>
            <label>
              Review as
              <select value={form.rubric} onChange={set("rubric")}>
                <option value="conceptual">Conceptual interview</option>
                <option value="coding">Coding interview</option>
              </select>
            </label>
            {review.error && <p role="alert" className="error">{review.error}</p>}
            <button className="button" disabled={review.busy}>{review.busy ? "Reviewing…" : "Get feedback"}</button>
          </form>
          <div role="status">
            {feedback && <><h3 style={{ marginTop: "1.25rem" }}>Feedback (saved)</h3><p className="text">{feedback}</p></>}
          </div>
        </section>
      </div>
    </>
  );
}
