-- Globalio Explore: check the security rules and the weekly limit. Changes nothing.
--
-- Run it after supabase/explore-setup.sql: Supabase dashboard → SQL Editor →
-- New query, paste all of this, Run. (Or: psql "$DATABASE_URL" -f supabase/explore-rls-check.sql)
--
-- Inside one transaction that ends in ROLLBACK, it makes throwaway players:
-- A (a public profile with a badge), B (a private profile), C (an account
-- with no username), D (a profile the owner hides), E (another public
-- profile) and S (the owner, username "sean"; if your own profile is called
-- sean, it is renamed for the length of the check, and the rollback puts it
-- back). It then acts as each of them, and as a signed-out visitor, the way
-- the app does (the `authenticated` or `anon` role, with the player's id in
-- request.jwt.claims). It checks the weeks (Monday to Sunday in New York,
-- across the clock changes and New Year), that nobody can read or write the
-- tables directly, one flag a week (a flag taken down still counts), that
-- flags carry no words and no pictures (every layer is checked all the way
-- down: no unknown keys or kinds, no keys written twice, no words in a
-- layer's options, colours or references), that a cross's thicker bars and a
-- flag from the Codex count as flags, the three sorts, likes (never your
-- own), reports (three hide a flag), the daily limits, the owner's
-- moderation, that a private profile's flag shows only its username, that
-- nothing returns an account id, and that deleting an account deletes its
-- flags, likes and reports. The ROLLBACK at the end undoes all of it.
--
-- Expected: every row says PASS, and the last row says "62 of 62 checks passed".

begin;

create temp table rls_check (n int primary key, test text not null, passed boolean not null, note text);
grant select, insert on rls_check to authenticated, anon;

-- Runs each of `stmts`, which must each be refused with one of `states`
-- (42501: not allowed; P0001: refused by an explore function, whose message
-- must then be `message`). PASS when they are; one working, or any other
-- error, is a FAIL (with the reason in the note).
create function pg_temp.refused(n int, test text, stmts text[], states text[], message text) returns void
language plpgsql as $$
declare
  stmt text;
  why text;
begin
  foreach stmt in array stmts loop
    begin
      execute stmt;
      why := coalesce(why, 'it was allowed: ' || left(stmt, 60));
    exception when others then
      if not (sqlstate = any (states) and (message is null or sqlerrm = message)) then
        why := coalesce(why, sqlstate || ': ' || sqlerrm);
      end if;
    end;
  end loop;
  insert into rls_check values (n, test, why is null, why);
end $$;
grant execute on function pg_temp.refused(int, text, text[], text[], text) to authenticated, anon;

-- The detail a refusal carries (post_flag puts the next week's start there).
create function pg_temp.detail_of(stmt text) returns text
language plpgsql as $$
declare d text;
begin
  execute stmt;
  return null;
exception when others then
  get stacked diagnostics d = pg_exception_detail;
  return d;
end $$;
grant execute on function pg_temp.detail_of(text) to authenticated, anon;

-- A share code from compact JSON, the way Flag Studio makes one (base64url).
create function pg_temp.code(j text) returns text
language sql immutable as $$
  select translate(rtrim(replace(encode(convert_to(j, 'UTF8'), 'base64'), E'\n', ''), '='), '+/', '-_');
$$;
grant execute on function pg_temp.code(text) to authenticated, anon;

-- Every page of a sort (24 a page), for checks that must not depend on how
-- many real flags are up.
create function pg_temp.all_of(sort text) returns table (pos bigint, id bigint, design text, username text, picture jsonb, badge text, likes int, liked boolean, mine boolean, public_profile boolean)
language sql as $$
  select row_number() over (), e.id, e.design, e.username, e.picture, e.badge, e.likes, e.liked, e.mine, e.public_profile
    from generate_series(0, 100) g, lateral public.explore(sort, g) e;
$$;
grant execute on function pg_temp.all_of(text) to authenticated, anon;

-- Flag ids by name, and results of calls that must happen in order.
create temp table ids (name text primary key, id bigint);
grant select, insert, update on ids to authenticated, anon;
create temp table got (name text primary key, value text);
grant select, insert on got to authenticated, anon;

insert into auth.users (id, aud, role, email)
values ('00000000-0000-4000-8000-0000000000a1', 'authenticated', 'authenticated', 'rls-check-a@example.invalid'),
       ('00000000-0000-4000-8000-0000000000b2', 'authenticated', 'authenticated', 'rls-check-b@example.invalid'),
       ('00000000-0000-4000-8000-0000000000c3', 'authenticated', 'authenticated', 'rls-check-c@example.invalid'),
       ('00000000-0000-4000-8000-0000000000d4', 'authenticated', 'authenticated', 'rls-check-d@example.invalid'),
       ('00000000-0000-4000-8000-0000000000e5', 'authenticated', 'authenticated', 'rls-check-e@example.invalid'),
       ('00000000-0000-4000-8000-0000000000f6', 'authenticated', 'authenticated', 'rls-check-s@example.invalid');
insert into public.entitlements (user_id, supporter, badge)
values ('00000000-0000-4000-8000-0000000000a1', false, 'Founding player'),
       ('00000000-0000-4000-8000-0000000000b2', false, 'Private badge');
set local globalio.owner_edit = 'on';
update public.profiles set username = 'rlscheck_realsean' where username_key = 'sean';
insert into public.profiles (user_id, username, is_public, picture)
values ('00000000-0000-4000-8000-0000000000a1', 'rlscheck_Alice', true, '{"kind": "flag", "code": "JP"}'),
       ('00000000-0000-4000-8000-0000000000b2', 'rlscheck_Bob', false, '{"kind": "flag", "code": "FR"}'),
       ('00000000-0000-4000-8000-0000000000d4', 'rlscheck_Dave', true, null),
       ('00000000-0000-4000-8000-0000000000e5', 'rlscheck_Erin', true, null),
       ('00000000-0000-4000-8000-0000000000f6', 'sean', true, null);
update public.profiles set hidden_by_owner = true where user_id = '00000000-0000-4000-8000-0000000000d4';
set local globalio.owner_edit = 'off';

-- ── The weeks: Monday to Sunday in New York ─────────────────────────────────

insert into rls_check select 1, 'A week starts on Monday at midnight in New York (Sunday night there is still last week)',
  private.explore_week('2026-11-30 04:59:59+00') = '2026-11-23' and private.explore_week('2026-11-30 05:00:00+00') = '2026-11-30'
  and private.explore_next_week('2026-11-29 12:00+00') = '2026-11-30 05:00+00', null;
insert into rls_check select 2, 'The weeks follow New York''s clock changes (March and November)',
  private.explore_week('2026-03-09 03:59:59+00') = '2026-03-02' and private.explore_week('2026-03-09 04:00:00+00') = '2026-03-09'
  and private.explore_next_week('2026-03-05 12:00+00') = '2026-03-09 04:00+00'
  and private.explore_next_week('2026-10-28 12:00+00') = '2026-11-02 05:00+00', null;
insert into rls_check select 3, 'A week runs across New Year',
  private.explore_week('2027-01-01 12:00+00') = '2026-12-28' and private.explore_week('2027-01-04 04:59+00') = '2026-12-28'
  and private.explore_week('2027-01-04 05:00+00') = '2027-01-04', null;

-- When this week ends, worked out here (the players can't call the helper).
insert into got select 'next week', private.explore_next_week(now());

-- ── As player A ─────────────────────────────────────────────────────────────
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000a1", "role": "authenticated"}', true);

select pg_temp.refused(4, 'A cannot read the posts table directly',
  array[$q$select 1 from public.explore_posts$q$], '{42501}', null);
select pg_temp.refused(5, 'A cannot write a post directly',
  array[$q$insert into public.explore_posts (user_id, design, week) values ('00000000-0000-4000-8000-0000000000a1', 'eyJiIjoibGF5b3V0Om5vcmRpYyJ9', '2026-11-23')$q$], '{42501}', null);
select pg_temp.refused(6, 'A cannot write a like or a report directly',
  array[$q$insert into public.explore_likes (post_id, user_id) values (1, '00000000-0000-4000-8000-0000000000a1')$q$], '{42501}', null);
select pg_temp.refused(7, 'A cannot call the private functions or helpers directly',
  array[$q$select private.explore_design_problem('x')$q$, $q$select private.is_explore_admin()$q$], '{42501}', null);

insert into ids select 'a', public.post_flag(pg_temp.code('{"n":"","b":"layout:nordic","p":{"0":{"f":"#1f6f6b"},"1":{"f":"#e3b23c"}},"o":[]}'));
insert into rls_check select 8, 'A posts a flag and gets its id', (select id from ids where name = 'a') > 0, null;

insert into rls_check select 9, 'A second flag the same week is refused, saying when the next week starts',
  pg_temp.detail_of($q$select public.post_flag(pg_temp.code('{"n":"","b":"layout:cross","p":{"0":{"f":"#000000"}},"o":[]}'))$q$)
    = to_char((select value from got where name = 'next week')::timestamptz at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), null;
select pg_temp.refused(10, '... with the error already_posted_this_week',
  array[$q$select public.post_flag(pg_temp.code('{"n":"","b":"layout:cross","p":{"0":{"f":"#000000"}},"o":[]}'))$q$], '{P0001}', 'already_posted_this_week');

select pg_temp.refused(11, 'A flag with a name is refused',
  array[$q$select public.post_flag(pg_temp.code('{"n":"Free Kingdom","b":"layout:cross","p":{"0":{"f":"#000000"}},"o":[]}'))$q$], '{P0001}', 'bad_design: words');
select pg_temp.refused(12, 'A flag with a motto or nation facts is refused',
  array[$q$select public.post_flag(pg_temp.code('{"n":"","b":"layout:cross","p":{"0":{"f":"#000000"}},"o":[],"m":"Unity"}'))$q$,
        $q$select public.post_flag(pg_temp.code('{"n":"","b":"layout:cross","p":{"0":{"f":"#000000"}},"o":[],"f":{"c":"Port"}}'))$q$], '{P0001}', 'bad_design: words');
select pg_temp.refused(13, 'Words hidden anywhere else in a flag are refused',
  array[$q$select public.post_flag(pg_temp.code('{"n":"","b":"layout:cross","p":{"0":{"f":"#000000"}},"o":[["emblem",500,333,300,0,"","hello there"]]}'))$q$], '{P0001}', 'bad_design: words');
select pg_temp.refused(14, 'A long string (words without spaces) is refused',
  array[$q$select public.post_flag(pg_temp.code('{"n":"","b":"layout:cross","p":{"0":{"f":"#000000"}},"o":[["emblem",500,333,300,0,"","' || repeat('x', 70) || '"]]}'))$q$], '{P0001}', 'bad_design: words');
select pg_temp.refused(15, 'A real flag exactly as it comes is refused',
  array[$q$select public.post_flag(pg_temp.code('{"n":"","b":"real:jp","p":{},"o":[]}'))$q$], '{P0001}', 'bad_design: untouched');
select pg_temp.refused(16, 'An uploaded picture is refused',
  array[$q$select public.post_flag(pg_temp.code('{"n":"","b":"real:jp","p":{},"o":[["image",500,333,300,0,""]]}'))$q$], '{P0001}', 'bad_design: picture');
select pg_temp.refused(17, 'Junk that isn''t a share code is refused',
  array[$q$select public.post_flag('not a code!')$q$, $q$select public.post_flag('aGVsbG8')$q$,
        $q$select public.post_flag(pg_temp.code('{"n":"","b":"layout:cross","x":1}'))$q$], '{P0001}', 'bad_design: format');
select pg_temp.refused(18, 'A base Flag Studio doesn''t know is refused',
  array[$q$select public.post_flag(pg_temp.code('{"n":"","b":"https://example.com/a.svg","p":{"0":{"f":"#000000"}},"o":[]}'))$q$], '{P0001}', 'bad_design: base');
select pg_temp.refused(19, 'A code over 8000 characters is refused',
  array[$q$select public.post_flag(repeat('A', 8001))$q$], '{P0001}', 'bad_design: too_big');

-- ── As player B (a private profile) ─────────────────────────────────────────
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000b2", "role": "authenticated"}', true);
insert into ids select 'b', public.post_flag(pg_temp.code('{"n":"","b":"layout:saltire","p":{"0":{"f":"#5c8a6b"}},"o":[]}'));
insert into rls_check select 20, 'B (a private profile) can post too', (select id from ids where name = 'b') > 0, null;

-- ── As player C (no username) ───────────────────────────────────────────────
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000c3", "role": "authenticated"}', true);
select pg_temp.refused(21, 'A player without a username cannot post',
  array[$q$select public.post_flag(pg_temp.code('{"n":"","b":"layout:disc","p":{"0":{"f":"#000000"}},"o":[]}'))$q$], '{P0001}', 'needs_username');
insert into rls_check select 22, 'C can like A''s flag (no username needed), and liking twice counts once',
  public.like_flag((select id from ids where name = 'a'), true) = 1 and public.like_flag((select id from ids where name = 'a'), true) = 1, null;

-- ── As player D (hidden by the owner) ───────────────────────────────────────
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000d4", "role": "authenticated"}', true);
select pg_temp.refused(23, 'A hidden profile cannot post or like',
  array[$q$select public.post_flag(pg_temp.code('{"n":"","b":"layout:disc","p":{"0":{"f":"#000000"}},"o":[]}'))$q$,
        $q$select public.like_flag((select id from ids where name = 'a'), true)$q$], '{P0001}', 'profile_hidden');

-- ── As player E ─────────────────────────────────────────────────────────────
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000e5", "role": "authenticated"}', true);
select pg_temp.refused(24, 'The very same flag as one already up is refused',
  array[$q$select public.post_flag(pg_temp.code('{"n":"","b":"layout:nordic","p":{"0":{"f":"#1f6f6b"},"1":{"f":"#e3b23c"}},"o":[]}'))$q$], '{P0001}', 'duplicate_design');
insert into ids select 'e', public.post_flag(pg_temp.code('{"n":"","b":"layout:nordic","p":{"0":{"f":"#1f6f6b"},"1":{"f":"#ffffff"}},"o":[]}'));
insert into rls_check select 25, 'E likes A''s flag: two likes', public.like_flag((select id from ids where name = 'a'), true) = 2, null;

-- ── The owner backdates a flag of B's to last week, with likes ──────────────
reset role;
set local globalio.owner_edit = 'on';
insert into public.explore_posts (user_id, design, created_at)
values ('00000000-0000-4000-8000-0000000000b2', pg_temp.code('{"n":"","b":"layout:canton","p":{"0":{"f":"#c8102e"}},"o":[]}'), now() - interval '8 days');
insert into ids select 'b_old', max(id) from public.explore_posts where user_id = '00000000-0000-4000-8000-0000000000b2';
insert into public.explore_posts (user_id, design, created_at)
values ('00000000-0000-4000-8000-0000000000d4', pg_temp.code('{"n":"","b":"layout:canton","p":{"0":{"f":"#123456"}},"o":[]}'), now());
insert into ids select 'd', max(id) from public.explore_posts where user_id = '00000000-0000-4000-8000-0000000000d4';
set local globalio.owner_edit = 'off';
insert into public.explore_likes (post_id, user_id)
select (select id from ids where name = 'b_old'), u from unnest(array['00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-0000000000c3', '00000000-0000-4000-8000-0000000000e5']::uuid[]) u;

-- ── As player A: the sorts ──────────────────────────────────────────────────
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000a1", "role": "authenticated"}', true);

insert into rls_check select 26, 'This week: A (2 likes), then E and B (none, newest first); last week''s flag isn''t in it',
  array_agg(username order by pos) = array['rlscheck_Alice', 'rlscheck_Erin', 'rlscheck_Bob'], null
  from pg_temp.all_of('week') where username like 'rlscheck%';
insert into rls_check select 27, 'All time: B''s flag from last week (3 likes) leads, then A''s',
  (array_agg(id order by pos))[1:2] = array[(select id from ids where name = 'b_old'), (select id from ids where name = 'a')], null
  from pg_temp.all_of('all') where username like 'rlscheck%';
insert into rls_check select 28, 'Newest first',
  array_agg(username order by pos) = array['rlscheck_Erin', 'rlscheck_Bob', 'rlscheck_Alice', 'rlscheck_Bob'], null
  from pg_temp.all_of('new') where username like 'rlscheck%';
insert into rls_check select 29, 'A sees their own flag as mine, with their picture and badge',
  count(*) = 1 and coalesce(bool_and(mine and not liked and picture ->> 'code' = 'JP' and badge = 'Founding player' and public_profile and likes = 2), false), null
  from pg_temp.all_of('new') where id = (select id from ids where name = 'a');
insert into rls_check select 30, 'A private profile''s flag shows its username only: no picture, no badge, no profile link',
  count(*) = 2 and coalesce(bool_and(username = 'rlscheck_Bob' and picture is null and badge is null and not public_profile and not mine), false), null
  from pg_temp.all_of('new') where id in (select id from ids where name in ('b', 'b_old'));
insert into rls_check select 31, 'A flag from a profile the owner hid is never shown',
  not exists (select 1 from pg_temp.all_of('new') where id = (select id from ids where name = 'd') or username = 'rlscheck_Dave'), null;
insert into rls_check select 32, 'A liked B''s old flag: liked is true for A only on that one',
  coalesce(bool_and(liked = (id = (select id from ids where name = 'b_old'))), false), null
  from pg_temp.all_of('all') where username like 'rlscheck%';
select pg_temp.refused(33, 'A cannot like their own flag',
  array[$q$select public.like_flag((select id from ids where name = 'a'), true)$q$], '{P0001}', 'own_post');
select pg_temp.refused(34, 'A cannot report their own flag',
  array[$q$select public.report_flag((select id from ids where name = 'a'))$q$], '{P0001}', 'own_post');
insert into got select 'unliked', public.like_flag((select id from ids where name = 'b_old'), false);
insert into got select 'liked again', public.like_flag((select id from ids where name = 'b_old'), true);
insert into rls_check select 35, 'Unliking takes the like off (and liking again puts it back)',
  (select value from got where name = 'unliked') = '2' and (select value from got where name = 'liked again') = '3', null;
select pg_temp.refused(36, 'A cannot take down someone else''s flag',
  array[$q$select public.remove_flag((select id from ids where name = 'e'))$q$], '{P0001}', 'post_not_found');
select pg_temp.refused(37, 'A player who isn''t the owner cannot moderate or see the reported list',
  array[$q$select public.moderate_flag((select id from ids where name = 'e'), true)$q$, $q$select id from public.explore_reported()$q$], '{42501}', 'not_admin');

-- ── Reports: three hide a flag ──────────────────────────────────────────────
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000c3", "role": "authenticated"}', true);
insert into got select 'report 1', public.report_flag((select id from ids where name = 'a'));
insert into got select 'report 2', public.report_flag((select id from ids where name = 'a'));
insert into rls_check select 38, 'C reports A''s flag; reporting again counts once, and one report hides nothing',
  (select count(*) from got where name like 'report _' and value = 'reported') = 2
  and exists (select 1 from pg_temp.all_of('new') where id = (select id from ids where name = 'a')), null;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000e5", "role": "authenticated"}', true);
select public.report_flag((select id from ids where name = 'a'));
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000b2", "role": "authenticated"}', true);
select public.report_flag((select id from ids where name = 'a'));
insert into rls_check select 39, 'Three reports hide the flag from everyone',
  not exists (select 1 from pg_temp.all_of('new') where id = (select id from ids where name = 'a')), null;
select pg_temp.refused(40, 'A hidden flag can''t be liked',
  array[$q$select public.like_flag((select id from ids where name = 'a'), true)$q$], '{P0001}', 'post_not_found');

-- ── Taking a flag down ──────────────────────────────────────────────────────
insert into got select 'removed', public.remove_flag((select id from ids where name = 'b'));
insert into rls_check select 41, 'B takes their flag down: it leaves Explore',
  (select value from got where name = 'removed') = 'removed'
  and not exists (select 1 from pg_temp.all_of('new') where id = (select id from ids where name = 'b')), null;
select pg_temp.refused(42, 'A flag taken down still uses its week',
  array[$q$select public.post_flag(pg_temp.code('{"n":"","b":"layout:disc","p":{"0":{"f":"#000000"}},"o":[]}'))$q$], '{P0001}', 'already_posted_this_week');

-- ── As player A: my flags ───────────────────────────────────────────────────
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000a1", "role": "authenticated"}', true);
insert into rls_check select 43, 'A sees their own hidden flag in my_explore, can''t post again, and when the next week starts',
  (m ->> 'can_post')::boolean = false and (m ->> 'next_post_at')::timestamptz = (select value from got where name = 'next week')::timestamptz
  and jsonb_array_length(m -> 'posts') = 1 and (m -> 'posts' -> 0 ->> 'hidden')::boolean
  and (m -> 'posts' -> 0 ->> 'id')::bigint = (select id from ids where name = 'a'), null
  from (select public.my_explore() as m) x;

-- ── The daily limits ────────────────────────────────────────────────────────
reset role;
create temp table extra_users as select gen_random_uuid() as id from generate_series(1, 200);
insert into auth.users (id, aud, role, email) select id, 'authenticated', 'authenticated', id || '@example.invalid' from extra_users;
insert into public.explore_posts (user_id, design) select id, pg_temp.code('{"n":"","b":"layout:disc","p":{"0":{"f":"#000000"}},"o":[]}') from extra_users;
insert into public.explore_likes (post_id, user_id)
select p.id, '00000000-0000-4000-8000-0000000000c3' from public.explore_posts p where p.user_id in (select id from extra_users);
insert into public.explore_reports (post_id, user_id)
select p.id, '00000000-0000-4000-8000-0000000000c3' from public.explore_posts p where p.user_id in (select id from extra_users) limit 18;

set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000c3", "role": "authenticated"}', true);
select pg_temp.refused(44, 'More than 200 likes in a day are refused',
  array[$q$select public.like_flag((select id from ids where name = 'e'), true)$q$], '{P0001}', 'rate_limited: likes');
-- C's 20th report today goes through; the 21st doesn't.
select public.report_flag((select id from ids where name = 'e'));
select pg_temp.refused(45, 'More than 20 reports in a day are refused',
  array[$q$select public.report_flag((select id from ids where name = 'b_old'))$q$], '{P0001}', 'rate_limited: reports');

-- ── As the owner (sean) ─────────────────────────────────────────────────────
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000f6", "role": "authenticated"}', true);
insert into rls_check select 46, 'The owner sees A''s flag before E''s in the reported list: hidden, 3 reports, not looked at',
  (select array_agg(id order by pos) from (select r.id, row_number() over () as pos from public.explore_reported() r) x
    where id in (select id from ids where name in ('a', 'e'))) = array[(select id from ids where name = 'a'), (select id from ids where name = 'e')]
  and exists (select 1 from public.explore_reported() r where r.id = (select id from ids where name = 'a') and r.hidden and not r.reviewed and r.reports = 3 and r.new_reports = 3), null;
insert into got select 'shown', public.moderate_flag((select id from ids where name = 'a'), false);
insert into rls_check select 47, 'The owner shows A''s flag again: it is back on Explore',
  (select value from got where name = 'shown') = 'false'
  and exists (select 1 from pg_temp.all_of('new') where id = (select id from ids where name = 'a')), null;
insert into got select 'reported after review', public.report_flag((select id from ids where name = 'a'));
insert into rls_check select 48, 'Once the owner has looked, one more report doesn''t hide it again',
  (select value from got where name = 'reported after review') = 'reported'
  and exists (select 1 from pg_temp.all_of('new') where id = (select id from ids where name = 'a')), null;
insert into got select 'hidden', public.moderate_flag((select id from ids where name = 'e'), true);
insert into rls_check select 49, 'The owner hides E''s flag: it leaves Explore',
  (select value from got where name = 'hidden') = 'true'
  and not exists (select 1 from pg_temp.all_of('new') where id = (select id from ids where name = 'e')), null;

-- ── As a signed-out visitor (the publishable key alone) ─────────────────────
set local role anon;
select set_config('request.jwt.claims', '{"role": "anon"}', true);
insert into rls_check select 50, 'Visitors can browse (nothing liked, nothing theirs), and no row holds an account id or email',
  count(*) >= 2 and coalesce(bool_and(not liked and not mine), false)
  and not exists (select 1 from public.explore('new', 0) e
                   where to_jsonb(e) ?| array['user_id', 'email', 'hidden', 'removed', 'reports']
                      or to_jsonb(e)::text like '%-8000-%' or to_jsonb(e)::text like '%@example.invalid%'), null
  from pg_temp.all_of('new') where username like 'rlscheck%';
select pg_temp.refused(51, 'Visitors cannot post, like, report, take down, read their flags or read the tables',
  array[$q$select public.post_flag('x')$q$, $q$select public.like_flag(1, true)$q$, $q$select public.report_flag(1)$q$,
        $q$select public.remove_flag(1)$q$, $q$select public.my_explore()$q$, $q$select 1 from public.explore_posts$q$,
        $q$select 1 from public.explore_likes$q$], '{42501}', null);

-- ── Deleting accounts ───────────────────────────────────────────────────────
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000c3", "role": "authenticated"}', true);
select public.delete_account();
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000e5", "role": "authenticated"}', true);
select public.delete_account();
reset role;
insert into rls_check select 52, 'Deleting an account deletes its flags, likes and reports, and the counts follow',
  not exists (select 1 from public.explore_posts where user_id in ('00000000-0000-4000-8000-0000000000c3', '00000000-0000-4000-8000-0000000000e5'))
  and not exists (select 1 from public.explore_likes where user_id in ('00000000-0000-4000-8000-0000000000c3', '00000000-0000-4000-8000-0000000000e5'))
  and not exists (select 1 from public.explore_reports where user_id in ('00000000-0000-4000-8000-0000000000c3', '00000000-0000-4000-8000-0000000000e5'))
  and (select likes from public.explore_posts where id = (select id from ids where name = 'a')) = 0
  and (select likes from public.explore_posts where id = (select id from ids where name = 'b_old')) = 1
  and (select reports from public.explore_posts where id = (select id from ids where name = 'a')) = 2, null;

-- ── What a flag can hold (the check post_flag makes, called directly) ───────
insert into rls_check select 53, 'Bars made thicker or thinner count as a change; they hold two numbers and nothing else',
  private.explore_design_problem(pg_temp.code('{"n":"","b":"layout:nordic","p":{},"o":[],"g":{"w":0.3,"x":0.45}}')) is null
  and private.explore_design_problem(pg_temp.code('{"n":"","b":"layout:saltire","p":{},"o":[],"g":{"w":0.08}}')) is null
  and private.explore_design_problem(pg_temp.code('{"n":"","b":"layout:nordic","p":{},"o":[]}')) = 'untouched'
  and private.explore_design_problem(pg_temp.code('{"n":"","b":"layout:nordic","p":{},"o":[],"g":{"w":"thick"}}')) = 'format'
  and private.explore_design_problem(pg_temp.code('{"n":"","b":"layout:nordic","p":{},"o":[],"g":{"y":1}}')) = 'format'
  and private.explore_design_problem(pg_temp.code('{"n":"","b":"layout:nordic","p":{},"o":[],"g":{}}')) = 'format'
  and private.explore_design_problem(pg_temp.code('{"n":"","b":"layout:nordic","p":{},"o":[],"g":[0.3]}')) = 'format', null;
insert into rls_check select 54, 'A flag from the Codex (flag:cf-…, flag:wm-…, flag:ct-…) can be posted once changed, never as it comes',
  private.explore_design_problem(pg_temp.code('{"n":"","b":"flag:cf-0123456789abcdef","p":{"0":{"f":"#000000"}},"o":[]}')) is null
  and private.explore_design_problem(pg_temp.code('{"n":"","b":"flag:wm-0123456789ab","p":{},"o":[["star5",500,333,200,0,"#ffffff"]]}')) is null
  and private.explore_design_problem(pg_temp.code('{"n":"","b":"flag:ct-0123456789ab","p":{},"o":[]}')) = 'untouched', null;
insert into rls_check select 55, 'A flag in the corner (Australia''s Union Jack, any flag) can be posted, with its box, colours and edge line',
  private.explore_design_problem(pg_temp.code('{"n":"","b":"layout:plain","p":{},"o":[["canton",250,167,500,0,"","real:gb",{"cr":1.497}]]}')) is null
  and private.explore_design_problem(pg_temp.code('{"n":"","b":"real:au","p":{},"o":[["canton",600,300,400,15,"#ffffff","flag:cf-0123456789abcdef",{"fx":1,"sw":1.2,"cr":1.5038,"q":{"1":{"f":"#007a3d"}}}]]}')) is null, null;

-- ── Every layer checked, all the way down ───────────────────────────────────
-- (The app checks the same before posting: designProblem in src/account/explore.ts.)
-- What the check says about a flag written as JSON: 'ok' when it can be posted.
create function pg_temp.says(j text) returns text
language sql as $$
  select coalesce(private.explore_design_problem(pg_temp.code(j)), 'ok');
$$;

insert into rls_check select 56, 'A flag with every kind of layer can be posted: symbols with every option, an emblem, a coat of arms with parts hidden and recoloured, a star pattern, a piece lifted out, a flag in the corner',
  pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#1f6f6b"},"1":{"f":"#e3b23c","s":"#000000"},"2":{"h":1},"3":{"f":"#ffffff","x":1},"x":[[4,9],12]},"o":[["star5",139,139,150,0,"#fffcf4"],["crescent",500,333,300,45,"#FCD116",{"h":1,"lk":1,"l":6,"fx":1,"fy":1,"sw":1.5,"sh":0.5}],["emblem",500,333,300,0,"","mx"],["arms",500,333,400,0,"","ad",{"x":["cows","frame"],"c":{"cows":"05f"},"a":{"d52b1e":"0a0"}}],["pattern",222,167,250,0,"#e3b23c","ring.12.5"],["piece",500,357,437,0,"","real:al",{"k":[[1,2],3,714,500,357,437,408,436.2,1],"q":{"1":{"f":"#000000"}}}],["canton",250,167,500,0,"#ffffff","real:gb",{"cr":1.497,"q":{"1":{"f":"#007a3d"}}}]],"r":1.5,"g":{"w":0.25,"x":0.4}}') = 'ok', null;
insert into rls_check select 57, 'A piece lifted out of a real flag with a long list of shapes can be posted (numbers are not words)',
  pg_temp.says('{"n":"","b":"real:br","p":{"x":[3,6,9,12,15,18,21,24,27,30,33,36,39,42,45,48,51,54,57,60,63,66,69,72,75,78,81,84,87,90,93,96,99,102,105,108,111,114,117,120,123,126,129,132,135,138,141,144,147,150,153,156,159]},"o":[["piece",500,350,400,0,"","real:br",{"k":[[3,6,9,12,15,18,21,24,27,30,33,36,39,42,45,48,51,54,57,60,63,66,69,72,75,78,81,84,87,90,93,96,99,102,105,108,111,114,117,120,123,126,129,132,135,138,141,144,147,150,153,156,159],300,714,500,350,400,400,300]}]]}') = 'ok', null;
insert into rls_check select 58, 'Words hidden inside a layer are refused: in its options, a coat of arms'' edits, a piece''s colours, its colour or its reference',
  pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[["star5",500,333,300,0,"#ffffff",{"msg":"hello"}]]}') = 'format'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[["arms",500,333,400,0,"","ad",{"x":["Hello"]}]]}') = 'format'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[["arms",500,333,400,0,"","ad",{"c":{"cows":"hello"}}]]}') = 'format'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[["piece",500,357,437,0,"","real:al",{"k":[[1,2],3,714,500,357,437,408,436.2],"q":{"1":{"f":"hello"}}}]]}') = 'format'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[["star5",500,333,300,0,"#ffffffhello"]]}') = 'format'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[["emblem",500,333,300,0,"","helloworld"]]}') = 'format'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[["pattern",500,333,300,0,"#ffffff","ring.12.5.hello"]]}') = 'format'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[["canton",250,167,500,0,"","flag:hello-there-xx",{"cr":1.5}]]}') = 'format'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[["arms",500,333,400,0,"","ad",{"x":["hello world"]}]]}') = 'words', null;
insert into rls_check select 59, 'A key written twice is refused (the database would keep the last; the code still holds the first)',
  pg_temp.says('{"n":"hello","n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[]}') = 'format'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"hello-there","f":"#000000"}},"o":[]}') = 'format', null;
insert into rls_check select 60, 'Unknown kinds and keys, wrong types, nested objects, and numbers out of range or written oddly are refused',
  pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[["hello",500,333,300,0,"#ffffff"]]}') = 'format'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[{"kind":"star5"}]}') = 'format'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[["star5","500",333,300,0,"#ffffff"]]}') = 'format'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[["star5",1e3,333,300,0,"#ffffff"]]}') = 'format'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[["star5",500,333,50000,0,"#ffffff"]]}') = 'format'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{"0":{"f":"#000000"}},"o":[["star5",500,333,300,0,"#ffffff",{"h":{"x":"hello"}}]]}') = 'format'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{"hello":{"f":"#000000"}},"o":[]}') = 'format'
  and pg_temp.says('{"n":"","b":"stripes","p":{},"o":[],"s":{"d":"h","w":[1,1],"t":"hello"}}') = 'format', null;
insert into rls_check select 61, 'Up to 60 layers; more is too big',
  pg_temp.says('{"n":"","b":"layout:nordic","p":{},"o":[' || (select string_agg('["disc",1,1,1,0,"#ffffff"]', ',') from generate_series(1, 60)) || ']}') = 'ok'
  and pg_temp.says('{"n":"","b":"layout:nordic","p":{},"o":[' || (select string_agg('["disc",1,1,1,0,"#ffffff"]', ',') from generate_series(1, 61)) || ']}') = 'too_big', null;
insert into rls_check select 62, 'A base Flag Studio doesn''t make (a layout it hasn''t, words for a flag) is refused',
  pg_temp.says('{"n":"","b":"layout:hello-world","p":{"0":{"f":"#000000"}},"o":[]}') = 'base'
  and pg_temp.says('{"n":"","b":"flag:hello-world-x","p":{"0":{"f":"#000000"}},"o":[]}') = 'base'
  and pg_temp.says('{"n":"","b":"real:FR","p":{"0":{"f":"#000000"}},"o":[]}') = 'base', null;

select n, test, case when passed then 'PASS' else 'FAIL' end as result, note from rls_check
union all
select 99, count(*) filter (where passed) || ' of ' || count(*) || ' checks passed',
       case when bool_and(passed) then 'PASS' else 'FAIL' end, null from rls_check
order by n;

rollback;
