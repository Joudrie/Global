-- Globalio Explore: one-time database setup (after supabase/profiles-setup.sql).
--
-- Paste all of this into the Supabase dashboard → SQL Editor → New query, and
-- press Run. It adds what Explore (the gallery of player-made flags) needs:
--
--   public.explore_posts      the flags players posted, one per player a week;
--                             nobody reads it directly, only the functions below
--   public.explore_likes      who liked which flag
--   public.explore_reports    who reported which flag
--   public.post_flag(design)  post this week's flag from Flag Studio
--   public.explore(sort, page)  browse: this week, all time or newest (signed out too)
--   public.like_flag(post_id, liked)  like or unlike a flag
--   public.report_flag(post_id)       report a flag (three reports hide it)
--   public.remove_flag(post_id)       take your own flag down
--   public.my_explore()               your flags, and when you can post next
--   public.moderate_flag(post_id, hide), public.explore_reported()  for you, as "sean"
--
-- It is supabase/migrations/20261129100000_explore.sql, unchanged, plus a
-- check at the end. Running it again is harmless: everything is created only
-- if missing, or replaced with this file's definition. Nothing here deletes
-- data. Run it again whenever this file changes: on 30 Nov 2026 the check of
-- posted flags became stricter (every layer checked, all the way down), and
-- only running it again puts that in your database.
--
-- The last query prints what was set up. Expected:
--
--   n | object              | status
--   1 | explore_posts       | row level security on, 1 policy
--   2 | likes and reports   | row level security on
--   3 | signed-out visitors | can browse, cannot post or like
--   4 | players             | only through the explore functions
--   5 | explore functions   | 8 of 8 ready
--   6 | moderation          | your profile "sean" can moderate
--   7 | posted flags        | every layer checked
--
-- Row 6 says "no profile called sean yet" until your own profile has that
-- username; the end of the migration below shows how to claim it.
--
-- Nothing to switch on in the app: Explore notices the functions and opens by
-- itself (reload the page); until then it shows example flags. To check the
-- security rules, run supabase/explore-rls-check.sql the same way (it changes
-- nothing).

-- ════════════════════════════════════════════════════════════════════════════
-- supabase/migrations/20261129100000_explore.sql
-- ════════════════════════════════════════════════════════════════════════════

-- Explore: a public gallery and leaderboard of flags players made in Flag
-- Studio. Posting is a deliberate act (Flag Studio → Export → Post to
-- Explore), one flag a week; anyone can browse, signed in or not; signed-in
-- players like and report flags.
--
-- public.explore_posts   one row per posted flag: who posted it, the flag
--                     itself (a Flag Studio share code with no name, motto or
--                     nation facts, checked here), the week it went up, its
--                     likes and reports, and whether it is hidden (3 reports,
--                     or the owner) or taken down by its author. One per
--                     player per week, Monday to Sunday in New York time
--                     (where the owner is); a flag taken down still uses its
--                     week, so nobody can cycle posts.
-- public.explore_likes   who liked which flag. Nobody likes their own.
-- public.explore_reports who reported which flag, once each.
--
-- public.post_flag(design)        post this week's flag. Needs a username
--                     (a profile that isn't hidden). Returns the new flag's id.
-- public.explore(sort, page)      24 flags a page: 'week' (this week's, most
--                     liked first, ties newest first), 'all' (all time, most
--                     liked) or 'new' (newest first). Works signed out too.
--                     Each row: id, design, username, picture and badge (only
--                     when the author's profile is public), likes, when it was
--                     posted, liked (by you), mine (yours) and public_profile
--                     (whether the author's profile can be opened).
-- public.like_flag(post_id, liked)  like (true) or unlike (false); returns
--                     the flag's new count. ("on" is a reserved word in SQL,
--                     so the switch is called liked.)
-- public.report_flag(post_id)     report a flag. Three reports hide it until
--                     the owner has looked; after that, three new reports hide
--                     it again.
-- public.remove_flag(post_id)     take your own flag down.
-- public.my_explore()             your flags (hidden and taken down ones too),
--                     whether you can post this week and when the next week
--                     starts.
-- public.moderate_flag(post_id, hide)  the owner hides or shows a flag.
-- public.explore_reported()       the owner's list of reported flags.
--
-- The owner is the profile with the username "sean" (a reserved name nobody
-- else can claim); see the end of this file.
--
-- A post is a public act, so a flag stays on Explore when its author's
-- profile is private: it shows their username only, with no picture or badge
-- and no link to the profile. A profile the owner hides takes its flags off
-- Explore. Nothing here ever returns an account id or email.
--
-- Nobody reads or writes the tables directly: the functions above (security
-- definer, in the private schema the API doesn't expose, with thin wrappers
-- in public) do everything, and row level security is a second lock.
-- Limits: 200 likes and 20 reports a day per player, to blunt scripts.
-- Deleting an account deletes its flags, likes and reports (the foreign keys
-- cascade), and the like and report counts follow.
--
-- Needs the profiles migration first (20261127100000_profiles.sql). Safe to
-- run more than once, like the migrations before it: everything is created
-- only if missing, or replaced with the same definition. Nothing is deleted.

do $$
begin
  if to_regclass('public.profiles') is null then
    raise exception 'Run supabase/profiles-setup.sql first: Explore needs profiles.';
  end if;
end;
$$;

create schema if not exists private;
-- Signed-out visitors browse Explore through private.explore().
grant usage on schema private to anon, authenticated;

-- ── Weeks (Monday to Sunday, New York time) ─────────────────────────────────

-- The Monday that starts the week `t` falls in, in New York.
create or replace function private.explore_week(t timestamptz)
returns date
language sql
stable
security definer
set search_path = ''
as $$
  select date_trunc('week', t at time zone 'America/New_York')::date;
$$;

-- When the next week starts after `t`: Monday at midnight in New York.
create or replace function private.explore_next_week(t timestamptz)
returns timestamptz
language sql
stable
security definer
set search_path = ''
as $$
  select ((private.explore_week(t) + 7)::timestamp) at time zone 'America/New_York';
$$;

revoke all on function private.explore_week(timestamptz) from public, anon, authenticated;
revoke all on function private.explore_next_week(timestamptz) from public, anon, authenticated;

-- ── Checking a posted flag ──────────────────────────────────────────────────

-- Posted flags are public, so the server checks every share code, all the way
-- down, against what Flag Studio writes (src/utils/flagStudio.ts →
-- encodeDesign). A code is base64url JSON:
--
--   n  the name: always "" here       b  the flag it starts from (its base)
--   p  its own parts' colours          o  its layers, bottom first
--   r  its shape (width / height)      s  stripes: {d: "h" or "v", w: widths}
--   g  a cross's bars: {w, x}          m motto, f nation facts: never here
--
-- and each layer is [kind, x, y, size, rot, colour], then for some kinds a
-- reference (an emblem's code, a country for its coat of arms, a star
-- pattern, the flag a piece or a corner flag comes from), then its options.
-- Posted flags carry no words, and nothing in a real code is free text: every
-- string is a colour, a code or an id with a fixed shape, every number is
-- short and in range, every key is one Flag Studio writes, and no key is
-- written twice (the database would keep only the last one, while the code
-- everyone downloads would still hold the first). Anything else was made by
-- hand to hide something, and is refused.
--
-- The same rules, in the same order, are in src/account/explore.ts
-- (designProblem), so the app can say a flag can't be posted before asking;
-- scripts/explore.test.mjs checks the two agree, and that every code the
-- encoder makes passes. A new kind of layer, symbol or layout in Flag Studio
-- goes in both, and this file is run again.
--
-- The helpers below each check one thing and say yes or no.

-- A colour as a layer or part has it: "#rrggbb" (or "" where the layer keeps
-- its artwork's own colours, when blank_ok).
create or replace function private.explore_colour(v jsonb, blank_ok boolean)
returns boolean
language sql
immutable
security definer
set search_path = ''
as $$
  select coalesce(jsonb_typeof(v) = 'string'
                  and ((v #>> '{}') ~ '^#[0-9a-fA-F]{6}$' or (blank_ok and (v #>> '{}') = '')), false);
$$;

-- A number from lo to hi (a whole one, when whole).
create or replace function private.explore_number(v jsonb, lo numeric, hi numeric, whole boolean)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  x numeric;
begin
  if jsonb_typeof(v) is distinct from 'number' then
    return false;
  end if;
  x := v::numeric;
  return x between lo and hi and (not whole or x = trunc(x));
end;
$$;

-- A flag a design, a lifted-out piece or a flag in the corner can come from:
-- a country's (real:fr, flag:gb-eng) or one from the Codex (flag:cf-…,
-- flag:wm-…, flag:ct-…; src/utils/codexRemix.ts).
create or replace function private.explore_flag(b text)
returns boolean
language sql
immutable
security definer
set search_path = ''
as $$
  select coalesce(b ~ '^(flag|real):[a-z]{2,3}(-[a-z0-9]{1,8})?$'
                  or b ~ '^flag:(cf-[0-9a-f]{16}|(wm|ct)-[0-9a-f]{12})$', false);
$$;

-- What a design can start from: a flag, one of Flag Studio's layouts
-- (LAYOUTS), or stripes.
create or replace function private.explore_base(b text)
returns boolean
language sql
immutable
security definer
set search_path = ''
as $$
  select coalesce(b = 'stripes'
                  or b ~ '^layout:(plain|bicolour|tricolour-h|tricolour-v|nordic|cross|saltire|canton|triangle|diagonal|quartered|disc|border|stripes)$'
                  or private.explore_flag(b), false);
$$;

-- Part numbers as a code keeps them (packIds): each under n, alone or a run
-- [first, last]; at most `most` entries, and no run longer than that.
create or replace function private.explore_ids(v jsonb, n numeric, most int)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  e jsonb;
begin
  if jsonb_typeof(v) is distinct from 'array' then
    return false;
  end if;
  if jsonb_array_length(v) = 0 or jsonb_array_length(v) > most then
    return false;
  end if;
  for e in select x from jsonb_array_elements(v) x loop
    if jsonb_typeof(e) = 'array' then
      if jsonb_array_length(e) <> 2 then
        return false;
      end if;
      if (private.explore_number(e -> 0, 0, n - 1, true) and private.explore_number(e -> 1, 0, n - 1, true)) is not true then
        return false;
      end if;
      if (e ->> 0)::numeric > (e ->> 1)::numeric or (e ->> 1)::numeric - (e ->> 0)::numeric > most then
        return false;
      end if;
    elsif private.explore_number(e, 0, n - 1, true) is not true then
      return false;
    end if;
  end loop;
  return true;
end;
$$;

-- Part colours by part number: {f fill, s outline} as "#rrggbb". The flag's
-- own parts (flag_parts: the code's p) can also be hidden (h: 1) or lifted
-- out into a piece (x: 1), and the parts lifted out ride together in p.x.
-- A piece's or a flag in the corner's colours (q) are fills and outlines only.
create or replace function private.explore_colours(v jsonb, flag_parts boolean)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  k text;
  e jsonb;
begin
  if jsonb_typeof(v) is distinct from 'object' then
    return false;
  end if;
  for k, e in select x.key, x.value from jsonb_each(v) x loop
    if flag_parts and k = 'x' then
      if private.explore_ids(e, 100000, 20000) is not true then
        return false;
      end if;
    elsif k !~ '^[0-9]{1,5}$' or jsonb_typeof(e) <> 'object' then
      return false;
    elsif exists (select 1 from jsonb_each(e) c
                   where ((c.key in ('f', 's') and private.explore_colour(c.value, false))
                          or (flag_parts and c.key in ('h', 'x') and c.value = '1'::jsonb)) is not true) then
      return false;
    end if;
  end loop;
  return true;
end;
$$;

-- A star pattern (src/utils/starPatterns.ts → patternRef): its kind, how many
-- stars (within that kind's range) and how many points they have, and for
-- rows maybe ".g" (straight rows): "ring.12.5", "rows.48.5.g".
create or replace function private.explore_pattern(ref text)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  m text[];
begin
  m := regexp_match(ref, '^(ring|rows|arc|line|cross)\.([1-9][0-9]?)\.[4-7](\.g)?$');
  if m is null or (m[3] is not null and m[1] <> 'rows') then
    return false;
  end if;
  return exists (select 1 from (values ('ring', 3, 24), ('rows', 2, 60), ('arc', 3, 15), ('line', 2, 9), ('cross', 4, 5)) p(kind, lo, hi)
                  where p.kind = m[1] and m[2]::int between p.lo and p.hi);
end;
$$;

-- A layer's options, last in it: h hidden, lk locked, fx and fy flipped (each
-- 1), l outline thickness, sw and sh stretched; a coat of arms' edits (x
-- parts hidden, c a part's colour, a a colour changed everywhere, colours as
-- "rrggbb" or "rgb"); a piece's shapes and box (k) and colours (q); a flag in
-- the corner's box shape (cr) and colours (q). A piece always has k, and a
-- flag in the corner cr.
create or replace function private.explore_options(kind text, opt jsonb)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  k text;
  e jsonb;
begin
  if jsonb_typeof(opt) is distinct from 'object' then
    return false;
  end if;
  for k, e in select x.key, x.value from jsonb_each(opt) x loop
    if k in ('h', 'lk', 'fx', 'fy') then
      if e <> '1'::jsonb then
        return false;
      end if;
    elsif k = 'l' then
      if private.explore_number(e, 0, 25, false) is not true then
        return false;
      end if;
    elsif k in ('sw', 'sh') then
      if private.explore_number(e, 0.2, 5, false) is not true then
        return false;
      end if;
    elsif kind = 'arms' and k = 'x' then
      if jsonb_typeof(e) <> 'array' then
        return false;
      end if;
      if jsonb_array_length(e) > 40
         or exists (select 1 from jsonb_array_elements(e) i
                     where jsonb_typeof(i) <> 'string' or char_length(i #>> '{}') > 48 or (i #>> '{}') !~ '^[a-z0-9]+(-[a-z0-9]+)*$') then
        return false;
      end if;
    elsif kind = 'arms' and k = 'c' then
      if jsonb_typeof(e) <> 'object' then
        return false;
      end if;
      if (select count(*) from jsonb_object_keys(e)) > 80
         or exists (select 1 from jsonb_each(e) c
                     where char_length(c.key) > 48 or c.key !~ '^[a-z0-9]+(-[a-z0-9]+)*$'
                        or jsonb_typeof(c.value) <> 'string' or (c.value #>> '{}') !~ '^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$') then
        return false;
      end if;
    elsif kind = 'arms' and k = 'a' then
      if jsonb_typeof(e) <> 'object' then
        return false;
      end if;
      if (select count(*) from jsonb_object_keys(e)) > 200
         or exists (select 1 from jsonb_each(e) c
                     where c.key !~ '^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$'
                        or jsonb_typeof(c.value) <> 'string' or (c.value #>> '{}') !~ '^([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$') then
        return false;
      end if;
    elsif kind = 'piece' and k = 'k' then
      -- [its parts, how many parts the flag has, the flag's height, its box's
      -- centre x and y, its size, the box's width and height, and 1 when it's
      -- the flag's emblem]
      if jsonb_typeof(e) <> 'array' then
        return false;
      end if;
      if jsonb_array_length(e) not in (8, 9) then
        return false;
      end if;
      if (private.explore_number(e -> 1, 1, 100000, true) and private.explore_number(e -> 2, 20, 5000, true)
          and private.explore_number(e -> 3, -5000, 5000, true) and private.explore_number(e -> 4, -5000, 5000, true)
          and private.explore_number(e -> 5, 1, 5000, true) and private.explore_number(e -> 6, 0.1, 5000, false)
          and private.explore_number(e -> 7, 0.1, 5000, false)
          and (jsonb_array_length(e) = 8 or e -> 8 = '1'::jsonb)) is not true then
        return false;
      end if;
      if private.explore_ids(e -> 0, (e ->> 1)::numeric, 6000) is not true then
        return false;
      end if;
    elsif kind in ('piece', 'canton') and k = 'q' then
      if private.explore_colours(e, false) is not true then
        return false;
      end if;
    elsif kind = 'canton' and k = 'cr' then
      if private.explore_number(e, 0.05, 20, false) is not true then
        return false;
      end if;
    else
      return false;
    end if;
  end loop;
  if (kind = 'piece' and not opt ? 'k') or (kind = 'canton' and not opt ? 'cr') then
    return false;
  end if;
  return true;
end;
$$;

-- One layer: [kind, x, y, size, rot, colour], whole numbers, then a symbol's
-- options, or for an emblem, a coat of arms, a star pattern, a piece or a
-- flag in the corner its reference and then its options. Symbols and star
-- patterns always have a colour; the others can keep their own (""). The
-- symbols are Flag Studio's (SYMBOLS).
create or replace function private.explore_layer(e jsonb)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  kind text;
  n int;
  ref text;
begin
  if jsonb_typeof(e) is distinct from 'array' or jsonb_typeof(e -> 0) is distinct from 'string' then
    return false;
  end if;
  kind := e ->> 0;
  n := jsonb_array_length(e);
  if (private.explore_number(e -> 1, -10000, 10000, true) and private.explore_number(e -> 2, -10000, 10000, true)
      and private.explore_number(e -> 3, 0, 10000, true) and private.explore_number(e -> 4, -360, 360, true)) is not true then
    return false;
  end if;
  if kind = any (array['star5', 'star6', 'star7', 'sun', 'disc', 'ring', 'crescent', 'cross', 'triangle', 'diamond', 'square', 'stripe',
                       'heart', 'star4', 'maple', 'shamrock', 'laurel', 'crescentstar', 'wheel', 'chevron', 'nordic', 'saltire', 'mountains',
                       'waves', 'shield', 'shieldround', 'shieldfrench', 'shieldcurved', 'cartouche', 'shieldborder', 'crown', 'muralcrown',
                       'scroll', 'fleur', 'tower', 'anchor', 'sword', 'pattee']) then
    if n not in (6, 7) or private.explore_colour(e -> 5, false) is not true then
      return false;
    end if;
    return n = 6 or coalesce(private.explore_options(kind, e -> 6), false);
  end if;
  if kind not in ('emblem', 'arms', 'pattern', 'piece', 'canton') then
    return false;
  end if;
  if n not in (7, 8) or private.explore_colour(e -> 5, kind <> 'pattern') is not true or jsonb_typeof(e -> 6) <> 'string' then
    return false;
  end if;
  ref := e ->> 6;
  if (case kind
        when 'emblem' then ref ~ '^[a-z]{2,3}(-[a-z]{1,6})?$'
        when 'arms' then ref ~ '^[a-z]{2}$'
        when 'pattern' then private.explore_pattern(ref)
        else private.explore_flag(ref)
      end) is not true then
    return false;
  end if;
  if kind in ('piece', 'canton') and n <> 8 then
    return false;
  end if;
  return n = 7 or coalesce(private.explore_options(kind, e -> 7), false);
end;
$$;

-- Stripes: {d: "h" or "v", w: 2 to 9 band widths, each above 0 and under 100}.
create or replace function private.explore_stripes(v jsonb)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  w jsonb;
begin
  if jsonb_typeof(v) is distinct from 'object' or jsonb_typeof(v -> 'd') is distinct from 'string'
     or jsonb_typeof(v -> 'w') is distinct from 'array' then
    return false;
  end if;
  if exists (select 1 from jsonb_object_keys(v) k where k not in ('d', 'w')) or (v ->> 'd') not in ('h', 'v')
     or jsonb_array_length(v -> 'w') not between 2 and 9 then
    return false;
  end if;
  for w in select x from jsonb_array_elements(v -> 'w') x loop
    if private.explore_number(w, 0, 100, false) is not true then
      return false;
    end if;
    if w::numeric in (0, 100) then
      return false;
    end if;
  end loop;
  return true;
end;
$$;

-- A cross layout's bars (BAR_LAYOUTS in flagStudio.ts): w how thick, within
-- that layout's limits, and for the Nordic cross x, where its upright is.
-- Only a layout with bars has them, and only when they're set.
create or replace function private.explore_bars(base text, v jsonb)
returns boolean
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  lo numeric;
  hi numeric;
begin
  select b.thinnest, b.thickest into lo, hi
    from (values ('layout:nordic', 0.04, 0.4), ('layout:cross', 0.04, 0.4), ('layout:saltire', 0.04, 0.4), ('layout:border', 0.02, 0.3)) b(layout, thinnest, thickest)
   where b.layout = base;
  if lo is null or jsonb_typeof(v) is distinct from 'object' or v = '{}'::jsonb then
    return false;
  end if;
  return not exists (select 1 from jsonb_each(v) x
                      where ((x.key = 'w' and private.explore_number(x.value, lo, hi, false))
                             or (x.key = 'x' and base = 'layout:nordic' and private.explore_number(x.value, 0.12, 0.88, false))) is not true);
end;
$$;

-- No object in the JSON has a key twice. (The database keeps only the last
-- of two; the code itself, which everyone downloads, still holds both.)
create or replace function private.explore_keys_once(doc json)
returns boolean
language sql
immutable
security definer
set search_path = ''
as $$
  with recursive node(v) as (
    select doc
    union all
    select c.v
      from node n
      cross join lateral (
        select e.value from json_each(case when json_typeof(n.v) = 'object' then n.v end) e
        union all
        select a.value from json_array_elements(case when json_typeof(n.v) = 'array' then n.v end) a(value)
      ) c(v)
  )
  select not exists (select 1 from node n
                      where json_typeof(n.v) = 'object'
                        and (select count(*) <> count(distinct k) from json_object_keys(n.v) k));
$$;

-- Why a share code can't go on Explore, or null when it can (the first
-- problem the checks below find, in their order):
--   format     not a share code: not base64url JSON, numbers not written the
--              way Flag Studio writes them (no exponents, at most 6 digits
--              and 4 decimals), a key or a value Flag Studio doesn't write, a
--              layer it doesn't make, or a key written twice
--   too_big    over 8000 characters, or over 60 layers
--   words      a name, motto or nation facts, or other text: spaces, accents,
--              escapes or long strings
--   base       not a flag, layout or stripes Flag Studio knows
--   picture    an uploaded picture (never in a real code)
--   untouched  a real flag or a layout exactly as it comes (bars made thicker
--              or thinner count as a change)
create or replace function private.explore_design_problem(code text)
returns text
language plpgsql
immutable
security definer
set search_path = ''
as $$
declare
  raw text;
  j jsonb;
begin
  if code is null or code !~ '^[A-Za-z0-9_-]+$' then
    return 'format';
  end if;
  if char_length(code) > 8000 then
    return 'too_big';
  end if;
  begin
    raw := convert_from(decode(translate(code, '-_', '+/') || repeat('=', (4 - char_length(code) % 4) % 4), 'base64'), 'UTF8');
  exception when others then
    return 'format';
  end;
  -- Plain ASCII with no spaces or escapes, and no string over 64 characters
  -- (strings found left to right, quote to quote: a long run of numbers
  -- between two keys, like a big piece's part numbers, isn't one).
  if raw ~ '[^!-~]' or strpos(raw, '\') > 0
     or exists (select 1 from regexp_matches(raw, '"([^"]*)"', 'g') s where char_length(s[1]) > 64) then
    return 'words';
  end if;
  -- Every number short, the way Flag Studio writes it.
  if exists (select 1 from regexp_matches(regexp_replace(raw, '"[^"]*"', '""', 'g'), '-?[0-9][-+.0-9eE]*', 'g') t
              where t[1] !~ '^-?(0|[1-9][0-9]{0,5})(\.[0-9]{1,4})?$') then
    return 'format';
  end if;
  begin
    j := raw::jsonb;
  exception when others then
    return 'format';
  end;
  if jsonb_typeof(j) <> 'object' then
    return 'format';
  end if;
  if j ? 'm' or j ? 'f' or (j ? 'n' and j -> 'n' <> '""'::jsonb) then
    return 'words';
  end if;
  if exists (select 1 from jsonb_object_keys(j) k where k not in ('n', 'b', 'p', 'o', 'r', 's', 'g')) then
    return 'format';
  end if;
  if jsonb_typeof(j -> 'b') is distinct from 'string' or private.explore_base(j ->> 'b') is not true then
    return 'base';
  end if;
  if (j ? 'p' and jsonb_typeof(j -> 'p') <> 'object') or (j ? 'o' and jsonb_typeof(j -> 'o') <> 'array')
     or (j ? 'r' and jsonb_typeof(j -> 'r') <> 'number') or (j ? 's' and jsonb_typeof(j -> 's') <> 'object')
     or (j ? 'g' and jsonb_typeof(j -> 'g') <> 'object') then
    return 'format';
  end if;
  if jsonb_array_length(coalesce(j -> 'o', '[]'::jsonb)) > 60 then
    return 'too_big';
  end if;
  if exists (select 1 from jsonb_array_elements(coalesce(j -> 'o', '[]'::jsonb)) e where jsonb_typeof(e) = 'array' and e -> 0 = '"image"'::jsonb) then
    return 'picture';
  end if;
  if exists (select 1 from jsonb_array_elements(coalesce(j -> 'o', '[]'::jsonb)) e where private.explore_layer(e) is not true) then
    return 'format';
  end if;
  if (j ? 'p' and private.explore_colours(j -> 'p', true) is not true)
     or (j ? 'r' and private.explore_number(j -> 'r', 0.5, 3, false) is not true)
     or (j ? 's' and private.explore_stripes(j -> 's') is not true)
     or (j ? 'g' and private.explore_bars(j ->> 'b', j -> 'g') is not true) then
    return 'format';
  end if;
  -- Last, once its shape is known to be a flag's (and so not deep): no key twice.
  if private.explore_keys_once(raw::json) is not true then
    return 'format';
  end if;
  -- Nothing recoloured, hidden or added, and the bars as drawn.
  if j ->> 'b' <> 'stripes'
     and not j ? 'g'
     and jsonb_array_length(coalesce(j -> 'o', '[]'::jsonb)) = 0
     and not exists (select 1 from jsonb_each(coalesce(j -> 'p', '{}'::jsonb)) e
                      where jsonb_typeof(e.value) = 'object' and e.value ?| array['f', 's', 'h']) then
    return 'untouched';
  end if;
  return null;
end;
$$;

revoke all on function private.explore_colour(jsonb, boolean) from public, anon, authenticated;
revoke all on function private.explore_number(jsonb, numeric, numeric, boolean) from public, anon, authenticated;
revoke all on function private.explore_flag(text) from public, anon, authenticated;
revoke all on function private.explore_base(text) from public, anon, authenticated;
revoke all on function private.explore_ids(jsonb, numeric, int) from public, anon, authenticated;
revoke all on function private.explore_colours(jsonb, boolean) from public, anon, authenticated;
revoke all on function private.explore_pattern(text) from public, anon, authenticated;
revoke all on function private.explore_options(text, jsonb) from public, anon, authenticated;
revoke all on function private.explore_layer(jsonb) from public, anon, authenticated;
revoke all on function private.explore_stripes(jsonb) from public, anon, authenticated;
revoke all on function private.explore_bars(text, jsonb) from public, anon, authenticated;
revoke all on function private.explore_keys_once(json) from public, anon, authenticated;
revoke all on function private.explore_design_problem(text) from public, anon, authenticated;

-- ── The tables ──────────────────────────────────────────────────────────────

create table if not exists public.explore_posts (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references auth.users (id) on delete cascade,
  -- A Flag Studio share code: no name, motto, nation facts or pictures.
  design      text not null,
  -- The Monday the week it was posted in starts (New York time).
  week        date not null,
  created_at  timestamptz not null default now(),
  likes       int not null default 0,
  reports     int not null default 0,
  -- Hidden by three reports (until the owner looks) or by the owner.
  hidden      boolean not null default false,
  -- Taken down by its author. It still uses that week.
  removed     boolean not null default false,
  -- When the owner last hid or showed it (null: not looked at yet).
  reviewed_at timestamptz,
  constraint explore_posts_one_a_week unique (user_id, week),
  constraint explore_posts_design_shape check (char_length(design) between 1 and 8000 and design ~ '^[A-Za-z0-9_-]+$'),
  constraint explore_posts_week_monday check (extract(isodow from week) = 1),
  constraint explore_posts_counts check (likes >= 0 and reports >= 0)
);

comment on table public.explore_posts is
  'Flags posted to Explore: one per player per week (Monday to Sunday, New York time). Read and written only through the explore functions.';

-- The three sorts: this week's most liked, all time most liked, newest.
create index if not exists explore_posts_week_top on public.explore_posts (week, likes desc, created_at desc, id desc) where not hidden and not removed;
create index if not exists explore_posts_all_top on public.explore_posts (likes desc, created_at desc, id desc) where not hidden and not removed;
create index if not exists explore_posts_newest on public.explore_posts (created_at desc, id desc) where not hidden and not removed;
-- The owner's list, and "is this exact flag up already".
create index if not exists explore_posts_reported on public.explore_posts (reports desc) where reports > 0 or hidden;
create index if not exists explore_posts_design on public.explore_posts (md5(design));

create table if not exists public.explore_likes (
  post_id    bigint not null references public.explore_posts (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

comment on table public.explore_likes is
  'Who liked which Explore flag. Read and written only through the explore functions.';

-- A player's likes today (the daily limit).
create index if not exists explore_likes_by_player on public.explore_likes (user_id, created_at);

create table if not exists public.explore_reports (
  post_id    bigint not null references public.explore_posts (id) on delete cascade,
  user_id    uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

comment on table public.explore_reports is
  'Who reported which Explore flag, kept so the owner can review it. Read and written only through the explore functions.';

create index if not exists explore_reports_by_player on public.explore_reports (user_id, created_at);

-- ── Keeping the rows honest ─────────────────────────────────────────────────

-- The server sets when a flag was posted and its week, and who posted what
-- never changes. The owner can set them for one edit (see the end of this file).
create or replace function private.explore_posts_before_write()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(current_setting('globalio.owner_edit', true), '') = 'on' then
    if tg_op = 'INSERT' and new.week is null then
      new.week := private.explore_week(new.created_at);
    end if;
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.created_at := now();
    new.week := private.explore_week(new.created_at);
    new.likes := 0;
    new.reports := 0;
    new.hidden := false;
    new.removed := false;
    new.reviewed_at := null;
  else
    new.user_id := old.user_id;
    new.design := old.design;
    new.week := old.week;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

-- Likes and reports keep their counts in step, whoever adds or removes them
-- (a deleted account's likes come off). Three reports since the owner last
-- looked hide a flag.
create or replace function private.explore_likes_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.explore_posts p set likes = p.likes + 1 where p.id = new.post_id;
  else
    update public.explore_posts p set likes = greatest(p.likes - 1, 0) where p.id = old.post_id;
  end if;
  return null;
end;
$$;

create or replace function private.explore_reports_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.explore_posts p
       set reports = p.reports + 1,
           hidden = p.hidden or (select count(*) from public.explore_reports r
                                  where r.post_id = p.id and r.created_at > coalesce(p.reviewed_at, '-infinity'::timestamptz)) >= 3
     where p.id = new.post_id;
  else
    update public.explore_posts p set reports = greatest(p.reports - 1, 0) where p.id = old.post_id;
  end if;
  return null;
end;
$$;

revoke all on function private.explore_posts_before_write() from public, anon, authenticated;
revoke all on function private.explore_likes_count() from public, anon, authenticated;
revoke all on function private.explore_reports_count() from public, anon, authenticated;

drop trigger if exists explore_posts_before_write on public.explore_posts;
create trigger explore_posts_before_write
  before insert or update on public.explore_posts
  for each row execute function private.explore_posts_before_write();

drop trigger if exists explore_likes_count on public.explore_likes;
create trigger explore_likes_count
  after insert or delete on public.explore_likes
  for each row execute function private.explore_likes_count();

drop trigger if exists explore_reports_count on public.explore_reports;
create trigger explore_reports_count
  after insert or delete on public.explore_reports
  for each row execute function private.explore_reports_count();

-- ── Row level security: a second lock ───────────────────────────────────────

alter table public.explore_posts enable row level security;
alter table public.explore_likes enable row level security;
alter table public.explore_reports enable row level security;

drop policy if exists "Players read their own posts" on public.explore_posts;
create policy "Players read their own posts"
  on public.explore_posts for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Players read their own likes" on public.explore_likes;
create policy "Players read their own likes"
  on public.explore_likes for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Players read their own reports" on public.explore_reports;
create policy "Players read their own reports"
  on public.explore_reports for select to authenticated
  using ((select auth.uid()) = user_id);

-- No grants at all: the explore functions are the only way in, so nobody sees
-- the raw rows (which hold account ids) or writes a count.
revoke all on table public.explore_posts from public, anon, authenticated;
revoke all on table public.explore_likes from public, anon, authenticated;
revoke all on table public.explore_reports from public, anon, authenticated;
do $$
begin
  execute format('revoke all on sequence %s from public, anon, authenticated', pg_get_serial_sequence('public.explore_posts', 'id'));
end;
$$;

-- ── Who may moderate ────────────────────────────────────────────────────────

-- The owner: the profile with the username "sean" (reserved, so nobody else
-- can claim it; the owner sets it with owner_edit, see the end of this file).
create or replace function private.is_explore_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles p where p.user_id = (select auth.uid()) and p.username_key = 'sean');
$$;

revoke all on function private.is_explore_admin() from public, anon, authenticated;

-- ── Posting ─────────────────────────────────────────────────────────────────

create or replace function private.post_flag(code text)
returns bigint
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  author public.profiles%rowtype;
  problem text;
  this_week date := private.explore_week(now());
  made bigint;
begin
  if me is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  select * into author from public.profiles p where p.user_id = me;
  if not found then
    raise exception 'needs_username' using errcode = 'P0001';
  end if;
  if author.hidden_by_owner then
    raise exception 'profile_hidden' using errcode = 'P0001';
  end if;
  problem := private.explore_design_problem(code);
  if problem is not null then
    raise exception 'bad_design: %', problem using errcode = 'P0001';
  end if;
  -- One post at a time from each player, so the weekly limit holds.
  perform pg_advisory_xact_lock(hashtextextended('globalio.explore.post:' || me::text, 0));
  if exists (select 1 from public.explore_posts p where p.user_id = me and p.week = this_week) then
    raise exception 'already_posted_this_week' using errcode = 'P0001',
      detail = to_char(private.explore_next_week(now()) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
  end if;
  -- The very same flag as one already up (a remix has to change something).
  if exists (select 1 from public.explore_posts p where md5(p.design) = md5(code) and p.design = code and not p.removed) then
    raise exception 'duplicate_design' using errcode = 'P0001';
  end if;
  insert into public.explore_posts (user_id, design, week) values (me, code, this_week) returning id into made;
  return made;
end;
$$;

-- ── Browsing ────────────────────────────────────────────────────────────────

create or replace function private.explore(sort text, page int)
returns table (id bigint, design text, username text, picture jsonb, badge text, likes int, created_at timestamptz, liked boolean, mine boolean, public_profile boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  me uuid := auth.uid();
  first_row int := 24 * least(greatest(coalesce(page, 0), 0), 400);
  this_week date := private.explore_week(now());
begin
  if sort = 'week' then
    return query
      select p.id, p.design, pr.username,
             case when pr.is_public then pr.picture end, case when pr.is_public then e.badge end,
             p.likes, p.created_at,
             me is not null and exists (select 1 from public.explore_likes l where l.post_id = p.id and l.user_id = me),
             me is not null and p.user_id = me,
             pr.is_public
        from public.explore_posts p
        join public.profiles pr on pr.user_id = p.user_id
        left join public.entitlements e on e.user_id = p.user_id
       where not p.hidden and not p.removed and not pr.hidden_by_owner and p.week = this_week
       order by p.likes desc, p.created_at desc, p.id desc
       limit 24 offset first_row;
  elsif sort = 'all' then
    return query
      select p.id, p.design, pr.username,
             case when pr.is_public then pr.picture end, case when pr.is_public then e.badge end,
             p.likes, p.created_at,
             me is not null and exists (select 1 from public.explore_likes l where l.post_id = p.id and l.user_id = me),
             me is not null and p.user_id = me,
             pr.is_public
        from public.explore_posts p
        join public.profiles pr on pr.user_id = p.user_id
        left join public.entitlements e on e.user_id = p.user_id
       where not p.hidden and not p.removed and not pr.hidden_by_owner
       order by p.likes desc, p.created_at desc, p.id desc
       limit 24 offset first_row;
  elsif sort = 'new' then
    return query
      select p.id, p.design, pr.username,
             case when pr.is_public then pr.picture end, case when pr.is_public then e.badge end,
             p.likes, p.created_at,
             me is not null and exists (select 1 from public.explore_likes l where l.post_id = p.id and l.user_id = me),
             me is not null and p.user_id = me,
             pr.is_public
        from public.explore_posts p
        join public.profiles pr on pr.user_id = p.user_id
        left join public.entitlements e on e.user_id = p.user_id
       where not p.hidden and not p.removed and not pr.hidden_by_owner
       order by p.created_at desc, p.id desc
       limit 24 offset first_row;
  else
    raise exception 'bad_sort' using errcode = '22023';
  end if;
end;
$$;

create or replace function private.my_explore()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
           'week', private.explore_week(now()),
           'can_post', not exists (select 1 from public.explore_posts p
                                    where p.user_id = (select auth.uid()) and p.week = private.explore_week(now())),
           'next_post_at', private.explore_next_week(now()),
           'posts', coalesce((
             select jsonb_agg(jsonb_build_object('id', x.id, 'design', x.design, 'week', x.week, 'created_at', x.created_at,
                                                 'likes', x.likes, 'hidden', x.hidden, 'removed', x.removed) order by x.created_at desc)
               from (select * from public.explore_posts p where p.user_id = (select auth.uid())
                      order by p.created_at desc limit 60) x), '[]'::jsonb))
   where (select auth.uid()) is not null;
$$;

-- ── Likes, reports and taking a flag down ───────────────────────────────────

-- The flag `post`, if it's on Explore for everyone to see.
create or replace function private.explore_visible(post bigint)
returns public.explore_posts
language sql
stable
security definer
set search_path = ''
as $$
  select p.* from public.explore_posts p
    join public.profiles pr on pr.user_id = p.user_id
   where p.id = post and not p.hidden and not p.removed and not pr.hidden_by_owner;
$$;

revoke all on function private.explore_visible(bigint) from public, anon, authenticated;

create or replace function private.like_flag(post bigint, liked boolean)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  target public.explore_posts;
  n int;
begin
  if me is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  if not coalesce(liked, false) then
    -- Unliking always works, even once a flag is hidden.
    delete from public.explore_likes l where l.post_id = post and l.user_id = me;
    select p.likes into n from public.explore_posts p where p.id = post;
    return coalesce(n, 0);
  end if;
  if exists (select 1 from public.profiles p where p.user_id = me and p.hidden_by_owner) then
    raise exception 'profile_hidden' using errcode = 'P0001';
  end if;
  target := private.explore_visible(post);
  if target.id is null then
    raise exception 'post_not_found' using errcode = 'P0001';
  end if;
  if target.user_id = me then
    raise exception 'own_post' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.explore_likes l where l.post_id = post and l.user_id = me) then
    if (select count(*) from public.explore_likes l where l.user_id = me and l.created_at > now() - interval '1 day') >= 200 then
      raise exception 'rate_limited: likes' using errcode = 'P0001';
    end if;
    insert into public.explore_likes (post_id, user_id) values (post, me) on conflict do nothing;
  end if;
  select p.likes into n from public.explore_posts p where p.id = post;
  return n;
end;
$$;

create or replace function private.report_flag(post bigint)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  target public.explore_posts;
begin
  if me is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  if exists (select 1 from public.profiles p where p.user_id = me and p.hidden_by_owner) then
    raise exception 'profile_hidden' using errcode = 'P0001';
  end if;
  target := private.explore_visible(post);
  if target.id is null then
    -- Hidden already (or gone): nothing more to do.
    if exists (select 1 from public.explore_posts p where p.id = post and not p.removed) then
      return 'reported';
    end if;
    raise exception 'post_not_found' using errcode = 'P0001';
  end if;
  if target.user_id = me then
    raise exception 'own_post' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.explore_reports r where r.post_id = post and r.user_id = me) then
    return 'reported';
  end if;
  if (select count(*) from public.explore_reports r where r.user_id = me and r.created_at > now() - interval '1 day') >= 20 then
    raise exception 'rate_limited: reports' using errcode = 'P0001';
  end if;
  insert into public.explore_reports (post_id, user_id) values (post, me) on conflict do nothing;
  return 'reported';
end;
$$;

create or replace function private.remove_flag(post bigint)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'Not signed in' using errcode = '42501';
  end if;
  update public.explore_posts p set removed = true where p.id = post and p.user_id = me;
  if not found then
    raise exception 'post_not_found' using errcode = 'P0001';
  end if;
  return 'removed';
end;
$$;

-- ── The owner's moderation ──────────────────────────────────────────────────

create or replace function private.moderate_flag(post bigint, hide boolean)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not private.is_explore_admin() then
    raise exception 'not_admin' using errcode = '42501';
  end if;
  update public.explore_posts p set hidden = coalesce(hide, true), reviewed_at = now() where p.id = post;
  if not found then
    raise exception 'post_not_found' using errcode = 'P0001';
  end if;
  return coalesce(hide, true);
end;
$$;

-- Reported and hidden flags, the ones waiting for a look first: hidden by
-- reports and not looked at yet, then the most new reports.
create or replace function private.explore_reported()
returns table (id bigint, design text, username text, likes int, reports int, new_reports int, hidden boolean, reviewed boolean, created_at timestamptz)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
begin
  if not private.is_explore_admin() then
    raise exception 'not_admin' using errcode = '42501';
  end if;
  return query
    select x.id, x.design, x.username, x.likes, x.reports, x.new_reports, x.hidden, x.reviewed, x.created_at
      from (select p.id, p.design, pr.username, p.likes, p.reports,
                   (select count(*)::int from public.explore_reports r
                     where r.post_id = p.id and r.created_at > coalesce(p.reviewed_at, '-infinity'::timestamptz)) as new_reports,
                   p.hidden, p.reviewed_at is not null as reviewed, p.created_at
              from public.explore_posts p
              left join public.profiles pr on pr.user_id = p.user_id
             where not p.removed and (p.reports > 0 or p.hidden)) x
     order by (x.hidden and not x.reviewed) desc, x.new_reports desc, x.reports desc, x.created_at desc
     limit 100;
end;
$$;

revoke all on function private.post_flag(text) from public, anon, authenticated;
revoke all on function private.explore(text, int) from public, anon, authenticated;
revoke all on function private.my_explore() from public, anon, authenticated;
revoke all on function private.like_flag(bigint, boolean) from public, anon, authenticated;
revoke all on function private.report_flag(bigint) from public, anon, authenticated;
revoke all on function private.remove_flag(bigint) from public, anon, authenticated;
revoke all on function private.moderate_flag(bigint, boolean) from public, anon, authenticated;
revoke all on function private.explore_reported() from public, anon, authenticated;
grant execute on function private.explore(text, int) to anon, authenticated;
grant execute on function private.post_flag(text) to authenticated;
grant execute on function private.my_explore() to authenticated;
grant execute on function private.like_flag(bigint, boolean) to authenticated;
grant execute on function private.report_flag(bigint) to authenticated;
grant execute on function private.remove_flag(bigint) to authenticated;
grant execute on function private.moderate_flag(bigint, boolean) to authenticated;
grant execute on function private.explore_reported() to authenticated;

-- ── What the app calls: thin wrappers in public ─────────────────────────────

create or replace function public.post_flag(design text)
returns bigint
language sql
volatile
security invoker
set search_path = ''
as $$
  select private.post_flag(design);
$$;

create or replace function public.explore(sort text, page int)
returns table (id bigint, design text, username text, picture jsonb, badge text, likes int, created_at timestamptz, liked boolean, mine boolean, public_profile boolean)
language sql
stable
security invoker
set search_path = ''
as $$
  select * from private.explore(sort, page);
$$;

create or replace function public.my_explore()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select private.my_explore();
$$;

create or replace function public.like_flag(post_id bigint, liked boolean)
returns int
language sql
volatile
security invoker
set search_path = ''
as $$
  select private.like_flag(post_id, liked);
$$;

create or replace function public.report_flag(post_id bigint)
returns text
language sql
volatile
security invoker
set search_path = ''
as $$
  select private.report_flag(post_id);
$$;

create or replace function public.remove_flag(post_id bigint)
returns text
language sql
volatile
security invoker
set search_path = ''
as $$
  select private.remove_flag(post_id);
$$;

create or replace function public.moderate_flag(post_id bigint, hide boolean)
returns boolean
language sql
volatile
security invoker
set search_path = ''
as $$
  select private.moderate_flag(post_id, hide);
$$;

create or replace function public.explore_reported()
returns table (id bigint, design text, username text, likes int, reports int, new_reports int, hidden boolean, reviewed boolean, created_at timestamptz)
language sql
stable
security invoker
set search_path = ''
as $$
  select * from private.explore_reported();
$$;

comment on function public.post_flag(text) is
  'Post this week''s flag to Explore (a Flag Studio share code with no name, motto or nation). One per player per week. Returns its id.';
comment on function public.explore(text, int) is
  'Explore, 24 flags a page: sort week (this week''s most liked), all (all time most liked) or new (newest). Never an account id or email.';
comment on function public.my_explore() is
  'The caller''s Explore flags, whether they can post this week, and when the next week starts.';
comment on function public.like_flag(bigint, boolean) is
  'Like (liked = true) or unlike an Explore flag. Not your own; 200 likes a day. Returns the new count.';
comment on function public.report_flag(bigint) is
  'Report an Explore flag. Three reports hide it until the owner looks. 20 reports a day.';
comment on function public.remove_flag(bigint) is
  'Take your own Explore flag down. It still uses its week.';
comment on function public.moderate_flag(bigint, boolean) is
  'The owner only: hide (true) or show (false) an Explore flag.';
comment on function public.explore_reported() is
  'The owner only: reported and hidden Explore flags, the ones waiting for a look first.';

revoke all on function public.post_flag(text) from public, anon, authenticated;
revoke all on function public.explore(text, int) from public, anon, authenticated;
revoke all on function public.my_explore() from public, anon, authenticated;
revoke all on function public.like_flag(bigint, boolean) from public, anon, authenticated;
revoke all on function public.report_flag(bigint) from public, anon, authenticated;
revoke all on function public.remove_flag(bigint) from public, anon, authenticated;
revoke all on function public.moderate_flag(bigint, boolean) from public, anon, authenticated;
revoke all on function public.explore_reported() from public, anon, authenticated;
grant execute on function public.explore(text, int) to anon, authenticated;
grant execute on function public.post_flag(text) to authenticated;
grant execute on function public.my_explore() to authenticated;
grant execute on function public.like_flag(bigint, boolean) to authenticated;
grant execute on function public.report_flag(bigint) to authenticated;
grant execute on function public.remove_flag(bigint) to authenticated;
grant execute on function public.moderate_flag(bigint, boolean) to authenticated;
grant execute on function public.explore_reported() to authenticated;

-- Tell the API about the new tables and functions now.
notify pgrst, 'reload schema';

-- ── For the owner, in the SQL editor ────────────────────────────────────────
--
-- Signed in as "sean", the app shows Hide and Unhide on every flag and a
-- Reported tab. The same by hand, by the flag's id (the number in the list
-- below, or in the app's flag sheet):
--
-- Hide a flag (it leaves Explore; its author still sees it, marked hidden):
--   update public.explore_posts set hidden = true, reviewed_at = now() where id = 123;
--
-- Show it again (three new reports would hide it again):
--   update public.explore_posts set hidden = false, reviewed_at = now() where id = 123;
--
-- Reported and hidden flags, with a link that opens each one in Flag Studio:
--   select p.id, pr.username, p.likes, p.reports, p.hidden, p.created_at,
--          'https://globalio.app/?play=flagstudio&design=' || p.design as open_it
--     from public.explore_posts p left join public.profiles pr on pr.user_id = p.user_id
--    where p.reports > 0 or p.hidden order by p.hidden desc, p.reports desc;
--
-- A player's flags:
--   select p.id, p.week, p.likes, p.reports, p.hidden, p.removed
--     from public.explore_posts p join public.profiles pr on pr.user_id = p.user_id
--    where pr.username_key = lower('TheirName') order by p.created_at desc;
--
-- Take every flag of a player off Explore: hide their profile (see the end of
-- supabase/profiles-setup.sql); their flags come back if you show it again.
--
-- Moderating in the app needs your profile's username to be "sean". It is a
-- reserved name, so claim it with the owner's escape hatch:
--   begin;
--   set local globalio.owner_edit = 'on';
--   update public.profiles set username = 'sean' where user_id = (select id from auth.users where email = 'sjoudrie@gmail.com');
--   commit;

-- ════════════════════════════════════════════════════════════════════════════
-- Check: the tables, their security, the eight functions, who moderates and
-- how posted flags are checked.
-- ════════════════════════════════════════════════════════════════════════════

select 1 as n, 'explore_posts' as object,
       'row level security ' || case when c.relrowsecurity then 'on' else 'OFF' end || ', '
       || (select count(*) from pg_policies p where p.schemaname = 'public' and p.tablename = 'explore_posts') || ' policy' as status
  from pg_class c join pg_namespace s on s.oid = c.relnamespace
 where s.nspname = 'public' and c.relname = 'explore_posts'
union all
select 2, 'likes and reports',
       case when (select bool_and(c.relrowsecurity) from pg_class c join pg_namespace s on s.oid = c.relnamespace
                   where s.nspname = 'public' and c.relname in ('explore_likes', 'explore_reports'))
            then 'row level security on' else 'row level security OFF (run the setup again)' end
union all
select 3, 'signed-out visitors',
       case when not has_function_privilege('anon', 'public.explore(text, integer)', 'execute') then 'CANNOT BROWSE (run the setup again)'
            when has_function_privilege('anon', 'public.post_flag(text)', 'execute')
              or has_function_privilege('anon', 'public.like_flag(bigint, boolean)', 'execute')
              or has_table_privilege('anon', 'public.explore_posts', 'select')
            then 'CAN POST OR LIKE (run the setup again)' else 'can browse, cannot post or like' end
union all
select 4, 'players',
       case when has_table_privilege('authenticated', 'public.explore_posts', 'select')
              or has_table_privilege('authenticated', 'public.explore_posts', 'insert')
              or has_table_privilege('authenticated', 'public.explore_likes', 'insert')
              or has_table_privilege('authenticated', 'public.explore_reports', 'insert')
            then 'CAN USE THE TABLES (run the setup again)' else 'only through the explore functions' end
union all
select 5, 'explore functions',
       (select count(*) from pg_proc p join pg_namespace s on s.oid = p.pronamespace
         where s.nspname = 'public'
           and p.proname in ('post_flag', 'explore', 'my_explore', 'like_flag', 'report_flag', 'remove_flag', 'moderate_flag', 'explore_reported')
           and has_function_privilege('authenticated', p.oid, 'execute'))
       || ' of 8 ready'
union all
select 6, 'moderation',
       case when exists (select 1 from public.profiles where username_key = 'sean') then 'your profile "sean" can moderate'
            else 'no profile called sean yet (see the end of the migration above)' end
union all
select 7, 'posted flags',
       case when to_regprocedure('private.explore_layer(jsonb)') is not null and to_regprocedure('private.explore_keys_once(json)') is not null
            then 'every layer checked' else 'OLD CHECK (run the setup again)' end
 order by n;
