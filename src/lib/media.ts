import { one } from "./db";
/** A picture's real type, from its first bytes. */
export const pictureType = (b: Buffer) => { const h = b.subarray(0, 12); return h[0] === 0xff && h[1] === 0xd8 ? "image/jpeg" : h.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ? "image/png" : h.toString("latin1", 0, 4) === "RIFF" && h.toString("latin1", 8, 12) === "WEBP" ? "image/webp" : null; };
/** Checks the real file type, not its name. Returns the new picture's number, null if none was sent, or a message. */
export async function savePicture(f: FormDataEntryValue | null, personId: number, alt: string, isPublic: boolean): Promise<number | null | string> {
  if (!(f instanceof File) || f.size === 0) return null;
  if (f.size > 3_000_000) return "That picture is over 3 MB. Choose a smaller one.";
  const b = Buffer.from(await f.arrayBuffer()), type = pictureType(b);
  if (!type) return "Use a JPG, PNG or WebP picture.";
  return (await one<{ id: number }>("insert into media (name, alt, type, bytes, person_id, public) values ($1,$2,$3,$4,$5,$6) returning id", [f.name.slice(0, 120), alt.slice(0, 200), type, b, personId, isPublic]))!.id;
}
