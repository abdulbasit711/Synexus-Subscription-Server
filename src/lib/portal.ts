export type PlanKey = "basic" | "premium" | "enterprise";
export type AdminRole = "owner" | "operator" | "viewer";
export type PublicPlan = { key: PlanKey; name: string; userLimit: number; features: string[] };
export type PortalPlan = PublicPlan & { installationPrice: number; annualPrice: number; active?: boolean; addOns?: string[] };
export type ClientBusiness = {
  _id: string; name: string; region: string; externalReference?: string; planKey: PlanKey;
  contractVersion: number; configuredStatus: string; expiryPolicy?: string; supportExpiresAt?: string | null;
  provisioningMode: string; firstActivatedAt?: string | null; installationPrice: number;
  initialInstallationPrice?: number | null; annualSupportPrice: number; userLimit: number; revision: number;
  requestedPlan?: { planKey: PlanKey } | null; agreementNotes?: string; createdAt: string; updatedAt: string;
  backupEnabled?: boolean; backupHost?: string; backupDatabase?: string;
};
export type ClientInstallation = {
  _id: string; label: string; status: string; lastSeenAt?: string; activatedAt?: string;
  provisioningCompleteAt?: string; deploymentId?: string; localBusinessId?: string;
  telemetry?: { erpVersion?: string; activeUserCount?: number; appliedRevision?: number; syncResult?: string; lastError?: string };
};
export type ClientPayment = { _id: string; purpose: string; amount: number; discount: number; method: string; reference?: string; reason?: string; paidAt: string };
export type ClientEvent = { _id: string; type: string; reason?: string; createdAt: string; actorType?: string };
export type ClientDetails = { business: ClientBusiness; installations: ClientInstallation[]; payments: ClientPayment[]; events: ClientEvent[] };
export type HistoricalOrder = { _id: string; orderId: string; status: string; amount: number };
export const planName = (key: string) => ({ basic: "Essential", premium: "Premium", enterprise: "Enterprise" }[key] || key);
export const money = (value: number) => `PKR ${Number(value || 0).toLocaleString("en-PK")}`;
export const date = (value?: string | null, withTime = false) => value ? new Date(value).toLocaleString("en-GB", {
  timeZone: "Asia/Karachi", day: "2-digit", month: "short", year: "numeric", ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {})
}) : "Not set";
export function coverage(business: ClientBusiness, now = Date.now()) {
  if (!business.supportExpiresAt) return "No coverage";
  const remaining = new Date(business.supportExpiresAt).getTime() - now;
  return remaining <= 0 ? "Expired" : remaining <= 30 * 86400000 ? "Expiring soon" : "Covered";
}
export const FEATURE_LABELS: Record<string, string> = {
  advancedReports: "Advanced reports", productAnalytics: "Product analytics", advancedBarcodeDesigns: "Advanced barcode designs",
  whatsappMessages: "WhatsApp messaging", whatsappDailySummary: "WhatsApp daily summaries", cloudBackup: "Cloud backups",
  removeWatermark: "Watermark-free messages", customThermalLogo: "Custom receipt branding", weeklyCustomerReminders: "Weekly customer reminders"
};
export const PLAN_COPY: Record<PlanKey, { eyebrow: string; description: string }> = {
  basic: { eyebrow: "A focused foundation", description: "The everyday ERP essentials for an owner running a business independently." },
  premium: { eyebrow: "Room to grow", description: "Deeper reporting, connected communication, and weekly cloud backups for a growing team." },
  enterprise: { eyebrow: "Your business, elevated", description: "More team capacity, custom branding, and daily cloud backups for established operations." }
};
