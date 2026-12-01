// File: components/LoginForm.tsx
// Owner: Person B (Users)   Tickets: 03
// The login form.
//
// - "use client". Email + password, POST to /api/auth/login
// - Success: router.push(next) and router.refresh(). Failure: show the error message

"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type LoginFormProps = {
  next: string;
};

export default function LoginForm({ next }: LoginFormProps) {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        email: formData.get("email"),
        password: formData.get("password"),
      }),
    });

    if (!response.ok) {
      const result: { error: string } = await response.json();
      setError(result.error);
      return;
    }

    router.push(next);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8">
      <label htmlFor="email" className="label-small">
        Email
      </label>
      <input id="email" name="email" type="email" autoComplete="email" required className="input" />

      <label htmlFor="password" className="label-small">
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        className="input"
      />

      {error && (
        <p role="alert" className="mb-5 text-sm text-red-700">
          {error}
        </p>
      )}

      <button type="submit" className="btn w-full">
        Log in
      </button>
    </form>
  );
}