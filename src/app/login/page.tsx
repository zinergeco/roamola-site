import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthPage } from "@/components/auth-page";
import { Form } from "@/components/forms";
import { Field } from "@/components/ui";
import { logIn } from "@/app/actions/account";
import { me } from "@/lib/auth";
export const metadata = { title: "Log in", robots: "noindex" };
export default async function Login() { const p = await me(); if (p) redirect(p.role === "member" ? "/account" : "/admin"); return <AuthPage title="Log in" foot={<><Link href="/signup">Create a free account</Link><Link href="/forgot">Forgotten your password?</Link></>}><Form action={logIn} submit="Log in"><Field id="email" label="Email" type="email" autoComplete="username" required /><Field id="password" label="Password" type="password" autoComplete="current-password" required /></Form></AuthPage>; }
