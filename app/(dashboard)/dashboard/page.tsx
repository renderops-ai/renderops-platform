import { redirect } from "next/navigation";

// Sandboxes is the dashboard's home screen in the new design.
export default function DashboardPage() {
  redirect("/dashboard/sandboxes");
}
