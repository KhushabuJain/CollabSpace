import { beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";

process.env.DATABASE_URL = "file:" + join(mkdtempSync(join(tmpdir(), "collabspace-")), "test.db");

const ALICE = "u_alice", BOB = "u_bob", CAROL = "u_carol";
let docs: typeof import("../lib/docs");

beforeAll(async () => { docs = await import("../lib/docs"); });

describe("sharing and access control", () => {
  it("owner can read and edit; strangers get 404", async () => {
    const { id } = await docs.createDoc(ALICE, "Plan", "<p>hi</p>");
    expect((await docs.getDoc(id, ALICE)).role).toBe("owner");
    await expect(docs.getDoc(id, BOB)).rejects.toMatchObject({ status: 404 });
    await expect(docs.updateDoc(id, BOB, { title: "x" })).rejects.toMatchObject({ status: 404 });
  });

  it("viewer can read but not edit; editor can edit but not share or delete", async () => {
    const { id } = await docs.createDoc(ALICE, "Spec");
    await docs.shareDoc(id, ALICE, "bob@example.com", "viewer");
    await docs.shareDoc(id, ALICE, "carol@example.com", "editor");

    expect((await docs.getDoc(id, BOB)).role).toBe("viewer");
    await expect(docs.updateDoc(id, BOB, { content: "<p>x</p>" })).rejects.toMatchObject({ status: 403 });

    await docs.updateDoc(id, CAROL, { content: "<p>by carol</p>" });
    expect((await docs.getDoc(id, ALICE)).content).toBe("<p>by carol</p>");
    await expect(docs.shareDoc(id, CAROL, "bob@example.com", "editor")).rejects.toMatchObject({ status: 403 });
    await expect(docs.deleteDoc(id, CAROL)).rejects.toMatchObject({ status: 403 });
  });

  it("lists owned and shared documents separately", async () => {
    const { id } = await docs.createDoc(ALICE, "Roadmap");
    await docs.shareDoc(id, ALICE, "bob@example.com", "editor");
    const bob = await docs.listDocs(BOB);
    expect(bob.shared.find((d) => d.id === id)).toMatchObject({ role: "editor", ownerName: "Alice Rao" });
    expect(bob.owned.find((d) => d.id === id)).toBeUndefined();
    expect((await docs.listDocs(ALICE)).owned.find((d) => d.id === id)?.role).toBe("owner");
  });

  it("revoking access removes the document from the other user", async () => {
    const { id } = await docs.createDoc(ALICE, "Temp");
    await docs.shareDoc(id, ALICE, "bob@example.com", "viewer");
    await docs.unshareDoc(id, ALICE, BOB);
    await expect(docs.getDoc(id, BOB)).rejects.toMatchObject({ status: 404 });
  });

  it("validates input", async () => {
    const { id } = await docs.createDoc(ALICE, "V");
    await expect(docs.createDoc(ALICE, "   ")).rejects.toMatchObject({ status: 400 });
    await expect(docs.updateDoc(id, ALICE, { title: "x".repeat(121) })).rejects.toMatchObject({ status: 400 });
    await expect(docs.shareDoc(id, ALICE, "nobody@example.com", "viewer")).rejects.toMatchObject({ status: 404 });
    await expect(docs.shareDoc(id, ALICE, "not-an-email", "viewer")).rejects.toMatchObject({ status: 400 });
    await expect(docs.shareDoc(id, ALICE, "bob@example.com", "admin")).rejects.toMatchObject({ status: 400 });
    await expect(docs.shareDoc(id, ALICE, "alice@example.com", "editor")).rejects.toMatchObject({ status: 400 });
  });

  it("strips scripts from saved content but keeps formatting", async () => {
    const { id } = await docs.createDoc(ALICE, "XSS");
    await docs.updateDoc(id, ALICE, { content: '<h1>T</h1><p><strong>b</strong><script>alert(1)</script><img src=x onerror=alert(1)></p>' });
    expect((await docs.getDoc(id, ALICE)).content).toBe("<h1>T</h1><p><strong>b</strong></p>");
  });
});
