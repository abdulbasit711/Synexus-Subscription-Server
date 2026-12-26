import Link from "next/link";
export default function NotFound() { return <section className="card empty-state"><h1>Client not found</h1><p className="muted">This business may have been removed, or the link may be incorrect.</p><Link className="button" href="/admin/clients">Back to client businesses</Link></section>; }
