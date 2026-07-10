import { UsageScreen } from "@/components/dashboard/usage/UsageScreen";
import { getUsageMetrics } from "@/lib/actions/usageMeters";
import { getUser } from "@/lib/auth-session";

export default async function UsagePage() {
  const user = await getUser();
  const data = await getUsageMetrics();
  return <UsageScreen data={data} userId={user?.id ?? ""} />;
}
