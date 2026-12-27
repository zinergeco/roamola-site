import { Page } from "@/components/ui";
import Link from "next/link";
export default function NotFound() { return <Page region="uk"><h1>We can&apos;t find that page</h1><p className="lead">The address may have changed.</p><div className="row"><Link className="btn" href="/uk">Go to the home page</Link><Link className="btn s" href="/uk/tools">See the tools</Link></div></Page>; }
