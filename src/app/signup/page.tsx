import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthPage } from "@/components/auth-page";
import { Form, Trap } from "@/components/forms";
import { Field } from "@/components/ui";
import { signUp } from "@/app/actions/account";
import { me } from "@/lib/auth";
export const metadata = { title: "Create a free account", robots: "noindex" };
export default async function Signup() { if (await me()) redirect("/account"); return <AuthPage title="Create a free account" text="For places to stay and hospitality services. Free while we launch, and no card needed." foot={<Link href="/login">I already have an account</Link>}><Form action={signUp} submit="Create account"><Trap /><Field id="name" label="Your name" autoComplete="name" required maxLength={100} /><Field id="business" label="Business name (optional)" autoComplete="organization" maxLength={150} /><Field id="email" label="Email" type="email" autoComplete="username" required /><Field id="password" label="Password" hint="At least 10 characters" type="password" autoComplete="new-password" minLength={10} required /><p className="small">By creating an account you agree to the <Link href="/uk/terms">terms</Link>. See the <Link href="/uk/privacy">privacy notice</Link>.</p></Form></AuthPage>; }
