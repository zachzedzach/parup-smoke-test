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

-- Each signed-in account can register push endpoints only for its own iPhone or browser.
-- The service role reads these rows from the message push Edge Function.
create table if not exists public.push_subscriptions (
  endpoint     text primary key check (char_length(endpoint) <= 2048),
  user_id      uuid not null references auth.users (id) on delete cascade,
  subscription jsonb not null,
  updated_at   timestamptz not null default now()
);

alter table public.push_subscriptions enable row level security;
revoke all on public.push_subscriptions from anon;
grant select, insert, update, delete on public.push_subscriptions to authenticated;
drop policy if exists "players manage own push endpoints" on public.push_subscriptions;
create policy "players manage own push endpoints" on public.push_subscriptions for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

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
-- Player cards, profile photos and friends (added Dec 5, 2026).
-- Every signed-in player gets a card like Rosanna's, built by their app from
-- their own profile: first name, city, age (only if shown), pro or not, usual
-- score, days, pace, courses, round style, bio and photo. Never birthday,
-- gender, handicap or email. Only signed-in players can see cards.
-- ---------------------------------------------------------------------------
create table if not exists public.player_cards (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  card       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.player_cards enable row level security;
revoke all on public.player_cards from anon;
grant select, insert, update, delete on public.player_cards to authenticated;
drop policy if exists "players see player cards" on public.player_cards;
drop policy if exists "players manage own card"  on public.player_cards;
create policy "players see player cards" on public.player_cards for select to authenticated using (true);
create policy "players manage own card"  on public.player_cards for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Profile photos live in a public "avatars" bucket. Each player can only add or
-- remove files inside their own folder (named with their user id). 2 MB max.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = true, file_size_limit = 2097152,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];
drop policy if exists "players upload own photo" on storage.objects;
drop policy if exists "players delete own photo" on storage.objects;
create policy "players upload own photo" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "players delete own photo" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- Friends: a player sends a request; the other player accepts. Either can remove it.
-- Players only ever see friendships they are part of.
create table if not exists public.friendships (
  requester  uuid not null default auth.uid() references auth.users (id) on delete cascade,
  addressee  uuid not null references auth.users (id) on delete cascade,
  status     text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at timestamptz not null default now(),
  primary key (requester, addressee),
  check (requester <> addressee)
);
alter table public.friendships enable row level security;
revoke all on public.friendships from anon;
grant select, insert, delete on public.friendships to authenticated;
grant update (status) on public.friendships to authenticated;
drop policy if exists "players see own friendships" on public.friendships;
drop policy if exists "players send friend requests" on public.friendships;
drop policy if exists "players accept requests to them" on public.friendships;
drop policy if exists "players remove own friendships" on public.friendships;
create policy "players see own friendships" on public.friendships for select to authenticated
  using (auth.uid() in (requester, addressee));
create policy "players send friend requests" on public.friendships for insert to authenticated
  with check (requester = auth.uid() and status = 'pending');
create policy "players accept requests to them" on public.friendships for update to authenticated
  using (addressee = auth.uid()) with check (addressee = auth.uid() and status = 'accepted');
create policy "players remove own friendships" on public.friendships for delete to authenticated
  using (auth.uid() in (requester, addressee));

-- ---------------------------------------------------------------------------
-- Direct messages between any two players (added Dec 5, 2026).
-- Each player can only read conversations they are part of, and can only send
-- as themselves. Only first names are stored with each message, never emails.
-- ---------------------------------------------------------------------------
create table if not exists public.direct_messages (
  id             bigint generated always as identity primary key,
  sender         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  recipient      uuid not null references auth.users (id) on delete cascade,
  sender_name    text not null default '' check (char_length(sender_name) <= 60),
  recipient_name text not null default '' check (char_length(recipient_name) <= 60),
  body           text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at     timestamptz not null default now(),
  check (sender <> recipient)
);
create index if not exists direct_messages_sender    on public.direct_messages (sender, created_at);
create index if not exists direct_messages_recipient on public.direct_messages (recipient, created_at);
alter table public.direct_messages enable row level security;
revoke all on public.direct_messages from anon;
grant select, insert on public.direct_messages to authenticated;
drop policy if exists "players read own direct messages" on public.direct_messages;
drop policy if exists "players send direct messages"     on public.direct_messages;
create policy "players read own direct messages" on public.direct_messages for select to authenticated
  using (auth.uid() in (sender, recipient));
create policy "players send direct messages" on public.direct_messages for insert to authenticated
  with check (sender = auth.uid() and recipient <> auth.uid());

-- ---------------------------------------------------------------------------
-- Feedback and problem reports (added Dec 5, 2026).
-- Signed-in players send these from Preferences. Players can only add their
-- own; nobody can read them through the app. Each one is emailed to the team
-- automatically through Resend, using the API key saved in Supabase Vault
-- under the name resend_api_key (Project Settings -> Vault). If that secret
-- is missing, feedback is still saved here; it just isn't emailed.
-- ---------------------------------------------------------------------------
create table if not exists public.feedback (
  id         bigint generated always as identity primary key,
  user_id    uuid default auth.uid() references auth.users (id) on delete set null,
  kind       text not null default 'feedback' check (kind in ('problem', 'feedback')),
  message    text not null check (char_length(btrim(message)) between 1 and 2000),
  first_name text not null default '' check (char_length(first_name) <= 60),
  page       text not null default '' check (char_length(page) <= 60),
  created_at timestamptz not null default now()
);
alter table public.feedback enable row level security;
revoke all on public.feedback from anon;
grant insert on public.feedback to authenticated;
drop policy if exists "players send feedback" on public.feedback;
create policy "players send feedback" on public.feedback for insert to authenticated
  with check (user_id = auth.uid());

create extension if not exists pg_net with schema extensions;

create or replace function public.email_feedback()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  api_key text;
  player_email text;
  who text := coalesce(nullif(new.first_name, ''), 'A player');
begin
  select decrypted_secret into api_key from vault.decrypted_secrets where name = 'resend_api_key' limit 1;
  if api_key is null then return new; end if;
  select email into player_email from auth.users where id = new.user_id;
  perform net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Authorization', 'Bearer ' || api_key, 'Content-Type', 'application/json'),
    body := jsonb_strip_nulls(jsonb_build_object(
      'from', 'The Fourth Club <noreply@thefourth.club>',
      'to', jsonb_build_array('thefourthclubaces@gmail.com'),
      'reply_to', player_email,
      'subject', (case when new.kind = 'problem' then 'Problem report' else 'Feedback' end) || ' from ' || who,
      'text', new.message || E'\n\n-- ' || who
        || case when player_email is not null then ' (' || player_email || ')' else '' end
        || E'\n' || (case when new.kind = 'problem' then 'Reported a problem' else 'Gave feedback' end)
        || ' on ' || to_char(new.created_at at time zone 'America/Denver', 'Mon DD, YYYY at HH12:MI AM') || ' Mountain time'
    ))
  );
  return new;
end;
$$;
revoke all on function public.email_feedback() from public, anon, authenticated;
drop trigger if exists feedback_email on public.feedback;
create trigger feedback_email after insert on public.feedback
  for each row execute function public.email_feedback();

-- ---------------------------------------------------------------------------
-- Website launch signups (added Dec 6, 2026).
-- The "Notify me at launch" form on thefourth.club saves each email here as
-- well as in the Google Sheet, so the whole team can see the list in the
-- Supabase Table Editor (table: website_signups). Visitors can only add an
-- email; nobody can read the list through the website or the app.
-- Emails are stored lowercased; a repeat signup is rejected as a duplicate.
-- ---------------------------------------------------------------------------
create table if not exists public.website_signups (
  id         bigint generated always as identity primary key,
  email      text not null unique
             check (char_length(email) between 3 and 254
                    and email = lower(btrim(email))
                    and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  source     text not null default 'direct' check (char_length(source) <= 200),
  created_at timestamptz not null default now()
);
alter table public.website_signups enable row level security;
revoke all on public.website_signups from anon, authenticated;
grant insert (email, source) on public.website_signups to anon, authenticated;
drop policy if exists "visitors join the launch list" on public.website_signups;
create policy "visitors join the launch list" on public.website_signups for insert to anon, authenticated
  with check (true);

-- ---------------------------------------------------------------------------
-- Read receipts for the Messages badge (added Dec 8, 2026).
-- When someone opens a chat, the app saves the time of the newest message they
-- saw, so the red badge clears on every phone and computer they sign in on.
-- thread is 'featured' (a player's chat with the featured golfer),
-- 'owner:<player id>' (the featured golfer's chat with that player) or
-- 'dm:<other player id>' (a chat between two players).
-- Each account can only see and change its own rows.
-- ---------------------------------------------------------------------------
create table if not exists public.message_reads (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  thread     text not null check (char_length(thread) between 1 and 80),
  seen_at    timestamptz not null,
  primary key (user_id, thread)
);
alter table public.message_reads enable row level security;
revoke all on public.message_reads from anon;
grant select, insert, update on public.message_reads to authenticated;
drop policy if exists "players manage own read receipts" on public.message_reads;
create policy "players manage own read receipts" on public.message_reads for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
