import "server-only";
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "rk_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function secretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET must be set to a random string of at least 32 characters.");
  }
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  sub: string;
  role: "admin" | "editor";
}

export async function signSession(payload: SessionPayload): Promise<string> {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .setIssuer("rakaiz")
    .setAudience("rakaiz-admin")
    .sign(secretKey());
}

export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      algorithms: ["HS256"],
      issuer: "rakaiz",
      audience: "rakaiz-admin",
    });
    if (typeof payload.sub !== "string") return null;
    const role = payload.role === "admin" ? "admin" : "editor";
    return { sub: payload.sub, role };
  } catch {
    return null;
  }
}
