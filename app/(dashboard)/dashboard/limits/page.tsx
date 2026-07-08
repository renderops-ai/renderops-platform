import { LimitsScreen } from "@/components/dashboard/limits/LimitsScreen";
import { createClient } from "@/lib/supabase/server";

export default async function LimitsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return <LimitsScreen userEmail={user?.email ?? ""} />;
}
