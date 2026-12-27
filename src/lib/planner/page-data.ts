import { q } from "../db";
import { getLevies, today } from "../levies";
import { hotelMode } from "./hotels";
import { mayPrice } from "./api";
import { paidLinks } from "./partners";
export async function plannerProps(region: string) {
  const [levies, own, paid, may] = await Promise.all([getLevies(region), q<{ slug: string; title: string; place: string; price: string }>("select l.slug, l.title, l.place, l.price from listing l join area a on a.key = l.kind where l.kind = 'stay' and l.status = 'approved' and a.state = 'open' and l.region = $1 order by l.approved_at desc limit 200", [region]), paidLinks(), mayPrice()]);
  return { base: `/${region}`, today: today(), levies, own, paid: [...paid.keys()], hotels: may ? hotelMode() : ("off" as const) };
}
