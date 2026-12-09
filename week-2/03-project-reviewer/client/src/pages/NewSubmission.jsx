import { useState } from "react";
import { api, useAction } from "../api.js";

export default function NewSubmission({ rubrics, openSubmission }) {
  const [form, setForm] = useState({ rubricId: rubrics[0]?._id ?? "", projectName: "", summary: "", codeExcerpt: "" });
  const { busy, error, run } = useAction();
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  if (!rubrics.length) return <><h1>New submission</h1><p className="lead">Create a rubric first.</p></>;

  function submit(e) {
    e.preventDefault();
    run(async () => openSubmission((await api("/submissions", "POST", form))._id));
  }

  return (
    <>
      <h1>New submission</h1>
      <p className="lead">Use made-up data only. Do not enter real student records or secrets.</p>
      <section className="panel">
        <form onSubmit={submit}>
          <label>
            Rubric
            <select value={form.rubricId} onChange={set("rubricId")}>
              {rubrics.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}
            </select>
          </label>
          <label>
            Project name
            <input required maxLength={200} value={form.projectName} onChange={set("projectName")} />
          </label>
          <label>
            Student's summary
            <textarea required maxLength={5000} value={form.summary} onChange={set("summary")} />
          </label>
          <label>
            Code excerpt <small>Optional. Without code, the review will say what could not be checked.</small>
            <textarea className="code" maxLength={20000} value={form.codeExcerpt} onChange={set("codeExcerpt")} />
          </label>
          {error && <p role="alert" className="error">{error}</p>}
          <button className="button" disabled={busy}>{busy ? "Saving…" : "Save submission"}</button>
        </form>
      </section>
    </>
  );
}
