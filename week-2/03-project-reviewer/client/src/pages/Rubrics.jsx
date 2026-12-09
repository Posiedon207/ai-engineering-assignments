import { useState } from "react";
import { api, useAction } from "../api.js";

const STARTER = {
  title: "",
  assignmentInstructions: "",
  criteria: [
    { name: "Functionality", description: "The required features are present and work as described." },
    { name: "Validation", description: "Invalid input is rejected before it is used or saved." },
    { name: "Error handling", description: "Failures give a clear response without leaking internal details." },
    { name: "Code organization", description: "Code is separated into readable parts with clear names." },
  ],
};

export default function Rubrics({ rubrics, reload }) {
  const [form, setForm] = useState(STARTER);
  const { busy, error, run } = useAction();
  const setCriterion = (index, key, value) =>
    setForm({ ...form, criteria: form.criteria.map((c, i) => (i === index ? { ...c, [key]: value } : c)) });

  function submit(e) {
    e.preventDefault();
    run(async () => {
      await api("/rubrics", "POST", form);
      setForm(STARTER);
      await reload();
    });
  }

  return (
    <>
      <h1>Rubrics</h1>
      <p className="lead">A rubric sets the only criteria the AI may use when it drafts feedback.</p>
      <div className="split">
        <section className="panel">
          <h2>New rubric</h2>
          <form onSubmit={submit}>
            <label>
              Title
              <input required maxLength={200} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </label>
            <label>
              Assignment instructions
              <textarea required maxLength={10000} value={form.assignmentInstructions} onChange={(e) => setForm({ ...form, assignmentInstructions: e.target.value })} />
            </label>
            <fieldset>
              <legend>Criteria</legend>
              {form.criteria.map((c, i) => (
                <div className="criterion" key={i}>
                  <label>
                    Criterion {i + 1} name
                    <input required maxLength={120} value={c.name} onChange={(e) => setCriterion(i, "name", e.target.value)} />
                  </label>
                  <label>
                    Criterion {i + 1} description
                    <input required maxLength={1000} value={c.description} onChange={(e) => setCriterion(i, "description", e.target.value)} />
                  </label>
                  {form.criteria.length > 1 && (
                    <button type="button" className="button quiet" onClick={() => setForm({ ...form, criteria: form.criteria.filter((_, j) => j !== i) })}>
                      Remove criterion {i + 1}
                    </button>
                  )}
                </div>
              ))}
              <button type="button" className="button quiet" disabled={form.criteria.length >= 20} onClick={() => setForm({ ...form, criteria: [...form.criteria, { name: "", description: "" }] })}>
                Add criterion
              </button>
            </fieldset>
            {error && <p role="alert" className="error">{error}</p>}
            <button className="button" disabled={busy}>{busy ? "Saving…" : "Save rubric"}</button>
          </form>
        </section>
        <section className="panel">
          <h2>Saved rubrics</h2>
          {!rubrics.length && <p className="muted">No rubrics yet.</p>}
          <ul className="list">
            {rubrics.map((r) => (
              <li key={r._id}>
                <h3>{r.title}</h3>
                <p className="text muted">{r.assignmentInstructions}</p>
                <ul>{r.criteria.map((c) => <li key={c.name}><strong>{c.name}:</strong> {c.description}</li>)}</ul>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
