"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Brand, Icon } from "./brand";
import type { AdminRole } from "@/lib/portal";
const navigation = [{ href: "/admin", label: "Overview", icon: "overview" }, { href: "/admin/clients", label: "Client businesses", icon: "clients" }, { href: "/admin/plans", label: "Plan catalog", icon: "plans" }, { href: "/admin/guide", label: "Service guide", icon: "guide" }];
export function AdminShell({ role, children }: { role: AdminRole; children: ReactNode }) {
  const pathname = usePathname(); const router = useRouter();
  const [open, setOpen] = useState(false); const [signingOut, setSigningOut] = useState(false); const [error, setError] = useState("");
  const sidebar = useRef<HTMLElement>(null); const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const media = window.matchMedia("(min-width: 761px)"); const change = () => { if (media.matches) setOpen(false); };
    media.addEventListener("change", change); return () => media.removeEventListener("change", change);
  }, []);
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow; document.body.style.overflow = "hidden";
    sidebar.current?.querySelector<HTMLButtonElement>("button")?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
      if (event.key !== "Tab") return;
      const controls = Array.from(sidebar.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)') || []).filter(el => el.getClientRects().length);
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", keydown);
    return () => { document.body.style.overflow = previousOverflow; document.removeEventListener("keydown", keydown); menuButton.current?.focus(); };
  }, [open]);
  const current = navigation.find(item => item.href === "/admin" ? pathname === item.href : pathname.startsWith(item.href));
  async function signOut() {
    setSigningOut(true); setError("");
    try { const response = await fetch("/api/v1/admin/session", { method: "DELETE" }); if (!response.ok) throw new Error(); router.replace("/admin/login"); router.refresh(); }
    catch { setError("Could not sign out. Please try again."); setSigningOut(false); }
  }
  return <div className="admin-app"><a className="skip-link" href="#main-content">Skip to content</a>
    {open && <button className="nav-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)}/>}
    <aside ref={sidebar} id="workspace-navigation" className={`sidebar ${open ? "is-open" : ""}`} aria-label="Workspace navigation">
      <div className="sidebar-brand"><Brand inverse/><button className="icon-button mobile-only" aria-label="Close navigation" onClick={() => setOpen(false)}><Icon name="close"/></button></div>
      <div className="sidebar-label">CONTROL CENTER</div><nav>{navigation.map(item => { const active = current?.href === item.href; return <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`nav-item ${active ? "active" : ""}`} aria-current={active ? "page" : undefined}><Icon name={item.icon}/>{item.label}{active && <span className="nav-dot"/>}</Link>; })}</nav>
      <div className="sidebar-guide"><span className="sidebar-guide-icon"><Icon name="shield"/></span><h3>Every client. Connected.</h3><p>Activation, support, and business continuity in one place.</p><Link href="/admin/guide" onClick={() => setOpen(false)}>Explore the service guide <span>↗</span></Link></div>
      <div className="sidebar-bottom"><span className="avatar">{role.slice(0, 1).toUpperCase()}</span><div><strong>Synexus administrator</strong><span className="role-label">{role} access</span></div><button className="icon-button" aria-label="Sign out" disabled={signingOut} onClick={signOut}><Icon name="logout"/></button></div>{error && <p role="alert" className="sidebar-error">{error}</p>}
    </aside>
    <div className="workspace" inert={open || undefined}><div className="workspace-topbar"><div className="breadcrumb"><button ref={menuButton} className="icon-button mobile-only" aria-label="Open navigation" aria-expanded={open} aria-controls="workspace-navigation" onClick={() => setOpen(true)}><Icon name="menu"/></button><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>{current?.label || "Client businesses"}</strong></div><Link href="/" className="public-link">Public website <span aria-hidden="true">↗</span></Link></div><main id="main-content" className="workspace-content" tabIndex={-1}>{children}</main><footer className="workspace-footer"><span>Synexus by PANDAS</span><span>Licensing & annual support</span></footer></div>
  </div>;
}
