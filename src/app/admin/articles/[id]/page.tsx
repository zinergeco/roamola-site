import Link from "next/link";
import { notFound } from "next/navigation";
import { Admin } from "@/components/admin-shell";
import { Field } from "@/components/ui";
import { Form } from "@/components/forms";
import { Editor } from "@/components/editor";
import { AiDraft } from "@/components/ai-draft";
import { deleteArticle, saveArticle } from "@/app/actions/admin";
import { needStaff } from "@/lib/auth";
import { aiOn } from "@/lib/ai";
import { one } from "@/lib/db";
import { library } from "@/lib/library";
import type { Article } from "@/lib/articles";
export const metadata = { title: "Edit article", robots: "noindex" };
export default async function EditArticle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  await needStaff("editor"); const { id } = await params, a = id === "new" ? null : await one<Article>("select * from article where id=$1", [Number(id) || 0]); if (id !== "new" && !a) notFound(); const lib = await library();
  return <Admin at="/admin/articles" editor><div className="row between"><Link href="/admin/articles">All articles</Link>{a && <Link href={`/uk/guides/${a.slug}`}>{a.status === "published" ? "See it live" : "Preview the page"}</Link>}</div><h1>{a ? a.title : "New article"}</h1>{(await searchParams).saved && <p className="msg" role="status">Saved.</p>}
    <div className="box"><Form action={saveArticle} submit="Save article"><input type="hidden" name="id" value={a?.id ?? ""} /><Field id="title" label="Title" defaultValue={a?.title} required maxLength={140} /><Field id="summary" label="Summary" hint="One or two sentences. Search results show this." defaultValue={a?.summary} required maxLength={300} /><div className="grid f"><Field id="category" label="Topic" defaultValue={a?.category ?? "Guides"} maxLength={40} /><Field id="slug" label="Web address" hint="Leave blank to make it from the title" defaultValue={a?.slug} maxLength={80} /></div>
      <Editor value={a?.body ?? ""} {...lib} />{aiOn() && <details><summary style={{ cursor: "pointer", fontWeight: 700, padding: "10px 0" }}>Draft with AI from my notes</summary><div className="col"><div className="field"><label htmlFor="notes">Your notes and facts</label><textarea id="notes" placeholder="Paste facts, points and sources. The draft uses only what's here." /></div><AiDraft job="article" from={["title", "notes"]} into="body" label="Write a draft (replaces the article box)" /></div></details>}
      <div className="field"><label htmlFor="sources">Sources</label><span className="hint">One on each line: Name | https://address</span><textarea id="sources" name="sources" defaultValue={a?.sources} style={{ minHeight: 90 }} /></div>
      <div className="grid f"><div className="field"><label htmlFor="image">Main picture</label><select id="image" name="image" defaultValue={a?.image}>{a && !lib.pictures.some((p) => p.code === a.image) && <option value={a.image}>Current picture</option>}{lib.pictures.map((p) => <option key={p.code} value={p.code}>{p.name}</option>)}</select></div><div className="field"><label htmlFor="picture">Or add a new one</label><input id="picture" name="picture" type="file" accept="image/jpeg,image/png,image/webp" /></div><Field id="image_alt" label="What the picture shows" defaultValue={a?.image_alt} maxLength={200} /></div>
      <label className="check"><input type="checkbox" name="live" defaultChecked={a?.status === "published"} />Show this on the site</label></Form></div>
    {a && <Form action={deleteArticle} submit="Delete article" kind="q" confirm={`Delete “${a.title}” for good?`}><input type="hidden" name="id" value={a.id} /></Form>}</Admin>;
}
