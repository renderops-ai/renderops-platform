import { getBillingSummary } from "@/lib/actions/billing";
import { BillingScreen } from "@/components/dashboard/billing/BillingScreen";

export default async function BillingPage() {
  const data = await getBillingSummary();
  return <BillingScreen data={data} />;
}
