"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const response = await fetch("/api/admin/login/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = (await response.json()) as { error?: string };
    setBusy(false);
    if (!response.ok) {
      setError(data.error || "Could not sign in.");
      return;
    }
    router.push("/admin/");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <p className="font-mono text-xs uppercase tracking-[0.16em] text-fairway-700">Private</p>
      <h1 className="mt-2 font-serif text-4xl text-navy-950">Admin sign in</h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-4 border border-stone-200 bg-white p-6">
        <label className="block text-sm font-medium text-navy-950">
          Password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 w-full border border-stone-300 px-3 py-2"
            autoComplete="current-password"
            required
          />
        </label>
        {error ? <p className="text-sm text-red-800">{error}</p> : null}
        <button type="submit" disabled={busy} className="bg-navy-950 px-4 py-2 text-sm font-semibold text-white">
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}
