import { SandboxesScreen } from "@/components/dashboard/sandboxes/SandboxesScreen";
import { getSandboxes } from "@/lib/actions/sandboxes";
import { createClient } from "@/lib/supabase/server";

export default async function SandboxesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const sandboxes = await getSandboxes();
  return <SandboxesScreen sandboxes={sandboxes} userId={user?.id ?? ""} />;
}
