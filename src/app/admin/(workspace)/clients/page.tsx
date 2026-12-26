import { ClientDirectory } from "@/components/client-directory";
import { loadBusinesses, requireAdmin } from "@/lib/portal-data";
export const metadata = { title: "Client businesses" };
export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ status?: string; coverage?: string }> }) {
  const [businesses, session, filters] = await Promise.all([loadBusinesses(), requireAdmin(), searchParams]);
  return <ClientDirectory key={`${filters.status}:${filters.coverage}`} businesses={businesses} role={session.role} initialStatus={filters.status} initialCoverage={filters.coverage}/>;
}
