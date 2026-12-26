import { AdminShell } from "@/components/admin-shell";
import { requireAdmin } from "@/lib/portal-data";
export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  return <AdminShell role={session.role}>{children}</AdminShell>;
}
