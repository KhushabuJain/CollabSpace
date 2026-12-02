import { handle, readJson } from "../../../lib/handle";
import { HttpError } from "../../../lib/http-error";
import { setSession } from "../../../lib/auth";
import { verifyLogin } from "../../../lib/users";

export const runtime = "nodejs";

export const POST = (req: Request) =>
  handle(async () => {
    const { email, password } = await readJson(req);
    if (typeof email !== "string" || typeof password !== "string" || !email || !password)
      throw new HttpError(400, "Enter your email and password.");
    const user = await verifyLogin(email, password);
    if (!user) throw new HttpError(401, "Email or password is incorrect.");
    await setSession(user.id);
    return { user };
  });
