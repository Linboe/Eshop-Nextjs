// File: components/RegisterForm.tsx
// Owner: Person B (Users)   Tickets: 06
// The registration form.
//
// - "use client". Full name, email, password. POST to /api/auth/register
// - Success: go to /profile. Failure: show the error (for example "This email is already in use")

"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        fullName: formData.get("fullName"),
        email: formData.get("email"),
        password: formData.get("password"),
      }),
    });

    if (!response.ok) {
      const result: { error: string } = await response.json();
      setError(result.error);
      return;
    }

    router.push("/profile");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8">
      <label htmlFor="fullName" className="label-small">
        Full name
      </label>
      <input
        id="fullName"
        name="fullName"
        type="text"
        autoComplete="name"
        required
        className="input"
      />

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
        autoComplete="new-password"
        minLength={8}
        required
        className="input"
      />

      {error && (
        <p role="alert" className="mb-5 text-sm text-red-700">
          {error}
        </p>
      )}

      <button type="submit" className="btn w-full">
        Create account
      </button>
    </form>
  );
}