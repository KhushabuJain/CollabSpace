import { currentUser } from "../lib/auth";
import { listDocs } from "../lib/docs";
import Login from "../components/Login";
import Dashboard from "../components/Dashboard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await currentUser();
  if (!user) return <Login />;
  const { owned, shared } = await listDocs(user.id);
  return <Dashboard user={user} owned={owned} shared={shared} />;
}
