import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { LoginForm } from "@/components/login-form";
export const metadata = { title: "Administrator sign-in" };
export default async function LoginPage() { if (await getAdminSession()) redirect("/admin"); return <LoginForm/>; }
