import type { ReactNode } from "react";
import { coverage, type ClientBusiness } from "@/lib/portal";
export function PageHeader({ eyebrow = "WORKSPACE", title, description, children }: { eyebrow?: string; title: string; description: string; children?: ReactNode }) {
  return <header className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p className="muted">{description}</p></div>{children && <div className="heading-actions">{children}</div>}</header>;
}
export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return <div className="empty-state"><span className="empty-orbit" aria-hidden="true">◇</span><h3>{title}</h3><div className="muted">{children || "Details will appear here when they are available."}</div></div>;
}
export function AccessBadge({ business }: { business: ClientBusiness }) {
  const label = business.contractVersion !== 2 ? "Needs review" : business.configuredStatus === "suspended" ? "Suspended" : "Active";
  return <span className={`badge ${label === "Active" ? "green" : label === "Suspended" ? "red" : "amber"}`}><i/>{label}</span>;
}
export function CoverageBadge({ business }: { business: ClientBusiness }) {
  const label = coverage(business);
  return <span className={`badge ${label === "Covered" ? "green" : label === "Expired" ? "red" : "amber"}`}>{label}</span>;
}
