import { handle, readJson } from "../../../lib/handle";
import { requireUser } from "../../../lib/auth";
import { createDoc, listDocs } from "../../../lib/docs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = () => handle(async () => listDocs((await requireUser()).id));

export const POST = (req: Request) =>
  handle(async () => {
    const user = await requireUser();
    const body = await readJson(req);
    return createDoc(user.id, body.title ?? "Untitled document");
  });
