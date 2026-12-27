import Link from "next/link";
import { Page } from "@/components/ui";
import { regionOf } from "@/lib/region";
export const metadata = { title: "Privacy notice", alternates: { canonical: "/uk/privacy" } };
export default async function Privacy({ params }: { params: Promise<{ region: string }> }) { const region = await regionOf(params); return <Page region={region}><div className="narrow prose"><h1>Privacy notice</h1><p>Zinerge Limited, trading as Roamola, is responsible for your data. To ask about it, or to see, correct or delete it, use the <Link href={`/${region}/contact`}>contact form</Link>. Last updated 27 December 2026.</p>
<h2>What we collect and why</h2><div className="scroll"><table className="cards"><thead><tr><th>When you</th><th>We keep</th><th>Why we&apos;re allowed</th></tr></thead><tbody>
<tr><th scope="row">Open a free guide</th><td>Email, and your name and business if given</td><td>To give you what you asked for. Marketing emails only if you tick the box.</td></tr>
<tr><th scope="row">Ask Zinerge for help</th><td>Your contact details and what you tell us</td><td>Steps you asked for before a contract</td></tr>
<tr><th scope="row">Join a waiting list or contact us</th><td>Email and message</td><td>To answer you</td></tr>
<tr><th scope="row">Send an enquiry</th><td>Contact details, dates and message</td><td>To pass it to the business you chose. It then looks after its own copy.</td></tr>
<tr><th scope="row">Have an account</th><td>Name, email, a scrambled password, listings, checklists and booking records</td><td>To run your account</td></tr>
<tr><th scope="row">Save a trip</th><td>Your stops, dates and notes, under a random link. No name or email.</td><td>To give you a link to come back to or share. It&apos;s deleted 12 months after your last save, or when you delete it.</td></tr>
<tr><th scope="row">Follow a commission link</th><td>The link, the page and the time. Nothing about you.</td><td>Our interest in checking what partners owe us</td></tr></tbody></table></div>
<p>If you host, use first names or booking numbers for guests in your records. You&apos;re responsible for the guest details you add.</p>
<h2>Who sees it</h2><p>Our team, the business you contact, and the companies that host our server and send our email. If you ask for an AI draft, the text you give is sent to Anthropic to write it. We don&apos;t sell your details.</p>
<h2>How long we keep it</h2><p>Leads and messages for up to two years after we last speak. Account data until you close your account. You can close it yourself, which deletes your listings and records straight away. Backups may hold a copy for a short time after.</p>
<h2>Cookies</h2><p>We use one cookie, and only when you log in. It keeps you signed in. The trip planner also remembers your trip on your own device, so it&apos;s there when you come back. We don&apos;t use advertising or tracking cookies. Partner sites you visit from our links set their own.</p>
<h2>Your rights</h2><p>You can ask to see, correct, move, limit or delete your data, object to how we use it, and stop marketing at any time. If you&apos;re unhappy with our answer, you can complain to the <a href="https://ico.org.uk/make-a-complaint/">Information Commissioner&apos;s Office</a>.</p></div></Page>; }
