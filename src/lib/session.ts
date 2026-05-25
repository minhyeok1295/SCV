import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Stateless session tokens: a base64url JSON payload plus an HMAC-SHA256
 * signature, joined by ".". Tamper-evident (any edit breaks the signature) and
 * self-expiring (the payload carries an absolute expiry). No DB session table.
 */
interface SessionPayload {
  uid: string;
  exp: number; // absolute expiry, ms since epoch
}

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "SESSION_SECRET is missing or too short. Set a long random value in .env (e.g. `openssl rand -hex 32`).",
    );
  }
  return secret;
}

function sign(data: string): string {
  return createHmac("sha256", getSecret()).update(data).digest("base64url");
}

/** Create a signed token for `userId`, valid for `maxAgeMs` from now. */
export function createSessionToken(userId: string, maxAgeMs: number): string {
  const payload: SessionPayload = { uid: userId, exp: Date.now() + maxAgeMs };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body)}`;
}

/** Return the user id if the token is authentic and unexpired, else null. */
export function verifySessionToken(token: string): string | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;

  const expected = sign(body);
  const given = Buffer.from(sig);
  const want = Buffer.from(expected);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(body, "base64url").toString(),
    ) as SessionPayload;
    if (typeof payload.uid !== "string" || typeof payload.exp !== "number") return null;
    if (Date.now() > payload.exp) return null;
    return payload.uid;
  } catch {
    return null;
  }
}
