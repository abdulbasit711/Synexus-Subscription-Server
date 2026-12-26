import { redirect } from "next/navigation";
import { ClientRegistration } from "@/components/client-registration";
import { loadPlans, requireAdmin } from "@/lib/portal-data";
export const metadata = { title: "Register a business" };
export default async function NewClientPage() { const session = await requireAdmin(); if (session.role === "viewer") redirect("/admin/clients"); return <ClientRegistration plans={await loadPlans()}/>; }
