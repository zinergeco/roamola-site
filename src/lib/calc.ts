// Pure sums used by the tools and portals. No database, no network. Money is in pounds unless a name says pence.
export const pos = (v: unknown, max = 1e9) => { const n = Number(v); return Number.isFinite(n) ? Math.min(Math.max(n, 0), max) : 0; };
export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
export const gbp = (n: number, whole = false) => (n < 0 ? "-" : "") + "£" + Math.abs(n).toLocaleString("en-GB", whole ? { maximumFractionDigits: 0 } : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const pence = (p: number) => gbp(p / 100);
export const day = (d: string | Date) => { const s = typeof d === "string" ? new Date(d.slice(0, 10) + "T12:00:00Z") : d; return s.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }); };
export const addDays = (iso: string, n: number) => { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

export type Levy = { id: number; key: string; name: string; nation: string; type: "percent" | "flat"; rate: number; lower_rate: number | null; cap_nights: number | null; exempt_from_nights: number | null; stays_from: string; booked_from: string | null; note: string; source_name: string; source_url: string; checked_on: string };
export type LevyInput = { nights: number; roomTotal: number; people: number; arrival?: string; bookedOn?: string; lower?: boolean };

/** The levy on one stay. `roomTotal` is the room price for the whole stay, without meals or extras. */
export function levyFor(l: Levy, i: LevyInput): { amount: number; how: string } {
  const nights = Math.floor(pos(i.nights, 365)), people = Math.floor(pos(i.people, 500)), total = pos(i.roomTotal), n = (x: number, w: string) => `${x} ${w}${x === 1 ? "" : "s"}`;
  if (!nights) return { amount: 0, how: "Enter at least one night." };
  if (l.booked_from && i.bookedOn && i.bookedOn < l.booked_from) return { amount: 0, how: `Booked before ${day(l.booked_from)}, so no levy.` };
  if (l.exempt_from_nights && nights >= l.exempt_from_nights) return { amount: 0, how: `Bookings of ${l.exempt_from_nights} nights or more are exempt.` };
  // Only nights on or after the start date count.
  let counted = nights, first = 0;
  if (i.arrival && i.arrival < l.stays_from) { while (first < nights && addDays(i.arrival, first) < l.stays_from) first++; counted = nights - first; if (!counted) return { amount: 0, how: `The levy starts for stays from ${day(l.stays_from)}.` }; }
  const early = first ? ` ${n(first, "night")} before ${day(l.stays_from)} not charged.` : "";
  if (l.type === "flat") { const r = i.lower && l.lower_rate != null ? l.lower_rate : l.rate; return { amount: round2(r * people * counted), how: `${gbp(r)} × ${n(people, "").trim()} ${people === 1 ? "person" : "people"} × ${n(counted, "night")}.${early}` }; }
  const charged = l.cap_nights ? Math.min(counted, Math.max(l.cap_nights, 0)) : counted, base = (total / nights) * charged;
  return { amount: round2((base * l.rate) / 100), how: `${l.rate}% of ${gbp(base)} for ${n(charged, "night")}.${charged < counted ? ` Nights after ${l.cap_nights} not charged.` : ""}${early}` };
}

export const directBooking = (i: { bookings: number; value: number; commission: number; shift: number; cost: number }) => {
  const total = pos(i.bookings) * pos(i.value), fee = (total * pos(i.commission, 100)) / 100, saved = (fee * pos(i.shift, 100)) / 100;
  return { total: round2(total), fee: round2(fee), saved: round2(saved), after: round2(saved - pos(i.cost)), year: round2((saved - pos(i.cost)) * 12) };
};
export const priceFloor = (i: { fixed: number; perStay: number; nights: number; stay: number; commission: number; profit: number }) => {
  const nights = pos(i.nights, 31), stay = Math.max(1, pos(i.stay, 365)), keep = 1 - pos(i.commission, 99) / 100;
  if (!nights) return { floor: 0, target: 0, perNight: 0 };
  const perNight = pos(i.fixed) / nights + pos(i.perStay) / stay;
  return { perNight: round2(perNight), floor: round2(perNight / keep), target: round2((perNight + pos(i.profit) / nights) / keep) };
};
export const roomRevenue = (i: { rooms: number; sold: number; days: number; income: number }) => {
  const available = pos(i.rooms) * pos(i.days, 366), sold = Math.min(pos(i.sold), available);
  return { available, occupancy: available ? (sold / available) * 100 : 0, adr: sold ? round2(pos(i.income) / sold) : 0, revpar: available ? round2(pos(i.income) / available) : 0 };
};
export const splitCost = (i: { shared: number; perPerson: number; people: number; paid: number }) => {
  const people = Math.max(1, Math.floor(pos(i.people, 500))), total = pos(i.shared) + pos(i.perPerson) * people, each = Math.ceil((total / people) * 100 - 1e-6) / 100;
  return { total: round2(total), each, left: round2(Math.max(0, total - pos(i.paid))), leftEach: Math.ceil((Math.max(0, total - pos(i.paid)) / people) * 100 - 1e-6) / 100 };
};
export const tripCost = (i: { travel: number; room: number; levy: number; food: number; activities: number; people: number; days: number }) => {
  const people = Math.max(1, Math.floor(pos(i.people, 500))), total = pos(i.travel) * people + pos(i.room) + pos(i.levy) + pos(i.food) * people * pos(i.days, 365) + pos(i.activities) * people;
  return { total: round2(total), each: round2(total / people) };
};
export const plannerQuote = (i: { supplier: number; commission: number; fee: number; hours: number; costs: number }) => {
  const com = (pos(i.supplier) * pos(i.commission, 100)) / 100, earn = com + pos(i.fee) - pos(i.costs);
  return { client: round2(pos(i.supplier) + pos(i.fee)), commission: round2(com), earn: round2(earn), hourly: pos(i.hours) ? round2(earn / pos(i.hours)) : 0 };
};
export const groupTrip = (i: { fixed: number; perPerson: number; price: number; places: number }) => {
  const margin = pos(i.price) - pos(i.perPerson), min = margin > 0 ? Math.ceil(pos(i.fixed) / margin - 1e-9) : null, places = Math.floor(pos(i.places, 1000));
  return { min, full: round2(margin * places - pos(i.fixed)), possible: min !== null && min <= places };
};
export const menuPrice = (i: { ingredients: number; target: number; vat: number }) => {
  const t = pos(i.target, 100), net = t ? pos(i.ingredients) / (t / 100) : 0;
  return { net: round2(net), price: round2(net * (1 + pos(i.vat, 100) / 100)), profit: round2(net - pos(i.ingredients)) };
};
export const buyer = (i: { price: number; rooms: number; rate: number; filled: number; costs: number; loan: number; interest: number }) => {
  const income = pos(i.rooms) * 365 * (pos(i.filled, 100) / 100) * pos(i.rate), costs = (income * pos(i.costs, 200)) / 100, interest = (pos(i.price) * pos(i.loan, 100) * pos(i.interest, 100)) / 10000, cash = pos(i.price) * (1 - pos(i.loan, 100) / 100), left = income - costs - interest;
  return { income: Math.round(income), costs: Math.round(costs), interest: Math.round(interest), left: Math.round(left), cash: Math.round(cash), back: cash > 0 ? (left / cash) * 100 : null };
};
/** "1 booking", "2 bookings". */
export const many = (n: number, one: string, more = `${one}s`) => `${n} ${Number(n) === 1 ? one : more}`;
