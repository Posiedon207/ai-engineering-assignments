import { useState } from "react";

export async function api(path, method = "GET", body) {
  const res = await fetch("/api" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
  // A stopped server makes the dev proxy answer with a page that is not JSON.
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) throw new Error(data?.error || "Could not reach the server. Is it running?");
  return data;
}

// Loading and error state for one form or button.
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function run(action) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return { busy, error, run };
}
