import { SandboxesScreen } from "@/components/dashboard/sandboxes/SandboxesScreen";
import { getSandboxes } from "@/lib/actions/sandboxes";
import { getUser } from "@/lib/auth-session";

export default async function SandboxesPage() {
  const user = await getUser();
  const sandboxes = await getSandboxes();
  return <SandboxesScreen sandboxes={sandboxes} userId={user?.id ?? ""} />;
}
