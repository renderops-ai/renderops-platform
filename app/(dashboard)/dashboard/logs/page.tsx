import { LogsScreen } from "@/components/dashboard/logs/LogsScreen";
import { getRuns } from "@/lib/actions/runs";
import { createClient } from "@/lib/supabase/server";

export default async function LogsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const runs = await getRuns();
  return <LogsScreen runs={runs} userId={user?.id ?? ""} />;
}
