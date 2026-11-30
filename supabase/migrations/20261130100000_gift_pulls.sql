-- Gift pulls: extra Flag Gacha pulls the owner gives a player, kept on the
-- server. The free pull a day stays on the player's device, as before
-- (src/components/FlagGachaScreen.tsx); gift pulls come on top of it and are
-- spent after it, and they wait on the account until they're used.
--
-- public.entitlements.gacha_pulls  how many gift pulls a player has left (0 to
--                     1000). Players read their own row, as before (the select
--                     grant on the table covers the new column); nobody can
--                     change it from the app except through the two functions.
-- public.use_gacha_pull()          spend one of your gift pulls: returns how
--                     many are left, or refuses with no_gift_pulls. Signed in
--                     only. One statement takes the pull, so two pulls at once
--                     can never take more than there are.
-- public.give_gacha_pulls(player, pulls)  the owner only (the profile with the
--                     username "sean"): give a player, by username (any case),
--                     1 to 100 pulls. Returns their new total, at most 1000.
--                     Refuses with not_owner, bad_pulls or player_not_found.
--
-- Both are thin wrappers around functions in the private schema, which the
-- API doesn't expose (the same pattern as delete_account()). Deleting an
-- account deletes its entitlements row, gift pulls with it (the foreign key
-- cascades).
--
-- Needs the accounts and profiles migrations first (supabase/setup.sql, then
-- supabase/profiles-setup.sql). Safe to run more than once, like the
-- migrations before it: everything is created only if missing, or replaced
-- with the same definition. Nothing is deleted.

do $$
begin
  if to_regclass('public.entitlements') is null then
    raise exception 'Run supabase/setup.sql first: gift pulls are kept in public.entitlements.';
  end if;
  if to_regclass('public.profiles') is null then
    raise exception 'Run supabase/profiles-setup.sql first: gift pulls find players by username.';
  end if;
end;
$$;

create schema if not exists private;
grant usage on schema private to authenticated;

-- ── The count ───────────────────────────────────────────────────────────────

alter table public.entitlements add column if not exists gacha_pulls int not null default 0
  constraint entitlements_gacha_pulls_range check (gacha_pulls between 0 and 1000);

comment on column public.entitlements.gacha_pulls is
  'Flag Gacha pulls the owner gave this player, not used yet (0 to 1000). Changed only by use_gacha_pull() and give_gacha_pulls().';

-- The same grants as in the accounts migration: players read their own row
-- (the policy "Players read their own entitlements") and write nothing. The
-- grant is on the whole table, so it covers the new column too.
revoke all on table public.entitlements from anon, authenticated;
grant select on table public.entitlements to authenticated;

-- ── Who may give pulls ──────────────────────────────────────────────────────

-- The owner: the profile with the username "sean" (reserved, so nobody else
-- can claim it; see the end of supabase/explore-setup.sql for claiming it).
create or replace function private.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.username_key = 'sean');
$$;

revoke all on function private.is_owner() from public, anon, authenticated;

-- ── Using and giving ────────────────────────────────────────────────────────

create or replace function private.use_gacha_pull()
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  left_over int;
begin
  if me is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  -- Only when there is one: a second pull at the same moment waits for the
  -- first, then finds one fewer (or none).
  update public.entitlements e set gacha_pulls = e.gacha_pulls - 1
   where e.user_id = me and e.gacha_pulls > 0
  returning e.gacha_pulls into left_over;
  if not found then
    raise exception 'no_gift_pulls' using errcode = 'P0001';
  end if;
  return left_over;
end;
$$;

create or replace function private.give_gacha_pulls(player text, pulls int)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  who uuid;
  total int;
begin
  if not private.is_owner() then
    raise exception 'not_owner' using errcode = '42501';
  end if;
  if pulls is null or pulls < 1 or pulls > 100 then
    raise exception 'bad_pulls' using errcode = 'P0001';
  end if;
  select p.user_id into who from public.profiles p where p.username_key = lower(btrim(coalesce(player, '')));
  if who is null then
    raise exception 'player_not_found' using errcode = 'P0001';
  end if;
  -- A player with no entitlements row yet gets one (not a Supporter, no badge).
  insert into public.entitlements as e (user_id, gacha_pulls) values (who, pulls)
  on conflict (user_id) do update set gacha_pulls = least(e.gacha_pulls + excluded.gacha_pulls, 1000)
  returning e.gacha_pulls into total;
  return total;
end;
$$;

revoke all on function private.use_gacha_pull() from public, anon, authenticated;
revoke all on function private.give_gacha_pulls(text, int) from public, anon, authenticated;
grant execute on function private.use_gacha_pull() to authenticated;
grant execute on function private.give_gacha_pulls(text, int) to authenticated;

-- ── What the app calls: thin wrappers in public ─────────────────────────────

create or replace function public.use_gacha_pull()
returns int
language sql
volatile
security invoker
set search_path = ''
as $$
  select private.use_gacha_pull();
$$;

create or replace function public.give_gacha_pulls(player text, pulls int)
returns int
language sql
volatile
security invoker
set search_path = ''
as $$
  select private.give_gacha_pulls(player, pulls);
$$;

comment on function public.use_gacha_pull() is
  'Spend one of the caller''s gift pulls (Flag Gacha). Returns how many are left; refuses with no_gift_pulls when there are none.';
comment on function public.give_gacha_pulls(text, int) is
  'The owner only: give a player (by username, any case) 1 to 100 Flag Gacha pulls. Returns their new total (at most 1000).';

revoke all on function public.use_gacha_pull() from public, anon, authenticated;
revoke all on function public.give_gacha_pulls(text, int) from public, anon, authenticated;
grant execute on function public.use_gacha_pull() to authenticated;
grant execute on function public.give_gacha_pulls(text, int) to authenticated;

-- Tell the API about the new column and functions now.
notify pgrst, 'reload schema';

-- ── For the owner, in the SQL editor ────────────────────────────────────────
--
-- Signed in as "sean", the app has Settings → Creator tools → Give Gacha
-- pulls. The same by hand (the SQL editor isn't signed in as anyone, so it
-- writes the row directly). Give a player 5 pulls, and see their new total:
--   insert into public.entitlements as e (user_id, gacha_pulls)
--   select user_id, 5 from public.profiles where username_key = lower('TheirName')
--   on conflict (user_id) do update set gacha_pulls = least(e.gacha_pulls + excluded.gacha_pulls, 1000)
--   returning e.gacha_pulls;
--
-- Take a player's gift pulls away:
--   update public.entitlements set gacha_pulls = 0
--    where user_id = (select user_id from public.profiles where username_key = lower('TheirName'));
--
-- Everyone with gift pulls waiting:
--   select p.username, e.gacha_pulls from public.entitlements e join public.profiles p on p.user_id = e.user_id
--    where e.gacha_pulls > 0 order by e.gacha_pulls desc;
