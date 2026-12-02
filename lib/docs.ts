import { randomUUID } from "crypto";
import { getDb } from "./db";
import { HttpError } from "./http-error";
import { sanitizeHtml } from "./sanitize";

export type Role = "owner" | "editor" | "viewer";
export type ShareRole = "editor" | "viewer";

export type DocSummary = { id: string; title: string; updatedAt: string; ownerName: string; role: Role };
export type Doc = DocSummary & { content: string; ownerId: string };
export type Share = { userId: string; name: string; email: string; role: ShareRole };

const MAX_CONTENT = 1_000_000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateTitle(t: unknown): string {
  if (typeof t !== "string") throw new HttpError(400, "Title must be text.");
  const s = t.trim();
  if (!s) throw new HttpError(400, "Title can't be empty.");
  if (s.length > 120) throw new HttpError(400, "Title must be 120 characters or fewer.");
  return s;
}

function validateContent(c: unknown): string {
  if (typeof c !== "string") throw new HttpError(400, "Content must be HTML text.");
  if (c.length > MAX_CONTENT) throw new HttpError(413, "Document is too large (limit 1 MB).");
  return sanitizeHtml(c);
}

export async function getAccess(docId: string, userId: string): Promise<Role | null> {
  const db = await getDb();
  const r = await db.execute({
    sql: `SELECT d.owner_id, s.role FROM documents d
          LEFT JOIN shares s ON s.document_id = d.id AND s.user_id = ? WHERE d.id = ?`,
    args: [userId, docId],
  });
  const row = r.rows[0];
  if (!row) return null;
  if (String(row.owner_id) === userId) return "owner";
  return row.role ? (String(row.role) as Role) : null;
}

export async function createDoc(userId: string, title: unknown, content = ""): Promise<{ id: string }> {
  const db = await getDb();
  const id = randomUUID();
  const now = new Date().toISOString();
  await db.execute({
    sql: "INSERT INTO documents (id,owner_id,title,content,created_at,updated_at) VALUES (?,?,?,?,?,?)",
    args: [id, userId, validateTitle(title), validateContent(content), now, now],
  });
  return { id };
}

export async function getDoc(docId: string, userId: string): Promise<Doc> {
  const role = await getAccess(docId, userId);
  // 404 (not 403) so we don't reveal that a document exists to people without access.
  if (!role) throw new HttpError(404, "Document not found.");
  const db = await getDb();
  const r = await db.execute({
    sql: `SELECT d.*, u.name AS owner_name FROM documents d JOIN users u ON u.id = d.owner_id WHERE d.id = ?`,
    args: [docId],
  });
  const row = r.rows[0];
  return {
    id: String(row.id), title: String(row.title), content: String(row.content),
    updatedAt: String(row.updated_at), ownerId: String(row.owner_id), ownerName: String(row.owner_name), role,
  };
}

export async function listDocs(userId: string): Promise<{ owned: DocSummary[]; shared: DocSummary[] }> {
  const db = await getDb();
  const map = (role: (r: Record<string, unknown>) => Role) => (row: Record<string, unknown>): DocSummary => ({
    id: String(row.id), title: String(row.title), updatedAt: String(row.updated_at),
    ownerName: String(row.owner_name), role: role(row),
  });
  const owned = await db.execute({
    sql: `SELECT d.id,d.title,d.updated_at,u.name AS owner_name FROM documents d JOIN users u ON u.id=d.owner_id
          WHERE d.owner_id = ? ORDER BY d.updated_at DESC`,
    args: [userId],
  });
  const shared = await db.execute({
    sql: `SELECT d.id,d.title,d.updated_at,u.name AS owner_name,s.role FROM shares s
          JOIN documents d ON d.id=s.document_id JOIN users u ON u.id=d.owner_id
          WHERE s.user_id = ? ORDER BY d.updated_at DESC`,
    args: [userId],
  });
  return {
    owned: owned.rows.map((r) => map(() => "owner")(r as unknown as Record<string, unknown>)),
    shared: shared.rows.map((r) => map((x) => String(x.role) as Role)(r as unknown as Record<string, unknown>)),
  };
}

export async function updateDoc(docId: string, userId: string, patch: { title?: unknown; content?: unknown }) {
  const role = await getAccess(docId, userId);
  if (!role) throw new HttpError(404, "Document not found.");
  if (role === "viewer") throw new HttpError(403, "You have view-only access to this document.");
  const sets: string[] = [];
  const args: (string | number)[] = [];
  if (patch.title !== undefined) { sets.push("title = ?"); args.push(validateTitle(patch.title)); }
  if (patch.content !== undefined) { sets.push("content = ?"); args.push(validateContent(patch.content)); }
  if (!sets.length) throw new HttpError(400, "Nothing to update.");
  const updatedAt = new Date().toISOString();
  sets.push("updated_at = ?"); args.push(updatedAt, docId);
  const db = await getDb();
  await db.execute({ sql: `UPDATE documents SET ${sets.join(", ")} WHERE id = ?`, args });
  return { updatedAt };
}

export async function deleteDoc(docId: string, userId: string) {
  const role = await getAccess(docId, userId);
  if (!role) throw new HttpError(404, "Document not found.");
  if (role !== "owner") throw new HttpError(403, "Only the owner can delete a document.");
  const db = await getDb();
  await db.execute({ sql: "DELETE FROM shares WHERE document_id = ?", args: [docId] });
  await db.execute({ sql: "DELETE FROM documents WHERE id = ?", args: [docId] });
}

export async function listShares(docId: string, userId: string): Promise<Share[]> {
  if ((await getAccess(docId, userId)) !== "owner") throw new HttpError(403, "Only the owner can manage sharing.");
  const db = await getDb();
  const r = await db.execute({
    sql: `SELECT u.id,u.name,u.email,s.role FROM shares s JOIN users u ON u.id=s.user_id
          WHERE s.document_id = ? ORDER BY u.name`,
    args: [docId],
  });
  return r.rows.map((x) => ({ userId: String(x.id), name: String(x.name), email: String(x.email), role: String(x.role) as ShareRole }));
}

export async function shareDoc(docId: string, ownerId: string, email: unknown, role: unknown) {
  if ((await getAccess(docId, ownerId)) !== "owner") throw new HttpError(403, "Only the owner can share this document.");
  if (typeof email !== "string" || !EMAIL_RE.test(email.trim())) throw new HttpError(400, "Enter a valid email address.");
  if (role !== "viewer" && role !== "editor") throw new HttpError(400, "Role must be viewer or editor.");
  const db = await getDb();
  const u = await db.execute({ sql: "SELECT id FROM users WHERE email = ?", args: [email.trim().toLowerCase()] });
  if (!u.rows[0]) throw new HttpError(404, "No user with that email. Try alice@, bob@ or carol@example.com.");
  const targetId = String(u.rows[0].id);
  if (targetId === ownerId) throw new HttpError(400, "You already own this document.");
  await db.execute({
    sql: `INSERT INTO shares (document_id,user_id,role,created_at) VALUES (?,?,?,?)
          ON CONFLICT(document_id,user_id) DO UPDATE SET role = excluded.role`,
    args: [docId, targetId, role, new Date().toISOString()],
  });
}

export async function unshareDoc(docId: string, ownerId: string, targetUserId: string) {
  if ((await getAccess(docId, ownerId)) !== "owner") throw new HttpError(403, "Only the owner can manage sharing.");
  const db = await getDb();
  await db.execute({ sql: "DELETE FROM shares WHERE document_id = ? AND user_id = ?", args: [docId, targetUserId] });
}
