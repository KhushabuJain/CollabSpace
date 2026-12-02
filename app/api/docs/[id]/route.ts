
import { handle, readJson } from "../../../../lib/handle";
import { requireUser } from "../../../../lib/auth";
import { deleteDoc, getDoc, updateDoc } from "../../../../lib/docs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export const GET = (_: Request, { params }: Ctx) =>
  handle(async () => {
    const { id } = await params;
    return getDoc(id, (await requireUser()).id);
  });

export const PATCH = (req: Request, { params }: Ctx) =>
  handle(async () => {
    const { id } = await params;
    const user = await requireUser();
    const { title, content } = await readJson(req);
    return updateDoc(id, user.id, { title, content });
  });

export const DELETE = (_: Request, { params }: Ctx) =>
  handle(async () => {
    const { id } = await params;
    return deleteDoc(id, (await requireUser()).id);
  });
