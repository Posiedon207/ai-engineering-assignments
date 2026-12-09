import React, { useState } from "react";
import { api } from "../services/api.js";

// Preview -> edit -> confirm. Nothing is saved until the student presses "Save this plan".
export default function AiPlanPreview({ goals, onSaved }) {
  const [goalId, setGoalId] = useState(""),
    [preview, setPreview] = useState(null),
    [draft, setDraft] = useState(""),
    [busy, setBusy] = useState(""),
    [error, setError] = useState(""),
    [saved, setSaved] = useState(false);

  function clearPreview() {
    setPreview(null);
    setDraft("");
    setError("");
    setSaved(false);
  }

  async function perform(label, action) {
    setBusy(label);
    setError("");
    setSaved(false);
    try {
      await action();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }

  const generate = () =>
    perform("generate", async () => {
      const result = await api("/plans/preview", "POST", { goalId });
      setPreview(result);
      setDraft(result.generatedPlan);
    });

  const confirmPlan = () =>
    perform("save", async () => {
      await api("/plans/confirm", "POST", {
        goalId: preview.goalId,
        goalVersion: preview.goalVersion,
        previewId: preview.previewId,
        generatedPlan: draft,
      });
      clearPreview();
      setSaved(true);
      await onSaved();
    });

  return (
    <section className="panel" aria-busy={!!busy}>
      <h2>Generate a plan with AI</h2>
      <p>Preview a plan for a saved goal. It is only saved when you confirm it.</p>
      <label>
        Goal for the AI plan
        <select
          value={goalId}
          disabled={!!busy}
          onChange={(e) => {
            setGoalId(e.target.value);
            clearPreview();
          }}
        >
          <option value="">Select a goal</option>
          {goals.map((g) => (
            <option key={g._id} value={g._id}>
              {g.subject} (due {g.deadline.slice(0, 10)}, {g.hoursPerDay} h/day)
            </option>
          ))}
        </select>
      </label>
      {!goals.length && <p>Add a study goal first.</p>}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <p role="status">
        {busy === "generate" && "Generating a preview…"}
        {busy === "save" && "Saving your plan…"}
        {saved && "Plan saved. You can find it below."}
      </p>
      {preview && (
        <>
          <p>
            <strong>
              {preview.days} {preview.days === 1 ? "day" : "days"}, {preview.availableHours} hours in total.
            </strong>{" "}
            Not saved yet. Check the times and edit anything you like.
          </p>
          <label>
            Plan preview
            <textarea
              className="preview"
              value={draft}
              maxLength={50000}
              disabled={!!busy}
              onChange={(e) => setDraft(e.target.value)}
            />
          </label>
        </>
      )}
      <div className="actions">
        {preview && (
          <button disabled={!!busy || !draft.trim()} onClick={confirmPlan}>
            Save this plan
          </button>
        )}
        <button
          className={preview ? "secondary" : ""}
          disabled={!goalId || !!busy}
          onClick={generate}
        >
          {preview ? "Regenerate" : "Preview AI plan"}
        </button>
        {preview && (
          <button className="secondary" disabled={!!busy} onClick={clearPreview}>
            Discard
          </button>
        )}
      </div>
    </section>
  );
}
