import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";

// session.ts reads SESSION_SECRET at call time, so setting it before the tests run is enough.
beforeAll(() => {
  process.env.SESSION_SECRET = "test-secret-that-is-definitely-long-enough-0123456789";
});

import { hashPassword, verifyPassword } from "@/lib/password";
import { createSessionToken, verifySessionToken } from "@/lib/session";

describe("password hashing", () => {
  it("verifies a correct password and rejects a wrong one", async () => {
    const hash = await hashPassword("correct horse battery staple");
    expect(hash.startsWith("scrypt$")).toBe(true);
    await expect(verifyPassword("correct horse battery staple", hash)).resolves.toBe(true);
    await expect(verifyPassword("wrong password", hash)).resolves.toBe(false);
  });

  it("produces a different hash each time (random salt)", async () => {
    const a = await hashPassword("same-password");
    const b = await hashPassword("same-password");
    expect(a).not.toBe(b);
    await expect(verifyPassword("same-password", a)).resolves.toBe(true);
    await expect(verifyPassword("same-password", b)).resolves.toBe(true);
  });

  it("rejects a malformed stored hash", async () => {
    await expect(verifyPassword("x", "not-a-valid-hash")).resolves.toBe(false);
  });
});

describe("session tokens", () => {
  it("round-trips the user id", () => {
    const token = createSessionToken("user-123", 60_000);
    expect(verifySessionToken(token)).toBe("user-123");
  });

  it("rejects a tampered token", () => {
    const token = createSessionToken("user-123", 60_000);
    const [body] = token.split(".");
    expect(verifySessionToken(`${body}.deadbeef`)).toBeNull();
  });

  it("rejects an expired token", () => {
    const token = createSessionToken("user-123", 60_000);
    vi.useFakeTimers();
    vi.setSystemTime(Date.now() + 61_000);
    try {
      expect(verifySessionToken(token)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("rejects garbage", () => {
    expect(verifySessionToken("garbage")).toBeNull();
    expect(verifySessionToken("")).toBeNull();
  });
});

afterAll(() => {
  vi.useRealTimers();
});
