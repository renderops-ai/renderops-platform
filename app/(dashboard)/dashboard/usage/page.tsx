import { getUsageSummary } from "@/lib/actions/usage";
import { UsageScreen } from "@/components/dashboard/usage/UsageScreen";

export default async function UsagePage() {
  const data = await getUsageSummary();
  return <UsageScreen data={data} />;
}
