-- The Fourth Club: player accounts
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- Safe to run again; it won't duplicate anything.
--
-- Each player's setup answers are stored as one JSON object (the app's `state`),
-- so new questions in the app don't need database changes.
-- Privacy: Row Level Security means a player can only read, save, or delete
-- their OWN row. Nobody signed out can read anything.

create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

revoke all on public.profiles from anon;
grant select, insert, update, delete on public.profiles to authenticated;

drop policy if exists "read own profile"   on public.profiles;
drop policy if exists "insert own profile" on public.profiles;
drop policy if exists "update own profile" on public.profiles;
drop policy if exists "delete own profile" on public.profiles;

create policy "read own profile"   on public.profiles for select to authenticated using (id = auth.uid());
create policy "insert own profile" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "delete own profile" on public.profiles for delete to authenticated using (id = auth.uid());

-- Lets a player delete their own account (and, through the cascade, their profile).
create or replace function public.delete_my_account()
returns void
language sql
security definer
set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ---------------------------------------------------------------------------
-- Messages between featured real golfers (e.g. Rosanna) and players.
-- One conversation per (golfer, player). A player can only read and write their
-- own conversation; the golfer's account can read and reply to all of hers.
-- Players' emails are never stored here: only the first name they typed.
-- ---------------------------------------------------------------------------
create table if not exists public.featured_golfers (
  id       text primary key,                 -- e.g. 'rosanna'
  user_id  uuid unique references auth.users (id) on delete set null
);
alter table public.featured_golfers enable row level security;
revoke all on public.featured_golfers from anon;
grant select on public.featured_golfers to authenticated;
drop policy if exists "signed-in players can see featured golfers" on public.featured_golfers;
create policy "signed-in players can see featured golfers" on public.featured_golfers for select to authenticated using (true);
insert into public.featured_golfers (id) values ('rosanna') on conflict (id) do nothing;

-- The featured golfer's public card, built by her app from her own profile every time she saves.
-- Holds only first name, city, age (null when she hides it), whether she is a pro, level, days, pace, courses, vibes and bio.
-- Never her birthday, gender, handicap or email. Anyone visiting can read the card; only she can change it.
alter table public.featured_golfers add column if not exists card jsonb;
grant update (card) on public.featured_golfers to authenticated;
drop policy if exists "featured golfer updates own card" on public.featured_golfers;
create policy "featured golfer updates own card" on public.featured_golfers for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select (id, card) on public.featured_golfers to anon;
drop policy if exists "visitors can see featured cards" on public.featured_golfers;
create policy "visitors can see featured cards" on public.featured_golfers for select to anon using (true);

create table if not exists public.messages (
  id           bigint generated always as identity primary key,
  golfer       text not null references public.featured_golfers (id) on delete cascade,
  player       uuid not null references auth.users (id) on delete cascade,
  player_name  text not null default '' check (char_length(player_name) <= 60),
  sender       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body         text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at   timestamptz not null default now()
);
create index if not exists messages_thread on public.messages (golfer, player, created_at);

alter table public.messages enable row level security;
revoke all on public.messages from anon;
grant select, insert on public.messages to authenticated;

create or replace function public.owns_golfer(g text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.featured_golfers f where f.id = g and f.user_id = auth.uid());
$$;
revoke all on function public.owns_golfer(text) from public, anon;
grant execute on function public.owns_golfer(text) to authenticated;

drop policy if exists "read own conversation" on public.messages;
drop policy if exists "write own conversation" on public.messages;
create policy "read own conversation" on public.messages for select to authenticated
  using (player = auth.uid() or public.owns_golfer(golfer));
create policy "write own conversation" on public.messages for insert to authenticated
  with check (sender = auth.uid() and (player = auth.uid() or public.owns_golfer(golfer)));

-- ---------------------------------------------------------------------------
-- Open games (added Dec 1, 2026). A golfer hosts a tee time; any signed-in
-- player can join until the open spots are full, with no approval step.
-- Signed-in players can see every upcoming game and the first names of who's
-- going. Only the host can cancel a game; players can only add or remove
-- themselves. Joining goes through join_game() so two people can't both take
-- the last spot.
-- ---------------------------------------------------------------------------
create table if not exists public.games (
  id          uuid primary key default gen_random_uuid(),
  host        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  host_name   text not null default '' check (char_length(host_name) <= 40),
  course      text not null check (char_length(course) between 1 and 120),
  play_date   date not null,
  start_time  text not null check (start_time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  holes       text not null default '18 holes' check (holes in ('9 holes', '18 holes')),
  spots       int  not null check (spots between 1 and 3),   -- open spots, not counting the host
  styles      text[] not null default '{}' check (styles <@ array['Just for fun', 'Friendly competition', 'Small side bets']),
  note        text not null default '' check (char_length(note) <= 200),
  created_at  timestamptz not null default now()
);
create index if not exists games_upcoming on public.games (play_date, start_time);

create table if not exists public.game_players (
  game_id     uuid not null references public.games (id) on delete cascade,
  player      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  player_name text not null default '' check (char_length(player_name) <= 40),
  joined_at   timestamptz not null default now(),
  primary key (game_id, player)
);

alter table public.games        enable row level security;
alter table public.game_players enable row level security;
revoke all on public.games, public.game_players from anon;
grant select, insert, delete on public.games to authenticated;
grant select, delete on public.game_players to authenticated;

drop policy if exists "players see games"        on public.games;
drop policy if exists "players host games"       on public.games;
drop policy if exists "hosts cancel own games"   on public.games;
create policy "players see games"      on public.games for select to authenticated using (true);
create policy "players host games"     on public.games for insert to authenticated
  with check (host = auth.uid() and play_date >= current_date);
create policy "hosts cancel own games" on public.games for delete to authenticated using (host = auth.uid());

drop policy if exists "players see who is going" on public.game_players;
drop policy if exists "players leave games"      on public.game_players;
create policy "players see who is going" on public.game_players for select to authenticated using (true);
create policy "players leave games"      on public.game_players for delete to authenticated using (player = auth.uid());

create or replace function public.join_game(p_game uuid, p_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  g public.games;
begin
  if auth.uid() is null then raise exception 'Not signed in'; end if;
  select * into g from public.games where id = p_game for update;   -- lock so the last spot goes to one person
  if not found or g.play_date < current_date then raise exception 'Game not found'; end if;
  if g.host = auth.uid() then raise exception 'You are hosting this game'; end if;
  if exists (select 1 from public.game_players where game_id = p_game and player = auth.uid()) then return; end if;
  if (select count(*) from public.game_players where game_id = p_game) >= g.spots then
    raise exception 'Game is full';
  end if;
  insert into public.game_players (game_id, player, player_name)
  values (p_game, auth.uid(), left(btrim(coalesce(p_name, '')), 40));
end;
$$;
revoke all on function public.join_game(uuid, text) from public, anon;
grant execute on function public.join_game(uuid, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Player profiles for Rosanna (added Dec 2, 2026). The featured golfer can see
-- the golf profile of each player who has messaged her: first name, city, age
-- (only if they show it), pro or not, usual score, handicap, days (never times),
-- courses, usual round, round preferences and bio. Never their last name,
-- email, date of birth or gender, which the app promises to keep private.
-- Nobody else can use this: it returns nothing unless you own the golfer.
-- ---------------------------------------------------------------------------
create or replace function public.safe_age(birthday text)
returns int language plpgsql immutable set search_path = '' as $$
begin
  if birthday !~ '^\d{4}-\d{2}-\d{2}$' then return null; end if;
  return extract(year from age(current_date, birthday::date))::int;
exception when others then return null;
end;
$$;
revoke all on function public.safe_age(text) from public, anon;

create or replace function public.player_cards(p_golfer text)
returns table (player uuid, card jsonb)
language sql stable security definer set search_path = '' as $$
  select p.id, jsonb_build_object(
    'name',     split_part(btrim(coalesce(p.data->>'name', '')), ' ', 1),
    'city',     p.data->>'city',
    'age',      case when coalesce(p.data->>'showAge', 'true') <> 'false' then public.safe_age(p.data->>'birthday') end,
    'pro',      coalesce((p.data->>'pro')::boolean, false),
    'skill',    p.data->'skill',
    'handicap', p.data->>'handicap',
    'days',     p.data->'days',
    'courses',  p.data->'courses',
    'party',    p.data->>'party',
    'holes',    p.data->>'holes',
    'pace',     p.data->>'pace',
    'vibes',    p.data->'vibes',
    'bio',      left(coalesce(p.data->>'bio', ''), 300)
  )
  from public.profiles p
  where public.owns_golfer(p_golfer)
    and exists (select 1 from public.messages m where m.golfer = p_golfer and m.player = p.id);
$$;
revoke all on function public.player_cards(text) from public, anon;
grant execute on function public.player_cards(text) to authenticated;
