export type City = { lat: number; lon: number; x: number; y: number; levy?: string; dir?: "l"; see: [string, string][] };
const c = (lat: number, lon: number, x: number, y: number, see: [string, string][], o: { levy?: string; dir?: "l" } = {}): City => ({ lat, lon, x, y, see, ...o });
/** x and y are the place's spot on the night chart, in percent. */
export const CITIES: Record<string, City> = {
  Bath: c(51.38, -2.36, 58.4, 81.5, [["Roman Baths", "The ancient spa in the city centre"], ["Royal Crescent", "Sweeping Georgian terrace and lawn"], ["Pulteney Bridge", "Shop-lined bridge over the Avon"]]),
  Birmingham: c(52.48, -1.9, 62.2, 71.5, [["Gas Street Basin", "Canal boats and towpath walks"], ["Jewellery Quarter", "Workshops, museums and cafés"], ["Library of Birmingham", "City views from its terraces"]], { dir: "l" }),
  Brighton: c(50.83, -0.14, 76.4, 86.4, [["Royal Pavilion", "George IV's seaside palace"], ["The Lanes", "Narrow streets of small shops"], ["Brighton Palace Pier", "Rides and arcades over the sea"]]),
  Bristol: c(51.45, -2.59, 56.5, 80.9, [["Clifton Suspension Bridge", "Walk high above the Avon Gorge"], ["SS Great Britain", "Brunel's ship in its dry dock"], ["Harbourside", "Waterfront museums and food"]], { dir: "l" }),
  Cambridge: c(52.2, 0.12, 78.5, 74.1, [["King's College Chapel", "Famous for its fan-vaulted ceiling"], ["Fitzwilliam Museum", "Art and antiquities"], ["Punting on the Cam", "See the college Backs by river"]], { dir: "l" }),
  Cardiff: c(51.48, -3.18, 51.8, 80.6, [["Cardiff Castle", "Roman walls and Victorian rooms"], ["Cardiff Bay", "Waterfront walk and the Senedd"], ["National Museum Cardiff", "Art and natural history"]], { levy: "cardiff", dir: "l" }),
  Coventry: c(52.41, -1.51, 65.3, 72.1, [["Coventry Cathedral", "New cathedral beside the ruins"], ["Coventry Transport Museum", "British cars, bikes and buses"], ["Herbert Art Gallery", "Art and local history"]]),
  Edinburgh: c(55.95, -3.19, 51.7, 38.1, [["Edinburgh Castle", "On its rock above the city"], ["Arthur's Seat", "Hill walk with wide views"], ["National Museum of Scotland", "History, science and design"]], { levy: "edinburgh" }),
  Glasgow: c(55.86, -4.25, 43.2, 39, [["Kelvingrove", "Grand museum in the West End"], ["Riverside Museum", "Transport on the Clyde"], ["Glasgow Necropolis", "Victorian cemetery on a hill"]], { levy: "glasgow", dir: "l" }),
  Inverness: c(57.48, -4.22, 43.4, 22.5, [["Ness Islands", "Riverside walk over footbridges"], ["Culloden Battlefield", "Site of the 1746 battle"], ["Loch Ness", "Half-day trip from the city"]]),
  Leeds: c(53.8, -1.55, 65, 59.1, [["Royal Armouries", "National arms and armour museum"], ["Kirkgate Market", "Historic covered market"], ["Kirkstall Abbey", "Ruined Cistercian monastery"]], { dir: "l" }),
  Liverpool: c(53.41, -2.98, 53.4, 62.9, [["Royal Albert Dock", "Warehouses, museums and food"], ["Walker Art Gallery", "Paintings and sculpture"], ["Mersey Ferry", "See the skyline from the river"]], { dir: "l" }),
  London: c(51.51, -0.13, 76.4, 80.4, [["British Museum", "World history in Bloomsbury"], ["Borough Market", "Food stalls by London Bridge"], ["South Bank", "River walk to Tate Modern"]]),
  Manchester: c(53.48, -2.24, 59.4, 62.2, [["John Rylands Library", "Neo-Gothic reading room"], ["Northern Quarter", "Record shops, cafés and bars"], ["Castlefield", "Canals, viaducts and Roman fort"]]),
  Newcastle: c(54.97, -1.61, 64.6, 47.9, [["Quayside", "Tyne bridges and riverside walk"], ["Baltic", "Contemporary art in Gateshead"], ["Great North Museum", "Hadrian's Wall and more"]]),
  Oxford: c(51.75, -1.26, 67.3, 78.2, [["Ashmolean Museum", "Art and archaeology"], ["Bodleian Library", "Historic university library"], ["Christ Church Meadow", "Riverside walk by the college"]], { dir: "l" }),
  York: c(53.96, -1.08, 68.8, 57.6, [["York Minster", "Gothic cathedral and tower"], ["City walls", "Walk the medieval circuit"], ["National Railway Museum", "Locomotives near the station"]]),
};
export const NAMES = Object.keys(CITIES);
export const miles = (a: string, b: string) => { const p = CITIES[a]!, q = CITIES[b]!, r = Math.PI / 180, x = (q.lon - p.lon) * r * Math.cos(((p.lat + q.lat) / 2) * r), y = (q.lat - p.lat) * r; return Math.round((Math.hypot(x, y) * 6371) / 1.609); };
export const READY: Record<string, [string, ...[string, number][]]> = { "Northern cities": ["Manchester", ["York", 2], ["Newcastle", 1], ["Edinburgh", 2]], "West Country weekend": ["London", ["Bath", 1], ["Bristol", 2]], "Scotland by rail": ["Edinburgh", ["Glasgow", 2], ["Inverness", 2]] };
