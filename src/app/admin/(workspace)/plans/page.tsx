import { PlanCatalog } from "@/components/plan-catalog";
import { loadPlans, loadHistoricalOrders, requireAdmin } from "@/lib/portal-data";
export const metadata = { title: "Plan catalog" };
export default async function PlansPage() { const [plans, orders, session] = await Promise.all([loadPlans(), loadHistoricalOrders(), requireAdmin()]); return <PlanCatalog plans={plans} orders={orders} role={session.role}/>; }
