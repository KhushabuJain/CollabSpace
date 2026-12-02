import sanitize from "sanitize-html";

// Whitelist matches what the editor can produce, so stored content is safe to render.
export function sanitizeHtml(html: string): string {
  return sanitize(html, {
    allowedTags: ["p", "h1", "h2", "h3", "strong", "em", "u", "s", "ul", "ol", "li", "br", "blockquote", "code", "pre", "hr", "a"],
    allowedAttributes: { a: ["href"] },
    allowedSchemes: ["http", "https", "mailto"],
  });
}
