import { notFound } from "next/navigation";
import { ClientDetails } from "@/components/client-details";
import { loadClient, loadPlans, requireAdmin } from "@/lib/portal-data";
export const metadata = { title: "Client details" };
export default async function ClientPage({ params }: { params: Promise<{ businessId: string }> }) {
  const { businessId } = await params; const [details, plans, session] = await Promise.all([loadClient(businessId), loadPlans(), requireAdmin()]);
  if (!details) notFound();
  return <ClientDetails key={businessId} initialDetails={details} plans={plans} role={session.role}/>;
}
