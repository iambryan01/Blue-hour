\set ON_ERROR_STOP on
insert into auth.users values ('11111111-1111-1111-1111-111111111111', 'a@test'), ('22222222-2222-2222-2222-222222222222', 'b@test');

-- A: pierwszy zapis
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
do $$ declare r record; begin
  select * into r from public.save_progress('{"lessons":{"pr-251":{"done":true}},"schema":3}'::jsonb, 0, 'komputer-A');
  assert r.ok and r.version = 1, 'A: pierwszy zapis';
  -- nieaktualna wersja bazowa → odmowa z aktualnym dokumentem
  select * into r from public.save_progress('{"lessons":{},"schema":3}'::jsonb, 0, 'komputer-B');
  assert not r.ok and r.version = 1 and r.doc->'lessons'->'pr-251'->>'done' = 'true', 'A: konflikt wersji zwraca bieżący dokument';
  select * into r from public.save_progress('{"lessons":{"pr-251":{"done":true},"sv-m7":{"done":true}},"schema":3}'::jsonb, 1, 'komputer-B');
  assert r.ok and r.version = 2, 'A: zapis po połączeniu';
  assert (select count(*) from public.progress_history) = 1, 'A: historia poprzedniej wersji';
  assert (select count(*) from public.progress) = 1, 'A widzi tylko swój wiersz';
end $$;

-- B: nie widzi i nie zmieni danych A
set request.jwt.claim.sub = '22222222-2222-2222-2222-222222222222';
do $$ declare r record; n int; begin
  assert (select count(*) from public.progress) = 0, 'B nie widzi danych A';
  assert (select count(*) from public.progress_history) = 0, 'B nie widzi historii A';
  update public.progress set doc = '{}'::jsonb where user_id = '11111111-1111-1111-1111-111111111111';
  get diagnostics n = row_count; assert n = 0, 'B nie zmieni wiersza A';
  delete from public.progress where user_id = '11111111-1111-1111-1111-111111111111';
  get diagnostics n = row_count; assert n = 0, 'B nie usunie wiersza A';
  begin
    insert into public.progress(user_id, doc) values ('11111111-1111-1111-1111-111111111111', '{}');
    assert false, 'B nie powinien wstawić wiersza A';
  exception when insufficient_privilege or check_violation then null; end;
  select * into r from public.save_progress('{"lessons":{"start-keys":{"done":true}},"schema":3}'::jsonb, 0, 'B');
  assert r.ok and r.version = 1, 'B zapisuje własny wiersz';
end $$;

-- anon: brak dostępu
reset request.jwt.claim.sub;
set role anon;
do $$ begin
  begin perform count(*) from public.progress; assert false, 'anon nie powinien czytać';
  exception when insufficient_privilege then null; end;
  begin perform public.save_progress('{}'::jsonb, 0, null); assert false, 'anon nie powinien zapisywać';
  exception when insufficient_privilege then null; end;
end $$;

-- usunięcie konta przez A
set role authenticated;
set request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
select public.delete_my_account();
reset role;
do $$ begin
  assert (select count(*) from auth.users where email = 'a@test') = 0, 'konto A usunięte';
  assert (select count(*) from public.progress where user_id = '11111111-1111-1111-1111-111111111111') = 0, 'dane A usunięte';
  assert (select count(*) from public.progress where user_id = '22222222-2222-2222-2222-222222222222') = 1, 'dane B nienaruszone';
end $$;
select 'RLS: wszystkie asercje spełnione' as wynik;
