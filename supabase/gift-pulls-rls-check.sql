-- Globalio gift pulls: check the security rules and the counting. Changes nothing.
--
-- Run it after supabase/gift-pulls-setup.sql: Supabase dashboard → SQL Editor →
-- New query, paste all of this, Run. (Or: psql "$DATABASE_URL" -f supabase/gift-pulls-rls-check.sql)
--
-- Inside one transaction that ends in ROLLBACK, it makes throwaway players:
-- A (a Supporter with a badge and a username), B (a username and no
-- entitlements row yet), C (an account with no username) and S (the owner,
-- username "sean"; if your own profile is called sean, it is renamed for the
-- length of the check, and the rollback puts it back). It then acts as each
-- of them, and as a signed-out visitor, the way the app does (the
-- `authenticated` or `anon` role, with the player's id in request.jwt.claims).
-- It checks that players read only their own pulls and can't change them by
-- hand, that only the owner gives pulls (1 to 100 at a time, by username in
-- any case, 1000 at most, Supporter and badge left as they were), that pulls
-- are used one at a time down to none and never below, that signed-out
-- visitors can do nothing, and that deleting an account deletes its pulls.
-- The ROLLBACK at the end undoes all of it.
--
-- Expected: every row says PASS, and the last row says "22 of 22 checks passed".

begin;

create temp table rls_check (n int primary key, test text not null, passed boolean not null, note text);
grant select, insert on rls_check to authenticated, anon;

-- Runs each of `stmts`, which must each be refused with one of `states`
-- (42501: not allowed; P0001: refused by a gift function; 23514: outside the
-- 0 to 1000 limit), and with `message` when it isn't null. PASS when they
-- are; one working, or any other error, is a FAIL (with the reason in the note).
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

-- Results of calls that must happen in order.
create temp table got (name text primary key, value text);
grant select, insert on got to authenticated, anon;

insert into auth.users (id, aud, role, email)
values ('00000000-0000-4000-8000-0000000000a1', 'authenticated', 'authenticated', 'rls-check-a@example.invalid'),
       ('00000000-0000-4000-8000-0000000000b2', 'authenticated', 'authenticated', 'rls-check-b@example.invalid'),
       ('00000000-0000-4000-8000-0000000000c3', 'authenticated', 'authenticated', 'rls-check-c@example.invalid'),
       ('00000000-0000-4000-8000-0000000000f6', 'authenticated', 'authenticated', 'rls-check-s@example.invalid');
insert into public.entitlements (user_id, supporter, badge)
values ('00000000-0000-4000-8000-0000000000a1', true, 'Founding player');
set local globalio.owner_edit = 'on';
update public.profiles set username = 'rlscheck_realsean' where username_key = 'sean';
insert into public.profiles (user_id, username, is_public)
values ('00000000-0000-4000-8000-0000000000a1', 'rlscheck_Alice', true),
       ('00000000-0000-4000-8000-0000000000b2', 'rlscheck_Bob', false),
       ('00000000-0000-4000-8000-0000000000f6', 'sean', true);
set local globalio.owner_edit = 'off';

-- ── The count ───────────────────────────────────────────────────────────────

insert into rls_check select 1, 'gacha_pulls is a whole number, never empty, 0 to start',
  (select gacha_pulls from public.entitlements where user_id = '00000000-0000-4000-8000-0000000000a1') = 0
  and exists (select 1 from information_schema.columns
               where table_schema = 'public' and table_name = 'entitlements' and column_name = 'gacha_pulls'
                 and data_type = 'integer' and is_nullable = 'NO' and column_default = '0'), null;
select pg_temp.refused(2, 'The count can''t go below 0 or above 1000, even by hand in the SQL editor',
  array[$q$update public.entitlements set gacha_pulls = -1 where user_id = '00000000-0000-4000-8000-0000000000a1'$q$,
        $q$update public.entitlements set gacha_pulls = 1001 where user_id = '00000000-0000-4000-8000-0000000000a1'$q$],
  '{23514}', null);
insert into rls_check select 3, 'The functions are security definer in private with an empty search_path, behind thin security invoker wrappers in public',
  (select count(*) = 3 and bool_and(p.prosecdef and p.proconfig @> array['search_path=""'])
     from pg_proc p join pg_namespace s on s.oid = p.pronamespace
    where s.nspname = 'private' and p.proname in ('is_owner', 'use_gacha_pull', 'give_gacha_pulls'))
  and (select count(*) = 2 and bool_and(not p.prosecdef and p.proconfig @> array['search_path=""'])
     from pg_proc p join pg_namespace s on s.oid = p.pronamespace
    where s.nspname = 'public' and p.proname in ('use_gacha_pull', 'give_gacha_pulls')), null;

-- ── A player (A) ────────────────────────────────────────────────────────────
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000a1", "role": "authenticated"}', true);

insert into rls_check select 4, 'A reads their own gift pulls (0) and nobody else''s entitlements',
  (select count(*) from public.entitlements) = 1
  and (select gacha_pulls from public.entitlements where user_id = '00000000-0000-4000-8000-0000000000a1') = 0, null;
select pg_temp.refused(5, 'A cannot change gift pulls by hand: no update, insert or delete',
  array[$q$update public.entitlements set gacha_pulls = 100 where user_id = '00000000-0000-4000-8000-0000000000a1'$q$,
        $q$insert into public.entitlements (user_id, gacha_pulls) values ('00000000-0000-4000-8000-0000000000c3', 5)$q$,
        $q$delete from public.entitlements where user_id = '00000000-0000-4000-8000-0000000000a1'$q$],
  '{42501}', null);
select pg_temp.refused(6, 'A cannot give pulls, to themselves or anyone (not_owner)',
  array[$q$select public.give_gacha_pulls('rlscheck_Alice', 5)$q$, $q$select public.give_gacha_pulls('rlscheck_Bob', 1)$q$,
        $q$select private.give_gacha_pulls('rlscheck_Alice', 100)$q$],
  '{42501}', 'not_owner');
select pg_temp.refused(7, 'The owner check is not callable from the app',
  array[$q$select private.is_owner()$q$], '{42501}', null);
select pg_temp.refused(8, 'With no gift pulls, A''s pull is refused (no_gift_pulls)',
  array[$q$select public.use_gacha_pull()$q$], '{P0001}', 'no_gift_pulls');

-- An account with no username and no entitlements row (C).
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000c3", "role": "authenticated"}', true);
select pg_temp.refused(9, 'An account with no entitlements row has no gift pulls either',
  array[$q$select public.use_gacha_pull()$q$], '{P0001}', 'no_gift_pulls');

-- Signed in, but no player id: nobody to take a pull from.
select set_config('request.jwt.claims', '{"role": "authenticated"}', true);
select pg_temp.refused(10, 'No player id: use_gacha_pull() refuses (Not signed in)',
  array[$q$select public.use_gacha_pull()$q$], '{42501}', 'Not signed in');
select pg_temp.refused(11, 'No player id: give_gacha_pulls() refuses (not_owner)',
  array[$q$select public.give_gacha_pulls('rlscheck_Alice', 5)$q$], '{42501}', 'not_owner');

-- ── The owner (S) ───────────────────────────────────────────────────────────
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000f6", "role": "authenticated"}', true);

insert into got select 'give_a', public.give_gacha_pulls('rlscheck_Alice', 5)::text;
insert into got select 'give_a_again', public.give_gacha_pulls('RLSCHECK_alice', 1)::text;
insert into got select 'give_b', public.give_gacha_pulls('  rlscheck_bob ', 3)::text;
insert into rls_check select 12, 'The owner gives by username in any case: A gets 5, then 1 more makes 6; B gets 3',
  (select value from got where name = 'give_a') = '5' and (select value from got where name = 'give_a_again') = '6'
  and (select value from got where name = 'give_b') = '3', null;
select pg_temp.refused(13, 'Nobody by that name: player_not_found (and nothing is made)',
  array[$q$select public.give_gacha_pulls('rlscheck_nobody', 5)$q$, $q$select public.give_gacha_pulls('', 5)$q$,
        $q$select public.give_gacha_pulls(null, 5)$q$, $q$select public.give_gacha_pulls('rls-check-a@example.invalid', 5)$q$],
  '{P0001}', 'player_not_found');
select pg_temp.refused(14, '1 to 100 pulls at a time: 0, 101, -5 and none are refused (bad_pulls)',
  array[$q$select public.give_gacha_pulls('rlscheck_Alice', 0)$q$, $q$select public.give_gacha_pulls('rlscheck_Alice', 101)$q$,
        $q$select public.give_gacha_pulls('rlscheck_Alice', -5)$q$, $q$select public.give_gacha_pulls('rlscheck_Alice', null)$q$],
  '{P0001}', 'bad_pulls');
insert into rls_check select 15, 'The owner can''t read other players'' entitlements through the table either',
  (select count(*) from public.entitlements) = 0, null;
reset role;

insert into rls_check select 16, 'Giving made B a row (not a Supporter, no badge) and left A''s Supporter and badge as they were',
  exists (select 1 from public.entitlements where user_id = '00000000-0000-4000-8000-0000000000b2' and gacha_pulls = 3 and not supporter and badge is null)
  and exists (select 1 from public.entitlements where user_id = '00000000-0000-4000-8000-0000000000a1' and gacha_pulls = 6 and supporter and badge = 'Founding player')
  and not exists (select 1 from public.entitlements where user_id in ('00000000-0000-4000-8000-0000000000c3', '00000000-0000-4000-8000-0000000000f6')), null;

update public.entitlements set gacha_pulls = 950 where user_id = '00000000-0000-4000-8000-0000000000b2';
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000f6", "role": "authenticated"}', true);
insert into got select 'cap_1', public.give_gacha_pulls('rlscheck_Bob', 100)::text;
insert into got select 'cap_2', public.give_gacha_pulls('rlscheck_Bob', 1)::text;
insert into rls_check select 17, 'A player holds 1000 at most: 950 + 100 makes 1000, and more stays 1000',
  (select value from got where name = 'cap_1') = '1000' and (select value from got where name = 'cap_2') = '1000', null;

-- ── A uses their pulls ──────────────────────────────────────────────────────
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000a1", "role": "authenticated"}', true);
insert into got select 'use_' || g, public.use_gacha_pull()::text from generate_series(1, 6) g;
insert into rls_check select 18, 'A uses their 6 pulls one at a time: 5, 4, 3, 2, 1, 0 left',
  (select array_agg(value order by name) from got where name like 'use\_%') = array['5', '4', '3', '2', '1', '0'], null;
select pg_temp.refused(19, 'With none left, the next pulls are refused (no_gift_pulls)',
  array[$q$select public.use_gacha_pull()$q$, $q$select public.use_gacha_pull()$q$], '{P0001}', 'no_gift_pulls');
insert into rls_check select 20, 'The refused pulls took nothing: A has 0, never fewer',
  (select gacha_pulls from public.entitlements where user_id = '00000000-0000-4000-8000-0000000000a1') = 0, null;

-- ── Signed-out visitors ─────────────────────────────────────────────────────
reset role;
set local role anon;
select set_config('request.jwt.claims', '{"role": "anon"}', true);
select pg_temp.refused(21, 'Visitors cannot use, give or read gift pulls',
  array[$q$select public.use_gacha_pull()$q$, $q$select public.give_gacha_pulls('rlscheck_Alice', 5)$q$,
        $q$select gacha_pulls from public.entitlements$q$, $q$select private.use_gacha_pull()$q$],
  '{42501}', null);

-- ── Deleting an account ─────────────────────────────────────────────────────
reset role;
set local role authenticated;
select set_config('request.jwt.claims', '{"sub": "00000000-0000-4000-8000-0000000000b2", "role": "authenticated"}', true);
select public.delete_account();
reset role;
insert into rls_check select 22, 'Deleting an account deletes its gift pulls',
  not exists (select 1 from public.entitlements where user_id = '00000000-0000-4000-8000-0000000000b2'), null;

select n, test, case when passed then 'PASS' else 'FAIL' end as result, note from rls_check
union all
select 99, count(*) filter (where passed) || ' of ' || count(*) || ' checks passed',
       case when bool_and(passed) then 'PASS' else 'FAIL' end, null from rls_check
order by n;

rollback;
