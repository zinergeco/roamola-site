import { redirect } from "next/navigation";
import { AuthPage } from "@/components/auth-page";
import { Form } from "@/components/forms";
import { Field } from "@/components/ui";
import { setUp } from "@/app/actions/account";
import { one } from "@/lib/db";
export const metadata = { title: "Set up", robots: "noindex" };
export const dynamic = "force-dynamic";
export default async function Setup() { if (!process.env.DEV_ACCESS_PASSWORD || (await one("select 1 from person where role = 'admin'"))) redirect("/login"); return <AuthPage title="Create the owner login" text="This page works once. Use the build password you already have."><Form action={setUp} submit="Create owner login"><Field id="code" label="Build password" type="password" autoComplete="off" required /><Field id="name" label="Your name" autoComplete="name" required /><Field id="email" label="Your email" type="email" autoComplete="username" required /><Field id="password" label="Choose a new password" hint="At least 10 characters" type="password" autoComplete="new-password" minLength={10} required /></Form></AuthPage>; }
