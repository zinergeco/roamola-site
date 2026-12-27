export const TOOLS = [
  { slug: "visitor-levy", title: "Visitor levy checker", text: "What you'll pay or charge, by council and date.", icon: "coin", group: "Travellers", help: "" },
  { slug: "trip-cost", title: "True trip cost", text: "Travel, room, levy, food and days out in one total.", icon: "spark", group: "Travellers", help: "" },
  { slug: "split-the-cost", title: "Group cost splitter", text: "Who owes what, to the penny.", icon: "users", group: "Travellers", help: "" },
  { slug: "host-rules", title: "Rules for hosts", text: "Your legal checklist, with official links.", icon: "shield", group: "Places to stay", help: "host" },
  { slug: "direct-bookings", title: "Direct booking savings", text: "What booking sites cost you and what you could keep.", icon: "chart", group: "Places to stay", help: "host" },
  { slug: "nightly-price", title: "Lowest nightly price", text: "The price that covers your costs, and the one that pays you.", icon: "bed", group: "Places to stay", help: "host" },
  { slug: "room-revenue", title: "Room revenue", text: "Occupancy, average rate and income per room.", icon: "home", group: "Places to stay", help: "host" },
  { slug: "planner-quote", title: "Planner quote", text: "Client total, commission and what you earn per hour.", icon: "map", group: "Planners and organisers", help: "planner" },
  { slug: "group-trip-price", title: "Group trip price", text: "How many people you need before a trip makes money.", icon: "flag", group: "Planners and organisers", help: "planner" },
  { slug: "menu-price", title: "Menu price", text: "Price a dish from its ingredients, with VAT.", icon: "fork", group: "Food and buying", help: "food" },
  { slug: "buy-a-guest-house", title: "Guest house buyer calculator", text: "Income, costs, loan interest and return on your cash.", icon: "key", group: "Food and buying", help: "" },
] as const;
export type ToolSlug = (typeof TOOLS)[number]["slug"];
export const toolMap = () => new Map(TOOLS.map((t) => [t.slug as string, { title: t.title, text: t.text }]));
