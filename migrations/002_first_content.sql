insert into area (key, name, state, sort) values ('stay','Stays','open',1),('service','Services','open',2),('planner','Holiday planners','interest',3),('trip','Group trips','interest',4),('business','Businesses for sale','interest',5),('venue','Venues and restaurants','interest',6),('job','Hospitality jobs','interest',7);

insert into levy (key, name, nation, type, rate, lower_rate, cap_nights, exempt_from_nights, stays_from, booked_from, note, source_name, source_url, checked_on) values
('edinburgh','Edinburgh','Scotland','percent',5,null,5,null,'2026-07-24','2025-10-01','Charged on the first five nights in a row.','VisitScotland','https://visitscotland.org/tourism-events-industry/visitor-levy','2026-12-27'),
('glasgow','Glasgow','Scotland','percent',5,null,null,null,'2027-01-25',null,'Applies to advance bookings made from April 2026.','VisitScotland','https://visitscotland.org/tourism-events-industry/visitor-levy','2026-12-27'),
('aberdeen','Aberdeen','Scotland','percent',7,null,null,null,'2027-04-01','2026-10-01','Charged for the full stay.','VisitScotland','https://visitscotland.org/tourism-events-industry/visitor-levy','2026-12-27'),
('cardiff','Cardiff','Wales','flat',1.30,0.75,null,32,'2027-04-01',null,'Per person per night, babies included. The lower rate is for adults in tents on a pitch or in shared rooms such as hostels; under-18s there are exempt. VAT-registered providers add VAT.','Cardiff Council and GOV.WALES','https://cardiff.gov.uk/visitorlevy','2026-12-27'),
('stirling','Stirling','Scotland','percent',3,null,7,null,'2027-06-14','2027-01-01','Nights after the seventh can be refunded, so you may pay for them first.','VisitScotland','https://visitscotland.org/tourism-events-industry/visitor-levy','2026-12-27'),
('west-dunbartonshire','West Dunbartonshire','Scotland','percent',5,null,null,null,'2027-07-01','2026-10-01','Charged for the full stay.','VisitScotland','https://visitscotland.org/tourism-events-industry/visitor-levy','2026-12-27');

insert into programme (name, category, website, commission, cookie_days, notes) values
('Viator','Things to do','https://partnerresources.viator.com/','8% published',30,'Published rate. Confirm it in your partner account after joining.'),
('GetYourGuide','Things to do','https://partner.getyourguide.com/','To confirm',null,'Apply next, then add the rate shown in your account.');

insert into magnet (slug, title, summary, audience, published, body) values
('2027-host-deadlines','2027 deadline planner for UK hosts','Every confirmed UK date for registration and visitor levies, with what to do and when.','Places to stay',true,$m$Print this or keep the link. Dates were checked on 27 December 2026.

## January to March

- [ ] **1 January.** Stirling: bookings made from today, for stays from 14 June, carry the 3% levy. Update your booking terms.
- [ ] **25 January.** Glasgow's 5% levy starts for stays from today.
- [ ] **By March.** England's short-term let register is promised. Who must join and the fee aren't confirmed, so check before you pay anyone to register you.
- [ ] **31 March.** Last day to register visitor accommodation in Wales. It's free and applies in every council area.

## April to July

- [ ] **1 April.** Aberdeen's 7% levy starts.
- [ ] **1 April.** Cardiff's levy starts: £1.30 a person a night, or 75p in tents and shared rooms.
- [ ] **14 June.** Stirling's 3% levy starts, on up to seven nights.
- [ ] **1 July.** West Dunbartonshire's 5% levy starts.

## Do these for every levy

1. Add the levy to the price guests see before they book.
2. Check whether your booking site can show it. If not, say so in your listing.
3. Keep the arrival date, booking date, nights, room price and levy for each stay.
4. Put the money aside. It isn't yours.
5. Read your council's guidance on returns before the first one is due.

## Every year

- [ ] Gas safety check by a Gas Safe engineer
- [ ] Fire risk assessment reviewed
- [ ] Insurance covers paying guests
- [ ] Licence, registration or certificate number shown on every advert

## Official pages

- [VisitScotland: visitor levy](https://visitscotland.org/tourism-events-industry/visitor-levy)
- [Cardiff Council: visitor levy](https://cardiff.gov.uk/visitorlevy)
- [GOV.WALES: registering accommodation](https://www.gov.wales/registering-visitor-accommodation-overview)

This is information, not legal advice.$m$),
('direct-booking-kit','Direct booking starter kit','A one-week plan, four messages you can copy and a page checklist.','Places to stay',true,$m$## Your week

1. **Monday.** Work out what booking sites cost you with the [direct booking calculator](/uk/tools/direct-bookings).
2. **Tuesday.** Fix your own page using the checklist below.
3. **Wednesday.** Put a small card in each room with your web address and one real reason to book direct.
4. **Thursday.** Write to past guests who agreed to hear from you.
5. **Friday.** Search for your own name on a phone. Can a guest reach your page in one tap?

Check your booking site's contract before you contact guests it sent you. Some limit how you use their details.

## Message 1: before arrival

> Hi [name], we're looking forward to seeing you on [date]. Check-in is from [time]. The easiest way here is [directions]. Is there anything you'd like ready for you?

## Message 2: after they leave

> Thank you for staying, [name]. If you'd like to come back, book on our own site at [address] and you'll get [your real benefit].

## Message 3: quiet dates, to guests who said yes to offers

> Hi [name], [dates] are free at [place]. As a past guest you can have them for [price], including any visitor levy. Reply here to book. Reply STOP and we won't write again.

## Message 4: a phone or email enquiry

> Hi [name], yes, [dates] are free. The total is [price], including [levy]. I can hold them until [time]. Shall I?

## Page checklist

- [ ] Your best photo is first
- [ ] The full price, with every compulsory charge
- [ ] Real availability, or a promise to answer within a set time
- [ ] Stairs, parking, pets and check-in times are clear
- [ ] A phone number or message box works on a phone
- [ ] Your cancellation terms are in plain words
- [ ] Your licence or registration number is shown$m$),
('guest-house-buyer-questions','30 questions before you buy a guest house','What to ask the seller, the council, your lender and yourself.','Buyers',true,$m$Take this to every viewing. Ask for proof, not just an answer.

## The money

1. Can I see three years of full accounts?
2. How many room nights were sold each month?
3. What share came through booking sites, and what commission was paid?
4. How much income is from rooms, food and anything else?
5. Which costs has the owner paid personally?
6. How many unpaid hours do the owners and family work?
7. Which bookings and deposits transfer to me?
8. What were energy costs in each of the last three years?

## The building

9. When were the roof, boiler, wiring and drains last checked?
10. Can I see the fire risk assessment and what's been done about it?
11. Can I see the latest gas and electrical records?
12. Is the building listed or in a conservation area?
13. Are there step-free rooms, or could there be?
14. What does the owner live in, and does it come with the sale?

## The rules

15. What licence, registration or certificate does it hold, and what happens to it when it's sold?
16. Does planning permission match how it's used?
17. Is there a visitor levy, or is the council considering one?
18. Is there an alcohol licence, and how does it transfer?
19. Have there been complaints or enforcement notices?
20. Which staff transfer to me, and on what terms?

## The place

21. Which months lose money?
22. What has opened or closed nearby in two years?
23. Which larger hotels are planned?
24. Why do guests come, and could that change?

## Your side

25. What if I fill 15% fewer rooms than the seller?
26. What if the loan rate rises by two points?
27. How much cash will I have left after buying?
28. Who runs breakfast when I'm ill?
29. Why is the owner really selling?
30. What would make me walk away?

Test the numbers with the [buyer calculator](/uk/tools/buy-a-guest-house). Use a solicitor and an accountant before you make an offer.$m$);

insert into article (slug, title, summary, category, image, image_alt, status, published_at, sources, body) values
('uk-visitor-levies','UK visitor levies: every area, rate and start date','Six council areas have confirmed a charge on overnight stays. Here is what each one costs and which bookings count.','Rules','/art/castle.webp','Illustration of a castle above a city at dusk','published','2026-12-27',
$s$VisitScotland, visitor levy schemes | https://visitscotland.org/tourism-events-industry/visitor-levy
Cardiff Council, visitor levy | https://cardiff.gov.uk/visitorlevy
GOV.WALES, how much to charge | https://www.gov.wales/visitor-levy-accommodation-providers-steps/how-much$s$,
$b$Edinburgh already charges a visitor levy. Glasgow follows on 25 January 2027, then Aberdeen, Cardiff, Stirling and West Dunbartonshire by July.

{{tool:visitor-levy}}

## Rates and dates

| Area | Charge | Stays from | Limit |
| --- | --- | --- | --- |
| Edinburgh | 5% of the room price | 24 July 2026 | First 5 nights in a row |
| Glasgow | 5% of the room price | 25 January 2027 | Full stay |
| Aberdeen | 7% of the room price | 1 April 2027 | Full stay |
| Cardiff | £1.30 a person a night | 1 April 2027 | Exempt at 32 nights or more |
| Stirling | 3% of the room price | 14 June 2027 | First 7 nights |
| West Dunbartonshire | 5% of the room price | 1 July 2027 | Full stay |

## When you book can matter

Some areas only charge if you booked after a set date. For Aberdeen and West Dunbartonshire, that is bookings made from 1 October 2026. For Stirling, it is bookings made from 1 January 2027. Glasgow's applies to advance bookings from April 2026.

## Cardiff works differently

Cardiff charges each person, not a share of the price. Most stays cost £1.30 a person a night, and that includes babies. Adults in a tent on a pitch or in a shared room pay 75p, and under-18s there pay nothing.

## Who else is thinking about it?

Highland Council's consultation closed on 10 December 2026. Fife, Moray, Orkney, Shetland and several other Scottish councils are at an early stage. None of those has a confirmed rate.

## If you run a place to stay

Show the levy in the price guests see before they book, and keep a record for each stay. A free Roamola account works it out on every booking.

{{free:2027-host-deadlines}}

This is information, not legal advice.$b$),
('direct-bookings-without-leaving-booking-sites','How to win direct bookings without leaving the booking sites','Booking sites bring guests and take a cut. Keep the first and shrink the second.','For hosts','/art/harbour.webp','Illustration of coloured houses by a harbour','published','2026-12-27',
$s$Hospitality Net, reporting Cloudbeds, 2026 | https://www.hospitalitynet.org/news/4131619/
Hospitality Net, reducing booking site commission | https://www.hospitalitynet.org/news/4132193/the-independent-hoteliers-playbook-for-reducing-ota-commission$s$,
$b$Aim to win the second booking, not the first. Let a booking site introduce you, then give that guest a real reason to come straight to you next time.

Cloudbeds reports that booking sites took 63.4% of independent hotels' bookings in 2025. Commission is typically 15% to 30%.

{{tool:direct-bookings}}

## Work out what one booking costs you

A £300 stay at 15% costs £45. If you sell twenty of those a month, that's £900. Moving a quarter of them to your own page would keep £225 a month.

## Give a reason that isn't only price

- A later check-out, if your cleaning allows it
- First choice of room
- A straight answer from the person who runs the place
- A clear total, with any visitor levy included

## Make your own page easier than the booking site

Most guests who search for your name are on a phone. They need a photo, the full price, a way to ask about dates, and an answer the same day. If your page can't do that, fix it before you spend money on adverts.

## Ask at the right moment

The best time is as they leave happy. A small card in the room works. So does a thank-you message, as long as your booking site's contract allows it.

## Measure one number

Count direct bookings each month. If it isn't rising after three months, change the reason you give, not the volume you send.

{{free:direct-booking-kit}}$b$),
('registering-a-place-to-stay','Registering a place to stay: what each UK nation asks for','Scotland licenses, Wales registers, Northern Ireland certifies and England is still deciding.','Rules','/art/loch.webp','Illustration of a loch and mountains','published','2026-12-27',
$s$Scottish Government, guidance for hosts and operators | https://www.gov.scot/publications/short-term-lets-scotland-licensing-scheme-part-1-guidance-hosts-operators/
GOV.WALES, registering visitor accommodation | https://www.gov.wales/registering-visitor-accommodation-overview
nibusinessinfo.co.uk, tourist accommodation certification | https://nibusinessinfo.co.uk/content/get-your-tourist-accommodation-certified
Propertymark, England's register | https://www.propertymark.co.uk/resource/national-short-term-lets-register-promised-by-march-2027.html$s$,
$b$The most urgent date is in Wales: register by 31 March 2027, even if your council has no visitor levy.

{{tool:host-rules}}

## Scotland: a licence

You need a separate licence from your council for each short-term let. It comes with safety conditions covering fire, gas and electrics. Some areas also need planning permission before a whole home becomes a short-term let.

## Wales: a register

If you take bookings of 31 nights or less and you're responsible for the place, you must register. It's free. You'll get a registration number, and you must update your details within 30 days of a change.

## Northern Ireland: a certificate

It's illegal to offer tourist accommodation without a Tourism NI certificate. Inspectors visit before you open, then every four years.

## England: not decided yet

Ministers have said a register will be working by March 2027. Who must join, what it costs and which details you'll give are still to be confirmed. Be careful of anyone who offers to register you for a fee now.

London has its own limit: you need planning permission to let a home for short stays for more than 90 nights in a calendar year.

{{free:2027-host-deadlines}}

This is information, not legal advice.$b$),
('buying-a-guest-house','Buying a guest house: test the numbers before you fall in love','Four figures tell you most of what you need to know, and the seller already has them.','Buying','/art/hotel.webp','Illustration of a country hotel with a drive','published','2026-12-27','',
$b$Ask for nights sold, average price, yearly costs and the owner's own hours. With those four you can tell whether you're buying a business or an expensive job.

{{tool:buy-a-guest-house}}

## An example

Take eight rooms at £95 a night, filled 58% of the time. That brings in about £160,900 a year. If running costs are 62%, about £61,100 is left. A £640,000 price with a 60% loan at 7% costs £26,880 a year in interest. You'd keep about £34,300.

That's before tax, loan repayments, repairs and your own wages. Two people working full time for £34,300 need to know that on day one.

## Change one number at a time

Fill 48% of the rooms instead of 58% and the same business leaves about £23,700. If a small drop would sink you, the price is too high or the loan is too big.

## Ask about the owner's hours

Many small places look profitable because the owners don't pay themselves. Price the work they do, then take it off.

{{free:guest-house-buyer-questions}}

These are examples, not advice. Use an accountant and a solicitor before you make an offer.$b$);
