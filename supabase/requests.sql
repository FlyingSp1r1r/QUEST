-- Requests sent from the public website. Visitors can only add one; only guides can read them.
create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  want text not null check (want in ('Request a Key', 'Book a conversation')),
  name text not null check (char_length(name) between 1 and 120),
  contact text not null check (char_length(contact) between 3 and 200),
  heard_from text not null check (heard_from in ('friend', 'curious', 'met')),
  friend text check (char_length(friend) <= 120),
  why text not null check (char_length(why) between 1 and 3000),
  brings text check (char_length(brings) <= 400),
  answered_at timestamptz
);
alter table public.requests enable row level security;
revoke all on public.requests from anon, authenticated;
grant insert (want, name, contact, heard_from, friend, why, brings) on public.requests to anon, authenticated;
grant select, update (answered_at) on public.requests to authenticated;
drop policy if exists "requests send" on public.requests;
create policy "requests send" on public.requests for insert to anon, authenticated with check (true);
drop policy if exists "requests guide read" on public.requests;
create policy "requests guide read" on public.requests for select to authenticated using (public.is_guide());
drop policy if exists "requests guide answer" on public.requests;
create policy "requests guide answer" on public.requests for update to authenticated using (public.is_guide()) with check (public.is_guide());
