import Link from "next/link";
import { AuthPage } from "@/components/auth-page";
import { Form } from "@/components/forms";
import { Field } from "@/components/ui";
import { forgot } from "@/app/actions/account";
export const metadata = { title: "Reset your password", robots: "noindex" };
export default function Forgot() { return <AuthPage title="Reset your password" foot={<><Link href="/login">Back to log in</Link><Link href="/uk/contact">Contact us</Link></>}><Form action={forgot} submit="Send reset link"><Field id="email" label="Email" type="email" autoComplete="username" required /></Form></AuthPage>; }
