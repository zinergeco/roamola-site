// A stand-in for the hotel supplier, so tests never use the real one. Prices rise £10 for a second look at one hotel.
import http from "node:http";
const nights = (b) => (Date.parse(b.checkout) - Date.parse(b.checkin)) / 864e5;
http.createServer((req, res) => {
  const json = (o) => { res.setHeader("content-type", "application/json"); res.end(JSON.stringify(o)); };
  if (req.url === "/up") return json({ ok: true });
  if (req.url.startsWith("/data/places")) return json({ data: [{ placeId: "place-1" }] });
  if (req.url.startsWith("/hotels/rates")) { let t = ""; req.on("data", (d) => (t += d)); req.on("end", () => { const b = JSON.parse(t), day = new Date(b.checkin).getUTCDay(), room = (n) => ({ retailRate: { total: [{ amount: n * nights(b), currency: "GBP" }], taxesAndFees: [] }, cancellationPolicies: { refundableTag: n % 2 ? "NRFN" : "RFN" } }); const all = [["h1", "Station Rooms", 60 + day * 4], ["h2", "River House", 91]].filter(([id]) => !b.hotelIds || b.hotelIds.includes(id)); json({ data: all.map(([id, , n]) => ({ hotelId: id, roomTypes: [{ rates: b.occupancies.map(() => room(n + (b.hotelIds ? 10 : 0))) }] })), hotels: all.map(([id, name]) => ({ id, name })) }); }); return; }
  res.setHeader("content-type", "text/html"); res.end("<h1>Booking site</h1>");
}).listen(3199);
