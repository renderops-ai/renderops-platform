import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getUser } from "@/lib/auth-session";
import { db } from "@/lib/db";
import { profiles } from "@/lib/db/schema";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getUser();

  if (!user) {
    redirect("/sign-in");
  }

  // tier lives on the app `profiles` row, keyed by the Better Auth user id.
  const [profile] = await db
    .select({ tier: profiles.tier })
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);

  return (
    <DashboardShell email={user.email ?? ""} tier={profile?.tier ?? "payg"}>
      {children}
    </DashboardShell>
  );
}
