
import { handle } from "../../../lib/handle";
import { clearSession } from "../../../lib/auth";

export const POST = () =>
  handle(async () => {
    await clearSession();
  });
