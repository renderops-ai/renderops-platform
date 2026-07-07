import { UsageScreen } from "@/components/dashboard/usage/UsageScreen";
import { getUsageMetrics } from "@/lib/actions/usageMeters";
import { createClient } from "@/lib/supabase/server";

export default async function UsagePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const data = await getUsageMetrics();
  return <UsageScreen data={data} userId={user?.id ?? ""} />;
}
