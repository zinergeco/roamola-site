import Link from "next/link";
import { notFound } from "next/navigation";
import { Admin } from "@/components/admin-shell";
import { Field } from "@/components/ui";
import { Form } from "@/components/forms";
import { Editor } from "@/components/editor";
import { saveMagnet } from "@/app/actions/admin";
import { needStaff } from "@/lib/auth";
import { one } from "@/lib/db";
import { library } from "@/lib/library";
export const metadata = { title: "Edit free guide", robots: "noindex" };
export default async function EditMagnet({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) { await needStaff("editor"); const { id } = await params, m = id === "new" ? null : await one("select * from magnet where id=$1", [Number(id) || 0]); if (id !== "new" && !m) notFound(); const lib = await library(); return <Admin at="/admin/free" editor><Link href="/admin/free">All free guides</Link><h1>{m ? m.title : "New free guide"}</h1>{(await searchParams).saved && <p className="msg" role="status">Saved.</p>}<div className="box"><Form action={saveMagnet} submit="Save guide"><input type="hidden" name="id" value={m?.id ?? ""} /><Field id="title" label="Title" defaultValue={m?.title} required maxLength={140} /><Field id="summary" label="One-line summary" defaultValue={m?.summary} required maxLength={300} /><div className="grid f"><Field id="audience" label="Who it's for" defaultValue={m?.audience} maxLength={60} /><Field id="slug" label="Web address" hint="Leave blank to make it from the title" defaultValue={m?.slug} maxLength={80} /></div><Editor value={m?.body ?? ""} {...lib} /><label className="check"><input type="checkbox" name="live" defaultChecked={m?.published} />Show this on the site</label></Form></div></Admin>; }
