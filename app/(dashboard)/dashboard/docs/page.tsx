import { createClient } from "@/lib/supabase/server";
import { DocsShell } from "@/components/dashboard/docs/DocsShell";

// The docs route takes over the full shell (own sidebar + top bar), so it
// fetches its own user/tier rather than receiving them from DashboardShell.
export default async function DocsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("tier")
    .eq("id", user?.id ?? "")
    .single();

  return <DocsShell email={user?.email ?? ""} tier={profile?.tier ?? "payg"} />;
}
