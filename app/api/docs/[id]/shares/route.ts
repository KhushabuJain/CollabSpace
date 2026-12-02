
import { handle, readJson } from "../../../../../lib/handle";
import { requireUser } from "../../../../../lib/auth";
import { listShares, shareDoc, unshareDoc } from "../../../../../lib/docs";
import { HttpError } from "../../../../../lib/http-error";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export const GET = (_: Request, { params }: Ctx) =>
  handle(async () => {
    const { id } = await params;
    return listShares(id, (await requireUser()).id);
  });

export const POST = (req: Request, { params }: Ctx) =>
  handle(async () => {
    const { id } = await params;
    const user = await requireUser();
    const { email, role } = await readJson(req);
    await shareDoc(id, user.id, email, role);
  });

export const DELETE = (req: Request, { params }: Ctx) =>
  handle(async () => {
    const { id } = await params;
    const user = await requireUser();
    const { userId } = await readJson(req);
    if (typeof userId !== "string") throw new HttpError(400, "userId is required.");
    await unshareDoc(id, user.id, userId);
  });
