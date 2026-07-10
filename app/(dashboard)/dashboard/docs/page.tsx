import { eq } from "drizzle-orm";
import { getUser } from "@/lib/auth-session";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { DocsShell } from "@/components/dashboard/docs/DocsShell";

// The docs route takes over the full shell (own sidebar + top bar), so it
// fetches its own user/tier rather than receiving them from DashboardShell.
// tier lives on the app `profiles` row, keyed by the Better Auth user id.
export default async function DocsPage() {
  const user = await getUser();
  const [profile] = user
    ? await db
        .select({ tier: profiles.tier })
        .from(profiles)
        .where(eq(profiles.id, user.id))
        .limit(1)
    : [];
  return <DocsShell email={user?.email ?? ""} tier={profile?.tier ?? "payg"} />;
}
