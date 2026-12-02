import { marked } from "marked";
import mammoth from "mammoth";
import { HttpError } from "./http-error";
import { sanitizeHtml } from "./sanitize";

export const SUPPORTED_EXTENSIONS = [".txt", ".md", ".docx"];
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function importFile(filename: string, data: Buffer): Promise<{ title: string; html: string }> {
  const dot = filename.lastIndexOf(".");
  const ext = dot >= 0 ? filename.slice(dot).toLowerCase() : "";
  if (!SUPPORTED_EXTENSIONS.includes(ext)) {
    throw new HttpError(400, `Unsupported file type. Upload ${SUPPORTED_EXTENSIONS.join(", ")} files.`);
  }
  if (data.length === 0) throw new HttpError(400, "That file is empty.");
  if (data.length > MAX_UPLOAD_BYTES) throw new HttpError(413, "File is too large (limit 2 MB).");

  let html: string;
  try {
    if (ext === ".docx") {
      html = (await mammoth.convertToHtml({ buffer: data })).value;
    } else {
      const text = data.toString("utf8");
      html = ext === ".md"
        ? (marked.parse(text, { async: false }) as string)
        : text.split(/\n{2,}/).filter((p) => p.trim()).map((p) => `<p>${esc(p.trim()).replace(/\n/g, "<br>")}</p>`).join("");
    }
  } catch {
    throw new HttpError(422, "Couldn't read that file. Check that it isn't corrupted.");
  }
  const title = filename.slice(0, dot).replace(/[_-]+/g, " ").trim().slice(0, 120) || "Imported document";
  return { title, html: sanitizeHtml(html) };
}
