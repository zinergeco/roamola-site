import { AuthPage } from "@/components/auth-page";
import { Form } from "@/components/forms";
import { Field } from "@/components/ui";
import { reset } from "@/app/actions/account";
export const metadata = { title: "Choose a new password", robots: "noindex", referrer: "no-referrer" as const };
export default async function Reset({ params }: { params: Promise<{ token: string }> }) { return <AuthPage title="Choose a new password"><Form action={reset} submit="Save password"><input type="hidden" name="token" value={(await params).token} /><Field id="password" label="New password" hint="At least 10 characters" type="password" autoComplete="new-password" minLength={10} required /></Form></AuthPage>; }
