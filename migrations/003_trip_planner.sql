-- Live hotel prices are never stored here: they are kept in memory for five minutes at most.
create table planner_place (city text primary key, place_id text not null, checked_at timestamptz, result jsonb not null default '{}');
create table trip (slug text primary key, edit_hash text not null, region text not null default 'uk', plan jsonb not null, created_at timestamptz not null default now(), updated_at timestamptz not null default now(), expires_at timestamptz not null default now() + interval '12 months');
create index on trip (expires_at);
create table planner_click (id bigint generated always as identity primary key, partner text not null, part text not null, city text not null default '', shown_pence int, link_id bigint references affiliate_link on delete set null, at timestamptz not null default now());
create index on planner_click (at);
insert into programme (name, category, website, commission, notes) values
('Nuitée Connect','Live hotel prices and booking','https://www.nuitee.com/','You set the rate','First to do. Create an account, then add the key in Coolify as NUITEE_KEY and the booking site address as STAY_ORIGIN.'),
('Trainline','Trains','https://www.thetrainline.com/','Set at sign-up','Apply through Partnerize. Once joined, add a link with the short name planner-trainline.'),
('Distribusion','Live coach fares','https://www.distribusion.com/','Agreed in contract','Apply early: it needs a contract. Ask whether National Express and FlixBus UK are included and whether you can link out.'),
('FlixBus','Coaches','https://www.flixbus.co.uk/','To confirm','Apply as an online partner. Once joined, add a link with the short name planner-flixbus.'),
('National Express','Coaches','https://www.nationalexpress.com/','To confirm','Once joined, add a link with the short name planner-national-express.'),
('Booking.com','Hotels','https://www.booking.com/','Agreed in contract','Once joined, add a link with the short name planner-booking.'),
('National Rail data','Live train fares','https://www.nationalrail.co.uk/','None: data only','Apply early: it needs a licence. Ask for the Online Journey Planner with fares, its cost and its caching rules.')
on conflict (name) do nothing;
