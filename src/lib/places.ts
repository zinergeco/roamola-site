export type Place = { slug: string; name: string; nation: string; image: string; levy?: string; intro: string; levyNote?: string; nights?: number };
const NOTE = "We haven't found a confirmed visitor levy here.";
export const ONS = { period: "July 2024 to June 2025", url: "https://www.ons.gov.uk/peoplepopulationandcommunity/housing/bulletins/shorttermletsthroughonlinecollaborativeeconomyplatformsuk/july2024tojune2025" };
export const PLACES: Place[] = [
  { slug: "edinburgh", name: "Edinburgh", nation: "Scotland", image: "castle", levy: "edinburgh", nights: 3030570, intro: "The first UK city to charge a percentage visitor levy, and one of the busiest areas for short lets." },
  { slug: "glasgow", name: "Glasgow", nation: "Scotland", image: "city", levy: "glasgow", intro: "A 5% levy starts on 25 January 2027 and covers the whole stay." },
  { slug: "aberdeen", name: "Aberdeen", nation: "Scotland", image: "light", levy: "aberdeen", intro: "The highest confirmed rate in the UK, at 7%, from 1 April 2027." },
  { slug: "cardiff", name: "Cardiff", nation: "Wales", image: "harbour", levy: "cardiff", intro: "Wales's first confirmed levy charges each person, not a share of the price." },
  { slug: "highland", name: "Highland", nation: "Scotland", image: "loch", nights: 2698780, levyNote: "The council's levy consultation closed on 10 December 2026. No rate or start date is confirmed.", intro: "A huge area of small, independent places to stay, with a levy under discussion." },
  { slug: "cornwall", name: "Cornwall", nation: "England", image: "cove", nights: 3574320, levyNote: NOTE, intro: "Second only to Westminster for guest nights in short lets." },
  { slug: "westminster", name: "Westminster", nation: "England", image: "city", nights: 4107880, levyNote: NOTE, intro: "The UK's busiest council area for short lets, with London's 90-night limit on homes." },
];
