
import { redirect } from "next/navigation";
import { currentUser } from "../../../lib/auth";
import { getDoc } from "../../../lib/docs";
import { HttpError } from "../../../lib/http-error";
import Editor from "../../../components/Editor";

export const dynamic = "force-dynamic";

export default async function DocPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const user = await currentUser();
  if (!user) redirect("/");

  try {
    const doc = await getDoc(id, user.id);
    return <Editor doc={doc} />;
  } catch (e) {
    if (e instanceof HttpError) {
      return (
        <main className="login">
          <div className="login-card">
            <h1>Document not found</h1>
            <p className="muted">
              It may have been deleted, or it hasn't been shared with you.
            </p>
            <a href="/" className="primary-link">
              Back to documents
            </a>
          </div>
        </main>
      );
    }
    throw e;
  }
}
