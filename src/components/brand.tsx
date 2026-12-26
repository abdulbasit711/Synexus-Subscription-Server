import Link from "next/link";
export function Brand({ inverse = false }: { inverse?: boolean }) {
  return <Link href="/" className={`brand-lockup${inverse ? " inverse" : ""}`} aria-label="Synexus home"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><path d="M8 9h13a4 4 0 0 1 0 8H11a4 4 0 0 0 0 8h13M24 23H11a4 4 0 0 1 0-8h10a4 4 0 0 0 0-8H8" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg></span><span className="brand-text">synexus<span>BY PANDAS</span></span></Link>;
}
export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, string> = {
    overview: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    clients: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M16 3a4 4 0 0 1 0 8 M22 21v-2a4 4 0 0 0-3-3.87 M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
    plans: "M12 3 2 8l10 5 10-5-10-5z M2 12l10 5 10-5 M2 16l10 5 10-5",
    guide: "M4 3h12a4 4 0 0 1 4 4v14H8a4 4 0 0 1-4-4V3z M4 17a4 4 0 0 1 4-4h12 M8 6h8 M8 9h5",
    arrow: "M5 12h14 M13 6l6 6-6 6", check: "m5 12 4 4L19 6", plus: "M12 5v14 M5 12h14",
    shield: "M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7l-9-4z m-4 9 3 3 5-6",
    cloud: "M7 18a5 5 0 1 1 .7-9.95A7 7 0 0 1 21 11a3.5 3.5 0 0 1-1 7 M12 12v9 m-3-3 3 3 3-3",
    clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0 M12 7v5l3 2",
    bolt: "m13 2-9 12h7l-1 8 10-12h-7l1-8z",
    menu: "M4 6h16 M4 12h16 M4 18h16", close: "m6 6 12 12 M18 6 6 18",
    logout: "M9 4H4v16h5 M10 12h11 m-4-4 4 4-4 4",
    search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0 m-1 5 6 6",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name] || paths.shield}/></svg>;
}
