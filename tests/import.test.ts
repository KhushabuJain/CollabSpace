import { describe, expect, it } from "vitest";
import { importFile } from "../lib/import";

describe("importFile", () => {
  it("turns markdown into formatted HTML and derives the title", async () => {
    const r = await importFile("meeting_notes.md", Buffer.from("# Agenda\n\n- one\n- two\n\n**bold**"));
    expect(r.title).toBe("meeting notes");
    expect(r.html).toContain("<h1>Agenda</h1>");
    expect(r.html).toContain("<li>one</li>");
    expect(r.html).toContain("<strong>bold</strong>");
  });

  it("turns plain text into escaped paragraphs", async () => {
    const r = await importFile("a.txt", Buffer.from("first <b>line</b>\nsecond\n\nnew para"));
    expect(r.html).toBe("<p>first &lt;b&gt;line&lt;/b&gt;<br />second</p><p>new para</p>");
  });

  it("rejects unsupported types, empty files and oversized files", async () => {
    await expect(importFile("x.pdf", Buffer.from("x"))).rejects.toMatchObject({ status: 400 });
    await expect(importFile("x.txt", Buffer.alloc(0))).rejects.toMatchObject({ status: 400 });
    await expect(importFile("x.txt", Buffer.alloc(2 * 1024 * 1024 + 1, "a"))).rejects.toMatchObject({ status: 413 });
  });

  it("reports corrupted .docx files clearly", async () => {
    await expect(importFile("x.docx", Buffer.from("not a zip"))).rejects.toMatchObject({ status: 422 });
  });
});
