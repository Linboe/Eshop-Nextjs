// File: components/ForgotPasswordForm.tsx
// Owner: Users   Stories: U5
// The form on /forgot-password. Sends the email to POST /api/auth/forgot-password.

"use client";

import { useState } from "react";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setStatus("sent");
        return;
      }
      const body = await res.json().catch(() => ({}));
      setError(body.error ?? "Something went wrong, please try again");
    } catch {
      setError("Something went wrong, please try again");
    }
    setStatus("idle");
  }

  if (status === "sent") {
    return (
      <p className="mt-8 rounded-2xl border border-line p-5" role="status">
        If <strong>{email}</strong> has an account, we have sent a link to choose a new password. Check your inbox
        and your spam folder.
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-4">
      <label className="flex flex-col gap-2">
        <span className="label-small">Email</span>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="input"
        />
      </label>
      {error && (
        <p className="text-sm font-semibold text-mocha" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn" disabled={status === "sending"}>
        {status === "sending" ? "Sending..." : "Send me a link"}
      </button>
    </form>
  );
}
