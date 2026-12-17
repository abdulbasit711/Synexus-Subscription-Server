import { getAdminSession } from "@/lib/admin-auth";
import { connectDb } from "@/lib/db";
import { Business, PaymentOrder, Plan } from "@/lib/models";
import { AdminClient } from "./ui";
import { ensureDefaultPlans, withoutRetiredFeatures } from "@/lib/catalog";
export default async function AdminPage() {
  const session = await getAdminSession(); if (!session) return <AdminClient authenticated={false} businesses={[]} plans={[]} payments={[]} />;
  await connectDb(); await ensureDefaultPlans(); const [businesses, plans, payments] = await Promise.all([Business.find({ deletedAt: null }).sort({ createdAt: -1 }).lean(), Plan.find().lean(), PaymentOrder.find().sort({ createdAt: -1 }).limit(100).lean()]);
  const visiblePlans = plans.map(plan => ({ ...plan, features: withoutRetiredFeatures(plan.features), addOns: withoutRetiredFeatures(plan.addOns) }));
  return <AdminClient authenticated role={session.role} businesses={JSON.parse(JSON.stringify(businesses))} plans={JSON.parse(JSON.stringify(visiblePlans))} payments={JSON.parse(JSON.stringify(payments))} />;
}
