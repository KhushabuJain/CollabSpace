import { handle } from "../../../lib/handle";
import { HttpError } from "../../../lib/http-error";
import { requireUser } from "../../../lib/auth";
import { createDoc } from "../../../lib/docs";
import { importFile } from "../../../lib/import";

export const runtime = "nodejs";

export const POST = (req: Request) =>
  handle(async () => {
    const user = await requireUser();
    let file: FormDataEntryValue | null;
    try { file = (await req.formData()).get("file"); } catch { throw new HttpError(400, "Upload a file using form data."); }
    if (!(file instanceof File)) throw new HttpError(400, "Choose a file to upload.");
    const { title, html } = await importFile(file.name, Buffer.from(await file.arrayBuffer()));
    return createDoc(user.id, title, html);
  });
