import { LogsScreen } from "@/components/dashboard/logs/LogsScreen";
import { getRuns } from "@/lib/actions/runs";
import { getUser } from "@/lib/auth-session";

export default async function LogsPage() {
  const user = await getUser();
  const runs = await getRuns();
  return <LogsScreen runs={runs} userId={user?.id ?? ""} />;
}
