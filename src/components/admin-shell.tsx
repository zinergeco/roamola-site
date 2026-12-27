import { Shell } from "./ui";
import { needStaff } from "@/lib/auth";
import { one } from "@/lib/db";
export async function Admin({ at, editor, children }: { at: string; editor?: boolean; children: React.ReactNode }) {
  const p = await needStaff(editor ? "editor" : "admin"), n = p.role === "admin" ? await one<{ l: number; q: number }>("select (select count(*) from lead where status='new') l, (select count(*) from listing where status='pending') q") : null, c = (t: string, x?: number) => (x ? `${t} (${x})` : t);
  return <Shell dark title="Control room" who="Control room" at={at} nav={[...(p.role === "admin" ? ([["/admin", "home", "Overview"], ["/admin/leads", "ticket", c("Leads", n?.l)], ["/admin/listings", "shield", c("Listings to check", n?.q)]] as [string, string, string][]) : []), ["/admin/articles", "doc", "Articles"], ["/admin/free", "spark", "Free guides"], ...(p.role === "admin" ? ([["/admin/affiliates", "link", "Affiliates"], ["/admin/planner", "cal", "Trip planner"], ["/admin/rules", "coin", "Levy figures"], ["/admin/areas", "map", "Areas"], ["/admin/people", "users", "People"]] as [string, string, string][]) : []), ["/account", "user", "My account"], ["/uk", "search", "View the site"]]}>{children}</Shell>;
}
