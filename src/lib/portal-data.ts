import "server-only";
import { redirect } from "next/navigation";
import { isValidObjectId } from "mongoose";
import { getAdminSession } from "./admin-auth";
import { connectDb } from "./db";
import { Business, Installation, ManualPayment, PaymentOrder, Plan, SubscriptionEvent } from "./models";
import { ensureDefaultPlans, planFeatures, PLAN_KEYS, withoutRetiredFeatures } from "./catalog";
import type { AdminRole, ClientBusiness, ClientDetails, HistoricalOrder, PortalPlan, PublicPlan } from "./portal";

const plain = <T,>(value: unknown): T => JSON.parse(JSON.stringify(value));
export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return { ...session, role: session.role as AdminRole };
}
export async function loadBusinesses() {
  await requireAdmin(); await connectDb();
  return plain<ClientBusiness[]>(await Business.find({ deletedAt: null }).sort({ createdAt: -1 }).lean());
}
export async function loadPlans() {
  await requireAdmin(); await connectDb(); await ensureDefaultPlans();
  const plans = await Plan.find().lean<PortalPlan[]>();
  return plain<PortalPlan[]>(plans.map(p => ({ ...p, features: planFeatures(p), addOns: withoutRetiredFeatures(p.addOns) })))
    .sort((a, b) => PLAN_KEYS.indexOf(a.key) - PLAN_KEYS.indexOf(b.key));
}
export async function loadPublicPlans(): Promise<PublicPlan[] | null> {
  try {
    await connectDb();
    // Explicit projection and mapping keep commercial prices out of public HTML and RSC payloads.
    const plans = await Plan.find({ active: { $ne: false } }).select("key name userLimit features -_id").lean<PublicPlan[]>();
    if (!plans.length) return null;
    return plans.map(p => ({ key: p.key, name: p.name, userLimit: p.userLimit, features: planFeatures(p) }))
      .sort((a, b) => PLAN_KEYS.indexOf(a.key) - PLAN_KEYS.indexOf(b.key));
  } catch { return null; }
}
export async function loadClient(id: string) {
  await requireAdmin();
  if (!isValidObjectId(id)) return null;
  await connectDb();
  const business = await Business.findOne({ _id: id, deletedAt: null }).lean();
  if (!business) return null;
  const [installations, payments, events] = await Promise.all([
    Installation.find({ businessId: id }).select("-publicKey -recentNonces").sort({ createdAt: -1 }).lean(),
    ManualPayment.find({ businessId: id }).sort({ paidAt: -1 }).lean(),
    SubscriptionEvent.find({ businessId: id }).select("type reason createdAt actorType").sort({ createdAt: -1 }).limit(100).lean()
  ]);
  return plain<ClientDetails>({ business, installations, payments, events });
}
export async function loadHistoricalOrders() {
  await requireAdmin(); await connectDb();
  return plain<HistoricalOrder[]>(await PaymentOrder.find().select("orderId status amount").sort({ createdAt: -1 }).limit(100).lean());
}
