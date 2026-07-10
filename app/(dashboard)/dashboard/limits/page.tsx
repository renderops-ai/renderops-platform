import { LimitsScreen } from "@/components/dashboard/limits/LimitsScreen";
import { getUser } from "@/lib/auth-session";

export default async function LimitsPage() {
  const user = await getUser();
  return <LimitsScreen userEmail={user?.email ?? ""} />;
}
