-- Blue Hour: postęp użytkowników synchronizowany między urządzeniami.
-- Jeden dokument JSON na konto (wersjonowany), historia ostatnich wersji, reguły RLS:
-- każdy użytkownik widzi i zmienia wyłącznie własne dane.

create table if not exists public.progress (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  doc        jsonb       not null default '{}'::jsonb,
  version    bigint      not null default 0,
  schema     int         not null default 3,
  device     text,
  updated_at timestamptz not null default now()
);

-- kopie poprzednich wersji (ochrona przed przypadkowym nadpisaniem); trzymamy 30 ostatnich
create table if not exists public.progress_history (
  id         bigint generated always as identity primary key,
  user_id    uuid        not null references auth.users(id) on delete cascade,
  version    bigint      not null,
  doc        jsonb       not null,
  device     text,
  saved_at   timestamptz not null default now()
);
create index if not exists progress_history_user on public.progress_history(user_id, version desc);

alter table public.progress enable row level security;
alter table public.progress_history enable row level security;

drop policy if exists "progress: odczyt własnych" on public.progress;
drop policy if exists "progress: zapis własnych" on public.progress;
drop policy if exists "progress: zmiana własnych" on public.progress;
drop policy if exists "progress: usuwanie własnych" on public.progress;
create policy "progress: odczyt własnych"   on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "progress: zapis własnych"    on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "progress: zmiana własnych"   on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "progress: usuwanie własnych" on public.progress for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "historia: odczyt własnej" on public.progress_history;
create policy "historia: odczyt własnej" on public.progress_history for select to authenticated using ((select auth.uid()) = user_id);

revoke all on public.progress, public.progress_history from anon;
grant select, insert, update, delete on public.progress to authenticated;
grant select on public.progress_history to authenticated;

-- zapis warunkowy: przyjmuje dokument tylko wtedy, gdy klient zna bieżącą wersję.
-- Przy konflikcie zwraca aktualny dokument – klient łączy wersje (merge.js) i ponawia.
-- security definer: funkcja zapisuje też historię (której użytkownik nie może zmieniać sam);
-- każde polecenie w środku jest ograniczone do auth.uid(), więc nie da się dotknąć cudzych danych.
create or replace function public.save_progress(p_doc jsonb, p_base bigint, p_device text default null)
returns table(ok boolean, version bigint, doc jsonb, updated_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
  cur public.progress%rowtype;
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  if jsonb_typeof(p_doc) <> 'object' then
    raise exception 'invalid document' using errcode = '22023';
  end if;
  insert into public.progress(user_id) values (uid) on conflict (user_id) do nothing;
  select * into cur from public.progress where user_id = uid for update;
  if cur.version <> p_base then
    return query select false, cur.version, cur.doc, cur.updated_at;
    return;
  end if;
  if cur.version > 0 then
    insert into public.progress_history(user_id, version, doc, device) values (uid, cur.version, cur.doc, cur.device);
    delete from public.progress_history h
      where h.user_id = uid and h.id not in (select h2.id from public.progress_history h2 where h2.user_id = uid order by h2.version desc limit 30);
  end if;
  update public.progress p
     set doc = p_doc, version = cur.version + 1, schema = coalesce((p_doc->>'schema')::int, 3), device = p_device, updated_at = now()
   where p.user_id = uid;
  return query select true, cur.version + 1, null::jsonb, now();
end;
$$;

revoke all on function public.save_progress(jsonb, bigint, text) from public, anon;
grant execute on function public.save_progress(jsonb, bigint, text) to authenticated;

-- usunięcie konta przez samego użytkownika (po potwierdzeniu w aplikacji)
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;
  delete from public.progress_history where user_id = uid;
  delete from public.progress where user_id = uid;
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
