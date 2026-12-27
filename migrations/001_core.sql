-- Everything lives in the "app" schema. The September test tables in "public" are left alone.
create table person (
  id bigint generated always as identity primary key,
  email text not null unique check (email = lower(email)),
  name text not null, password_hash text not null,
  role text not null default 'member' check (role in ('member','editor','admin')),
  business text not null default '', blocked boolean not null default false,
  created_at timestamptz not null default now()
);
create table session (token_hash text primary key, person_id bigint not null references person on delete cascade, expires_at timestamptz not null);
create table reset_link (token_hash text primary key, person_id bigint not null references person on delete cascade, expires_at timestamptz not null);
create table audit (id bigint generated always as identity primary key, person_id bigint references person on delete set null, action text not null, target text not null default '', at timestamptz not null default now());

create table area (key text primary key, name text not null, state text not null default 'interest' check (state in ('open','interest','hidden')), sort int not null default 0);

create table listing (
  id bigint generated always as identity primary key,
  owner_id bigint not null references person on delete cascade,
  region text not null default 'uk', kind text not null references area,
  slug text not null unique, title text not null, place text not null,
  summary text not null, body text not null default '', price text not null default '',
  website text not null default '', details jsonb not null default '{}',
  image_id bigint, status text not null default 'draft' check (status in ('draft','pending','approved','rejected')),
  review_note text not null default '', approved_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on listing (region, kind, status);
create table enquiry (
  id bigint generated always as identity primary key,
  listing_id bigint not null references listing on delete cascade,
  name text not null, email text not null, phone text not null default '', dates text not null default '', people int,
  message text not null, status text not null default 'new' check (status in ('new','replied','booked','closed')),
  consent text not null, created_at timestamptz not null default now()
);

-- Leads: agency requests, free guide downloads and people waiting for an area to open.
create table lead (
  id bigint generated always as identity primary key,
  region text not null default 'uk', source text not null, kind text not null check (kind in ('agency','magnet','interest','contact')),
  name text not null default '', email text not null, phone text not null default '', business text not null default '',
  website text not null default '', message text not null default '', wants text[] not null default '{}',
  marketing boolean not null default false, consent text not null,
  status text not null default 'new' check (status in ('new','contacted','won','lost')), notes text not null default '',
  value_pence int, created_at timestamptz not null default now()
);
create index on lead (kind, status, created_at desc);
create table magnet (
  id bigint generated always as identity primary key, region text not null default 'uk', slug text not null unique,
  title text not null, summary text not null, body text not null, audience text not null default '',
  published boolean not null default false, updated_at timestamptz not null default now()
);

create table programme (
  id bigint generated always as identity primary key, name text not null unique, category text not null default '',
  website text not null default '', commission text not null default '', cookie_days int, notes text not null default '',
  status text not null default 'to_apply' check (status in ('to_apply','applied','active','paused')), created_at timestamptz not null default now()
);
create table affiliate_link (
  id bigint generated always as identity primary key, programme_id bigint not null references programme,
  code text not null unique check (code ~ '^[a-z0-9-]{2,60}$'), name text not null, url text not null check (url ~ '^https://'),
  blurb text not null default '', button text not null default 'See details', active boolean not null default true,
  created_at timestamptz not null default now()
);
create table affiliate_click (id bigint generated always as identity primary key, link_id bigint not null references affiliate_link on delete cascade, page text not null default '', at timestamptz not null default now());
create index on affiliate_click (link_id, at);
create table commission (id bigint generated always as identity primary key, programme_id bigint not null references programme, month date not null, bookings int not null default 0, amount_pence int not null, note text not null default '', unique (programme_id, month));

create table media (id bigint generated always as identity primary key, name text not null, alt text not null default '', type text not null check (type in ('image/webp','image/jpeg','image/png')), bytes bytea not null, person_id bigint references person on delete set null, public boolean not null default false, created_at timestamptz not null default now());
alter table listing add foreign key (image_id) references media on delete set null;
create table article (
  id bigint generated always as identity primary key, region text not null default 'uk', slug text not null unique,
  title text not null, summary text not null, body text not null, category text not null default 'Guides', image text not null default '/art/loch.webp', image_alt text not null default '',
  sources text not null default '', status text not null default 'draft' check (status in ('draft','published')),
  published_at timestamptz, updated_at timestamptz not null default now(), author_id bigint references person on delete set null
);

create table levy (
  id bigint generated always as identity primary key, region text not null default 'uk', key text not null unique, name text not null, nation text not null,
  type text not null check (type in ('percent','flat')), rate numeric(6,2) not null, lower_rate numeric(6,2), cap_nights int, exempt_from_nights int,
  stays_from date not null, booked_from date, note text not null default '', source_name text not null, source_url text not null, checked_on date not null, live boolean not null default true
);
create table levy_history (id bigint generated always as identity primary key, levy_id bigint not null, row jsonb not null, at timestamptz not null default now());
create function keep_levy_history() returns trigger language plpgsql as $$ begin insert into app.levy_history (levy_id, row) values (new.id, to_jsonb(new)); return new; end $$;
create trigger levy_history after insert or update on levy for each row execute function keep_levy_history();
create function no_change() returns trigger language plpgsql as $$ begin raise exception 'This history can only be added to'; end $$;
create trigger levy_history_fixed before update or delete on levy_history for each row execute function no_change();

create table booking (
  id bigint generated always as identity primary key, person_id bigint not null references person on delete cascade,
  stay text not null, guest text not null, arrival date not null, nights int not null check (nights between 1 and 365), people int not null default 1 check (people between 1 and 500),
  room_pence int not null check (room_pence >= 0), booked_on date, lower boolean not null default false,
  levy_id bigint references levy, levy_pence int not null default 0, how text not null default '', source text not null default 'Direct', cancelled boolean not null default false,
  created_at timestamptz not null default now()
);
create index on booking (person_id, arrival);
create table host_profile (person_id bigint primary key references person on delete cascade, nation text not null, london boolean not null default false, gas boolean not null default true, whole_place boolean not null default true);
create table host_check (person_id bigint not null references person on delete cascade, rule text not null, done boolean not null default false, due date, note text not null default '', updated_at timestamptz not null default now(), primary key (person_id, rule));
create table hit (key text not null, at timestamptz not null default now());
create index on hit (key, at);
