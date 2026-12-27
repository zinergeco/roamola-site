import { describe, expect, it } from "vitest";
import * as C from "@/lib/calc";
const base: C.Levy = { id: 1, key: "e", name: "E", nation: "Scotland", type: "percent", rate: 5, lower_rate: null, cap_nights: 5, exempt_from_nights: null, stays_from: "2026-07-24", booked_from: "2025-10-01", note: "", source_name: "", source_url: "", checked_on: "2026-12-27" };
const cardiff: C.Levy = { ...base, type: "flat", rate: 1.3, lower_rate: 0.75, cap_nights: null, exempt_from_nights: 32, stays_from: "2027-04-01", booked_from: null };
const amt = (l: C.Levy, i: Partial<C.LevyInput>) => C.levyFor(l, { nights: 3, roomTotal: 360, people: 2, ...i }).amount;
describe("visitor levy", () => {
  it("charges a share of the room price", () => expect(amt(base, {})).toBe(18));
  it("stops at the cap", () => expect(amt(base, { nights: 7, roomTotal: 700 })).toBe(25));
  it("skips stays booked before the rule", () => { expect(amt(base, { bookedOn: "2025-09-30" })).toBe(0); expect(amt(base, { bookedOn: "2025-10-01" })).toBe(18); });
  it("counts only nights after the start date", () => { expect(amt(base, { arrival: "2026-07-22", nights: 4, roomTotal: 400 })).toBe(10); expect(amt(base, { arrival: "2026-07-01" })).toBe(0); });
  it("charges each person in Cardiff, with the lower rate and long-stay exemption", () => { expect(amt(cardiff, {})).toBe(7.8); expect(amt(cardiff, { lower: true })).toBe(4.5); expect(amt(cardiff, { nights: 31 })).toBe(80.6); expect(amt(cardiff, { nights: 32 })).toBe(0); });
  it("handles silly input", () => { expect(amt(base, { nights: 0 })).toBe(0); expect(amt(base, { nights: NaN })).toBe(0); expect(amt(base, { roomTotal: -5 })).toBe(0); });
});
describe("calculators", () => {
  it("direct bookings", () => expect(C.directBooking({ bookings: 20, value: 300, commission: 15, shift: 25, cost: 0 })).toMatchObject({ fee: 900, saved: 225, year: 2700 }));
  it("nightly price covers cost after commission", () => { const r = C.priceFloor({ fixed: 900, perStay: 60, nights: 18, stay: 3, commission: 15, profit: 0 }); expect(r.perNight).toBe(70); expect(r.floor * 0.85).toBeCloseTo(70, 1); });
  it("room revenue", () => expect(C.roomRevenue({ rooms: 8, days: 30, sold: 120, income: 12000 })).toMatchObject({ occupancy: 50, adr: 100, revpar: 50 }));
  it("split never leaves the group short", () => { const r = C.splitCost({ shared: 100, perPerson: 0, people: 3, paid: 0 }); expect(r.each).toBe(33.34); expect(r.each * 3).toBeGreaterThanOrEqual(100); expect(C.splitCost({ shared: 90, perPerson: 0, people: 3, paid: 0 }).each).toBe(30); });
  it("trip cost", () => expect(C.tripCost({ travel: 42, room: 330, levy: 16.5, food: 20, activities: 21, people: 2, days: 3 }).total).toBe(592.5));
  it("planner quote", () => expect(C.plannerQuote({ supplier: 1680, commission: 10, fee: 150, hours: 10, costs: 18 })).toMatchObject({ client: 1830, commission: 168, earn: 300, hourly: 30 }));
  it("group trip break-even", () => { expect(C.groupTrip({ fixed: 1400, perPerson: 190, price: 420, places: 12 }).min).toBe(7); expect(C.groupTrip({ fixed: 1, perPerson: 5, price: 5, places: 1 }).min).toBeNull(); });
  it("menu price adds VAT", () => expect(C.menuPrice({ ingredients: 3, target: 30, vat: 20 })).toMatchObject({ net: 10, price: 12, profit: 7 }));
  it("buyer", () => { const r = C.buyer({ price: 640000, rooms: 8, rate: 95, filled: 58, costs: 62, loan: 60, interest: 7 }); expect(r.left).toBe(34259); expect(r.back).toBeCloseTo(13.38, 1); });
});
