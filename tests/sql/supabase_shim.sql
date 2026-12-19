-- Minimalne środowisko jak w Supabase (do testu migracji na lokalnym PostgreSQL):
-- role anon/authenticated, schemat auth z tabelą users i funkcją auth.uid() czytającą
-- request.jwt.claim.sub – tak samo jak robi to PostgREST w Supabase.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated;
grant usage on schema public to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
