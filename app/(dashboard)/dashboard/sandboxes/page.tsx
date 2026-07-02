import { SandboxesScreen } from "@/components/dashboard/sandboxes/SandboxesScreen";
import { getSandboxes } from "@/lib/actions/sandboxes";

export default async function SandboxesPage() {
  const sandboxes = await getSandboxes();
  return <SandboxesScreen sandboxes={sandboxes} />;
}
