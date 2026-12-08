// File: components/ResetPasswordForm.tsx
// Owner: Users   Stories: U5
// The form on /reset-password: the new password twice. Sends it to POST /api/auth/update-password.

"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("The password must be at least 8 characters");
      return;
    }
    if (password !== repeat) {
      setError("The passwords are not the same");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/update-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        router.push("/profile");
        router.refresh();
        return;
      }
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? "Something went wrong, please try again");
    } catch {
      setError("Something went wrong, please try again");
    }
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
      <label className="flex flex-col gap-2">
        <span className="label-small">New password (at least 8 characters)</span>
        <input
          type="password"
          required
          minLength={8}
          maxLength={72}
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="input"
        />
      </label>
      <label className="flex flex-col gap-2">
        <span className="label-small">Repeat the new password</span>
        <input
          type="password"
          required
          autoComplete="new-password"
          value={repeat}
          onChange={(event) => setRepeat(event.target.value)}
          className="input"
        />
      </label>
      {error && (
        <p className="text-sm font-semibold text-mocha" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn" disabled={saving}>
        {saving ? "Saving..." : "Save new password"}
      </button>
    </form>
  );
}
