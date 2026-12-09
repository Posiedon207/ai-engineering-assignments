import { useState } from "react";
import { api, useAction } from "../api.js";

const EMPTY = { role: "", experienceLevel: "Beginner", topics: "" };

export default function Profiles({ profiles, onCreated, selectProfile, goToPractice }) {
  const [form, setForm] = useState(EMPTY);
  const { busy, error, run } = useAction();
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  function submit(e) {
    e.preventDefault();
    run(async () => {
      const topics = form.topics.split(",").map((t) => t.trim()).filter(Boolean);
      const profile = await api("/profiles", "POST", { ...form, topics });
      setForm(EMPTY);
      await onCreated(profile);
    });
  }

  return (
    <>
      <h1>Interview profiles</h1>
      <p className="lead">Save the role you are preparing for. Questions and feedback are based on it.</p>
      <div className="split">
        <section className="panel">
          <h2>New profile</h2>
          <form onSubmit={submit}>
            <label>
              Role
              <input required maxLength={120} value={form.role} onChange={set("role")} placeholder="Frontend Developer" />
            </label>
            <label>
              Experience level
              <select value={form.experienceLevel} onChange={set("experienceLevel")}>
                {["Beginner", "Intermediate", "Advanced"].map((level) => <option key={level}>{level}</option>)}
              </select>
            </label>
            <label>
              Topics <small>Separate them with commas</small>
              <input required value={form.topics} onChange={set("topics")} placeholder="JavaScript, React, browser APIs" />
            </label>
            {error && <p role="alert" className="error">{error}</p>}
            <button className="button" disabled={busy}>{busy ? "Saving…" : "Save profile"}</button>
          </form>
        </section>
        <section className="panel">
          <h2>Saved profiles</h2>
          {!profiles.length && <p className="muted">No profiles yet. Add one to start practising.</p>}
          <ul className="list">
            {profiles.map((p) => (
              <li key={p._id}>
                <h3>{p.role}</h3>
                <span className="tag">{p.experienceLevel}</span>
                <p className="text muted">{p.topics.join(", ")}</p>
                <button
                  className="button quiet"
                  aria-label={`Practise for ${p.role}, ${p.experienceLevel}`}
                  onClick={() => {
                    selectProfile(p._id);
                    goToPractice();
                  }}
                >
                  Practise
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
