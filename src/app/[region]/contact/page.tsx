import { Page, Field } from "@/components/ui";
import { Form, Trap } from "@/components/forms";
import { Notice } from "@/components/lead-forms";
import { sendLead } from "@/app/actions/public";
import { regionOf } from "@/lib/region";
export const metadata = { title: "Contact", alternates: { canonical: "/uk/contact" } };
export default async function Contact({ params }: { params: Promise<{ region: string }> }) { const region = await regionOf(params); return <Page region={region}><div className="narrow col"><h1>Contact us</h1><p className="lead">Tell us about a wrong fact, a problem with a listing, your data or anything else.</p><div className="box"><Form action={sendLead} submit="Send message" clear count={["contact", {}]}><Trap /><input type="hidden" name="kind" value="contact" /><input type="hidden" name="region" value={region} /><input type="hidden" name="source" value="contact-page" /><Field id="name" label="Your name" autoComplete="name" required maxLength={100} /><Field id="email" label="Email" type="email" autoComplete="email" required /><div className="field"><label htmlFor="message">Message</label><textarea id="message" name="message" required maxLength={3000} /></div><Notice region={region}>We use your details to reply.</Notice></Form></div></div></Page>; }
