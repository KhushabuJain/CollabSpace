import { getDb, verifyPassword } from "./db";

export type User = { id: string; email: string; name: string };

export async function verifyLogin(email: string, password: string): Promise<User | null> {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT * FROM users WHERE email = ?", args: [email.trim().toLowerCase()] });
  const row = r.rows[0];
  if (!row || !verifyPassword(password, String(row.password_hash))) return null;
  return { id: String(row.id), email: String(row.email), name: String(row.name) };
}

export async function getUserById(id: string): Promise<User | null> {
  const db = await getDb();
  const r = await db.execute({ sql: "SELECT id,email,name FROM users WHERE id = ?", args: [id] });
  const row = r.rows[0];
  return row ? { id: String(row.id), email: String(row.email), name: String(row.name) } : null;
}
