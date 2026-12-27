import { q } from "../db";
export type Out = { city: string; to: string; from: string; end: string; adults: number; rooms: number };
/** Outside sites the planner may open. Addresses are built here, never taken from the visitor. */
export const PARTNERS = {
  trainline: { name: "Trainline", for: "ride", url: () => "https://www.thetrainline.com/" },
  "national-rail": { name: "National Rail", for: "ride", url: () => "https://www.nationalrail.co.uk/" },
  "national-express": { name: "National Express", for: "ride", url: () => "https://www.nationalexpress.com/en" },
  flixbus: { name: "FlixBus", for: "ride", url: () => "https://www.flixbus.co.uk/" },
  booking: { name: "Booking.com", for: "stay", url: (o: Out) => `https://www.booking.com/searchresults.en-gb.html?ss=${encodeURIComponent(`${o.city}, United Kingdom`)}&checkin=${o.from}&checkout=${o.end}&group_adults=${o.adults}&no_rooms=${o.rooms}` },
  airbnb: { name: "Airbnb", for: "stay", url: (o: Out) => `https://www.airbnb.co.uk/s/${encodeURIComponent(o.city)}--United-Kingdom/homes?checkin=${o.from}&checkout=${o.end}&adults=${o.adults}` },
  travelodge: { name: "Travelodge", for: "stay", url: () => "https://www.travelodge.co.uk/" },
} as const;
export type PartnerKey = keyof typeof PARTNERS;
/** Commission links the owner has added under Affiliates with the short name planner-<partner>. */
export async function paidLinks() { return new Map((await q<{ code: string; id: number; url: string }>("select l.code, l.id, l.url from affiliate_link l join programme p on p.id = l.programme_id where l.active and p.status = 'active' and l.code like 'planner-%'")).map((l) => [l.code.slice(8), l])); }
export const fill = (url: string, o: Out, click: number) => url.replace(/\{(city|to|from|checkin|checkout|adults|rooms|click)\}/g, (_, k: string) => encodeURIComponent(String(({ city: o.city, to: o.to, from: o.city, checkin: o.from, checkout: o.end, adults: o.adults, rooms: o.rooms, click } as Record<string, string | number>)[k])));
