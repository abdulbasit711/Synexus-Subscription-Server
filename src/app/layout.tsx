import "./styles.css";
import localFont from "next/font/local";
const manrope = localFont({ src: "./fonts/manrope.woff2", display: "swap", variable: "--font-manrope" });
export const metadata = { title: { default: "Synexus — Connected business, continued support", template: "%s | Synexus" }, description: "Explore PANDAS ERP plans, business activation, annual support, and cloud backups with Synexus." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en" className={manrope.variable}><body>{children}</body></html>; }
