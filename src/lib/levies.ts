import { cache } from "react";
import { q } from "./db";
import type { Levy } from "./calc";
export const getLevies = cache((region = "uk") => q<Levy>("select id, key, name, nation, type, rate, lower_rate, cap_nights, exempt_from_nights, stays_from, booked_from, note, source_name, source_url, checked_on from levy where region = $1 and live order by stays_from, name", [region]));
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" });
export const rateText = (l: Levy) => (l.type === "flat" ? `£${l.rate.toFixed(2)} a person a night` : `${l.rate}% of the room price`);
