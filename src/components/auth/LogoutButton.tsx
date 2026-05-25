"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { fetchJson } from "@/lib/fetcher";

export function LogoutButton() {
  const [pending, setPending] = useState(false);

  async function onClick() {
    setPending(true);
    try {
      await fetchJson("/api/auth/logout", { method: "POST" });
    } finally {
      // Full navigation clears the React Query cache and re-runs auth checks.
      window.location.assign("/login");
    }
  }

  return (
    <Button variant="ghost" onClick={onClick} isLoading={pending}>
      Sign out
    </Button>
  );
}
