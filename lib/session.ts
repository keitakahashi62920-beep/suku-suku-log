import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const cookieName = "sukusuku_session";
const SESSION_SECONDS = 8 * 60 * 60;

function sessionSecret() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32 || secret === "replace-with-a-random-32-byte-secret") {
    throw new Error("SESSION_SECRET must be at least 32 characters");
  }
  return secret;
}

export function assertSessionConfigured() {
  sessionSecret();
}

function sign(data: string) {
  return createHmac("sha256", sessionSecret()).update(data).digest("hex");
}

export async function getUserId(): Promise<number | null> {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) {
    return null;
  }
  const [id, expiry, signature, extra] = token.split(".");
  if (extra || !id || !expiry || !signature) {
    return null;
  }
  if (!/^\d+$/.test(id) || !/^\d+$/.test(expiry) || !/^[a-f0-9]{64}$/.test(signature)) {
    return null;
  }
  const expected = sign(`${id}.${expiry}`);
  const signatureMatches = timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(expected, "hex"));
  if (!signatureMatches || Number(expiry) < Date.now()) {
    return null;
  }
  const userId = Number(id);
  return Number.isSafeInteger(userId) && userId > 0 ? userId : null;
}

export async function setSession(id: number) {
  const data = `${id}.${Date.now() + SESSION_SECONDS * 1000}`;
  (await cookies()).set(cookieName, `${data}.${sign(data)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function clearSession() {
  (await cookies()).delete(cookieName);
}

export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || !req.headers.get("content-type")?.startsWith("application/json")) {
    return false;
  }
  try {
    const url = new URL(origin);
    return ["http:", "https:"].includes(url.protocol) && url.host === req.headers.get("host");
  } catch {
    return false;
  }
}

export function response(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}
