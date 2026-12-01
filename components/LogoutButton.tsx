// File: components/LogoutButton.tsx
// Owner: Person B (Users)   Tickets: 08
// The Log out button in the header.
//
// - "use client". POST /api/auth/logout, then router.push("/") and router.refresh()

"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  async function handleLogout() {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (!response.ok) throw new Error("Could not log out");

    router.push("/");
    router.refresh();
  }

  return (
    <button type="button" onClick={handleLogout} className="hover:underline">
      Log out
    </button>
  );
}