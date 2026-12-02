
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "crypto";
import { HttpError } from "./http-error";
import { getUserById, type User } from "./users";

const secret = () => {
  if (process.env.VERCEL && !process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET is required in production");
  }
  return process.env.SESSION_SECRET || "dev-only-secret";
};

const mac = (v: string) =>
  createHmac("sha256", secret()).update(v).digest("hex");

export async function setSession(userId: string) {
  const cookieStore = await cookies();

  cookieStore.set("session", `${userId}.${mac(userId)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: !!process.env.VERCEL || process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete("session");
}

export async function currentUser(): Promise<User | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get("session")?.value;

  if (!raw) return null;

  const i = raw.lastIndexOf(".");
  if (i <= 0) return null;

  const id = raw.slice(0, i);
  const sig = raw.slice(i + 1);
  const expected = mac(id);

  if (
    sig.length !== expected.length ||
    !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
  ) {
    return null;
  }

  return getUserById(id);
}

export async function requireUser(): Promise<User> {
  const u = await currentUser();

  if (!u) throw new HttpError(401, "Please sign in.");

  return u;
}
