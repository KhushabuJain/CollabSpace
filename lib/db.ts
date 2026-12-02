import { createClient, type Client } from "@libsql/client";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

export function hashPassword(pw: string, salt = randomBytes(16).toString("hex")) {
  return `${salt}:${scryptSync(pw, salt, 32).toString("hex")}`;
}

export function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(":");
  const a = Buffer.from(hash, "hex");
  const b = scryptSync(pw, salt, 32);
  return a.length === b.length && timingSafeEqual(a, b);
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS users (
     id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, password_hash TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS documents (
     id TEXT PRIMARY KEY, owner_id TEXT NOT NULL REFERENCES users(id),
     title TEXT NOT NULL, content TEXT NOT NULL DEFAULT '',
     created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS shares (
     document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
     user_id TEXT NOT NULL REFERENCES users(id),
     role TEXT NOT NULL CHECK (role IN ('viewer','editor')),
     created_at TEXT NOT NULL,
     PRIMARY KEY (document_id, user_id))`,
  `CREATE INDEX IF NOT EXISTS idx_docs_owner ON documents(owner_id)`,
  `CREATE INDEX IF NOT EXISTS idx_shares_user ON shares(user_id)`,
];

export const SEED_USERS = [
  { id: "u_alice", email: "alice@example.com", name: "Alice Rao" },
  { id: "u_bob", email: "bob@example.com", name: "Bob Mehta" },
  { id: "u_carol", email: "carol@example.com", name: "Carol Iyer" },
];
export const SEED_PASSWORD = "password123";

let ready: Promise<Client> | null = null;

export function getDb(): Promise<Client> {
  if (!ready) ready = init();
  return ready;
}

async function init(): Promise<Client> {
  const db = createClient({
    url: process.env.DATABASE_URL || "file:local.db",
    authToken: process.env.DATABASE_AUTH_TOKEN || undefined,
  });
  await db.execute("PRAGMA foreign_keys = ON").catch(() => {});
  await db.batch(SCHEMA, "write");
  for (const u of SEED_USERS) {
    await db.execute({
      sql: "INSERT OR IGNORE INTO users (id,email,name,password_hash) VALUES (?,?,?,?)",
      args: [u.id, u.email, u.name, hashPassword(SEED_PASSWORD)],
    });
  }
  return db;
}
