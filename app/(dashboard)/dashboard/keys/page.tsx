import { listKeys } from "@/lib/actions/keys";
import { KeysClient } from "@/components/dashboard/KeysClient";

export default async function KeysPage() {
  const result = await listKeys();
  const initialKeys = Array.isArray(result) ? result : [];

  return <KeysClient initialKeys={initialKeys} />;
}
