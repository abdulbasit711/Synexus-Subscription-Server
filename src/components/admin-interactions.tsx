"use client";
import { useEffect, useId, useRef, useState, type ReactNode, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "./brand";
import type { AdminRole, ClientBusiness } from "@/lib/portal";

export function useAdminRequest() {
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(""); const [failed, setFailed] = useState(false);
  async function request<T>(url: string, method = "GET", body?: unknown): Promise<T | null> {
    setBusy(true); setMessage(""); setFailed(false);
    try {
      const response = await fetch(url, { method, headers: { "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
      if (response.status === 401) { window.location.assign("/admin/login"); return null; }
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "The request could not be completed.");
      return result.data as T;
    } catch (error) { setFailed(true); setMessage(error instanceof Error ? error.message : "Connection interrupted. Please try again."); return null; }
    finally { setBusy(false); }
  }
  return { busy, message, failed, request, setMessage, setFailed };
}
export function Feedback({ message, failed = false }: { message: string; failed?: boolean }) {
  return message ? <div className={`notice ${failed ? "error" : ""}`} role={failed ? "alert" : "status"}>{message}</div> : null;
}
export function ActivationCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false); const [error, setError] = useState("");
  useEffect(() => { setCopied(false); setError(""); }, [code]);
  return code ? <section className="activation-code" data-testid="activation-code"><span className="eyebrow">READY FOR ACTIVATION</span><h2>Save this activation code</h2><p>{code}</p><button className="small" onClick={async () => { try { await navigator.clipboard.writeText(code); setCopied(true); setError(""); } catch { setError("Copy is unavailable. Select and copy the code above."); } }}>{copied ? "Copied" : "Copy code"}<Icon name="check" size={15}/></button><small>Single use · expires after seven days · shown only when issued</small>{error && <small role="status">{error}</small>}</section> : null;
}
export function Modal({ title, children, onClose, busy = false }: { title: string; children: ReactNode; onClose: () => void; busy?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null); const id = useId();
  useEffect(() => { const dialog = ref.current; dialog?.showModal(); return () => dialog?.close(); }, []);
  return <dialog ref={ref} className="dialog" aria-labelledby={id} onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}><h2 id={id}>{title}</h2>{children}</dialog>;
}
type ActionKind = "activation-code" | "suspend" | "reactivate" | "transfer" | "delete" | "bootstrap" | "cancel-downgrade";
const actionLabels: Record<ActionKind, string> = { "activation-code": "Issue a new activation code", suspend: "Suspend ERP access", reactivate: "Reactivate ERP access", transfer: "Transfer installation", delete: "Delete business", bootstrap: "Correct pending owner username", "cancel-downgrade": "Cancel pending downgrade" };
export function BusinessActions({ business, role, onChanged, showBootstrap = false, onDeleted, onCode, showCancelDowngrade = false }: { business: ClientBusiness; role: AdminRole; onChanged?: () => void; showBootstrap?: boolean; onDeleted?: () => void; onCode?: (code: string) => void; showCancelDowngrade?: boolean }) {
  const router = useRouter(); const [kind, setKind] = useState<ActionKind | null>(null); const [code, setCode] = useState(""); const [menuOpen, setMenuOpen] = useState(false);
  const api = useAdminRequest();
  if (role === "viewer") return null;
  function open(next: ActionKind, event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault(); setMenuOpen(false); api.setMessage(""); setKind(next);
  }
  async function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!kind) return;
    const form = Object.fromEntries(new FormData(event.currentTarget));
    const base = `/api/v1/admin/businesses/${business._id}`;
    const path = kind === "delete" || kind === "suspend" || kind === "reactivate" ? base : `${base}/${kind === "cancel-downgrade" ? "plan" : kind}`;
    const method = kind === "delete" || kind === "cancel-downgrade" ? "DELETE" : ["suspend", "reactivate", "bootstrap"].includes(kind) ? "PATCH" : "POST";
    const saved = await api.request<{ activationCode?: string }>(path, method, { ...form,
      ...(["suspend", "reactivate"].includes(kind) ? { configuredStatus: kind === "suspend" ? "suspended" : "active" } : {}),
      ...(kind === "transfer" ? { mode: "enroll" } : {}) });
    if (!saved) return;
    if (saved.activationCode) { if (onCode) onCode(saved.activationCode); else setCode(saved.activationCode); }
    if (kind === "delete") { setKind(null); if (onDeleted) onDeleted(); else { router.push("/admin/clients"); router.refresh(); } return; }
    api.setMessage(`${actionLabels[kind]} completed.`); setKind(null); onChanged?.(); router.refresh();
  }
  return <>
    <button className="button ghost small" aria-label={`More actions for ${business.name}`} title="More client actions" onClick={() => setMenuOpen(true)}>•••</button>
    {menuOpen && <Modal title={`Actions for ${business.name}`} onClose={() => setMenuOpen(false)}><div className="client-action-list">
      <button onClick={e => open("activation-code", e)}>New code</button><button onClick={e => open(business.configuredStatus === "suspended" ? "reactivate" : "suspend", e)}>{business.configuredStatus === "suspended" ? "Reactivate" : "Suspend"}</button>
      {showBootstrap && <button onClick={e => open("bootstrap", e)}>Correct pending owner username</button>}
      {showCancelDowngrade && <button onClick={e => open("cancel-downgrade", e)}>Cancel pending downgrade</button>}
      {role === "owner" && <><button onClick={e => open("transfer", e)}>Transfer</button><button className="danger-text" onClick={e => open("delete", e)}>Delete</button></>}
    </div><div className="dialog-actions"><button className="secondary" onClick={() => setMenuOpen(false)}>Close</button></div></Modal>}
    {kind && <Modal title={kind === "delete" ? `Delete ${business.name}?` : actionLabels[kind]} busy={api.busy} onClose={() => setKind(null)}>
      {kind === "delete" ? <><p>This removes the business from the active list and revokes its installation and activation codes. Payment and audit history will be retained.</p><p className="muted">The ERP receives the suspension when it reconnects. Offline access follows its existing cached license.</p></> : kind === "transfer" ? <p>Restore this business’s database on the destination before enrolling with the new code. Transfer revokes the old installation and does not restart support coverage. An offline installation retains its existing cached deadline.</p> : kind === "activation-code" ? <p>A new code replaces any unused activation code. Copy it after issuing; it is shown only once and expires in seven days.</p> : kind === "suspend" ? <p>Access changes reach the ERP at its next successful verification. Support dates remain unchanged.</p> : <p>This change will be recorded in the client’s audit history.</p>}
      <form className="stack" data-testid={kind === "delete" ? "delete-business" : "client-action"} onSubmit={apply}>
        {kind === "delete" && <label className="field">Type the business name exactly to confirm<input name="confirmName" autoComplete="off" autoFocus required/></label>}
        {kind === "bootstrap" && <label className="field">Corrected owner username<input name="username" required autoFocus autoComplete="off"/></label>}
        <label className="field">{kind === "delete" ? "Deletion reason" : "Reason for this change"}<textarea name="reason" minLength={3} maxLength={2000} autoFocus={kind !== "delete" && kind !== "bootstrap"} required rows={3}/></label>
        <Feedback message={api.message} failed={api.failed}/><div className="dialog-actions"><button type="button" className="secondary" disabled={api.busy} onClick={() => setKind(null)}>Cancel</button><button className={kind === "delete" || kind === "suspend" ? "danger" : ""} disabled={api.busy}>{api.busy ? "Saving…" : kind === "delete" ? "Delete business" : "Confirm change"}</button></div>
      </form></Modal>}
    {code && <Modal title="Your activation code is ready" onClose={() => { setCode(""); api.setMessage(""); }}><ActivationCode code={code}/><button className="secondary" onClick={() => setCode("")}>Close</button></Modal>}
  </>;
}
