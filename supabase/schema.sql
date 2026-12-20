-- The Quest · Supabase schema. Run once in the Supabase SQL editor.

-- Profiles ---------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null default 'Seeker',
  role text not null default 'seeker' check (role in ('seeker','guide','admin')),
  interests text[] not null default '{}',
  sanctum_unlocked boolean not null default false,
  invited_with text,
  created_at timestamptz not null default now()
);

create or replace function public.is_guide() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role in ('guide','admin'));
$$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, display_name, invited_with)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
          new.raw_user_meta_data->>'key');
  if new.raw_user_meta_data->>'key' is not null then
    update keys set redeemed_by = new.id, redeemed_at = now()
    where code = new.raw_user_meta_data->>'key' and redeemed_by is null;
  end if;
  return new;
end $$;

-- Quest progress ---------------------------------------------------------
create table if not exists public.quest_completions (
  user_id uuid not null references auth.users on delete cascade,
  quest_id text not null,
  reflection text,
  completed_at timestamptz not null default now(),
  primary key (user_id, quest_id)
);

-- A seal is a human opening the gate after a level. Only guides can write them.
create table if not exists public.level_seals (
  user_id uuid not null references auth.users on delete cascade,
  level int not null check (level between 1 and 10),
  sealed_by uuid references auth.users,
  note text,
  sealed_at timestamptz not null default now(),
  primary key (user_id, level)
);

create table if not exists public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  kind text not null check (kind in ('dream','reflection','gratitude')),
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.attunement_checkins (
  user_id uuid not null references auth.users on delete cascade,
  day date not null,
  physical int not null check (physical between 1 and 10),
  emotional int not null check (emotional between 1 and 10),
  mental int not null check (mental between 1 and 10),
  spiritual int not null check (spiritual between 1 and 10),
  primary key (user_id, day)
);

-- The Circle of Keys -----------------------------------------------------
create table if not exists public.keys (
  code text primary key,
  owner_id uuid not null references auth.users on delete cascade,
  redeemed_by uuid references auth.users,
  redeemed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Library ----------------------------------------------------------------
create table if not exists public.texts (
  slug text primary key,
  title text not null,
  author text not null default '',
  tradition text not null default '',
  era text not null default '',
  themes text[] not null default '{}',
  body text not null,
  tsv tsvector generated always as (
    setweight(to_tsvector('english', coalesce(title,'')), 'A') ||
    setweight(to_tsvector('english', coalesce(author,'') || ' ' || coalesce(tradition,'')), 'B') ||
    setweight(to_tsvector('english', body), 'C')
  ) stored
);
create index if not exists texts_tsv_idx on public.texts using gin (tsv);

-- Passage search for the Library and the Oracle.
create or replace function public.search_texts(q text, max_results int default 6)
returns table (slug text, title text, author text, tradition text, snippet text, rank real)
language sql stable as $$
  select t.slug, t.title, t.author, t.tradition,
         ts_headline('english', t.body, websearch_to_tsquery('english', q),
                     'MaxFragments=3, MaxWords=60, MinWords=25, StartSel=«, StopSel=»') as snippet,
         ts_rank(t.tsv, websearch_to_tsquery('english', q)) as rank
  from texts t
  where t.tsv @@ websearch_to_tsquery('english', q)
  order by rank desc
  limit max_results;
$$;

-- Trigger (after keys exists) --------------------------------------------
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- When the Council seals level 9, the Sanctum opens.
create or replace function public.open_sanctum() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.level = 9 then update profiles set sanctum_unlocked = true where id = new.user_id; end if;
  return new;
end $$;
drop trigger if exists on_seal on public.level_seals;
create trigger on_seal after insert on public.level_seals
  for each row execute function public.open_sanctum();

-- Row level security -----------------------------------------------------
alter table profiles enable row level security;
alter table quest_completions enable row level security;
alter table level_seals enable row level security;
alter table journal_entries enable row level security;
alter table attunement_checkins enable row level security;
alter table keys enable row level security;
alter table texts enable row level security;

-- profiles: you see and edit yourself (but not your role or the sanctum flag); guides see everyone.
drop policy if exists "profiles read" on profiles;
create policy "profiles read" on profiles for select using (id = auth.uid() or is_guide());
drop policy if exists "profiles update self" on profiles;
create policy "profiles update self" on profiles for update using (id = auth.uid());
revoke update on profiles from authenticated;
grant update (display_name, interests) on profiles to authenticated;

drop policy if exists "completions own" on quest_completions;
create policy "completions own" on quest_completions for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "completions guide read" on quest_completions;
create policy "completions guide read" on quest_completions for select using (is_guide());

drop policy if exists "seals read" on level_seals;
create policy "seals read" on level_seals for select using (user_id = auth.uid() or is_guide());
drop policy if exists "seals guide write" on level_seals;
create policy "seals guide write" on level_seals for insert with check (is_guide() and sealed_by = auth.uid());

-- The journal is private: not even guides read it.
drop policy if exists "journal own" on journal_entries;
create policy "journal own" on journal_entries for all using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "checkins own" on attunement_checkins;
create policy "checkins own" on attunement_checkins for all using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "checkins guide read" on attunement_checkins;
create policy "checkins guide read" on attunement_checkins for select using (is_guide());

drop policy if exists "keys own" on keys;
create policy "keys own" on keys for select using (owner_id = auth.uid() or is_guide());
drop policy if exists "keys create" on keys;
create policy "keys create" on keys for insert with check (owner_id = auth.uid());

drop policy if exists "texts read" on texts;
create policy "texts read" on texts for select using (true);

-- Guides: emails that get the guide role automatically on sign-up ----------
create table if not exists public.guide_emails (email text primary key);
alter table public.guide_emails enable row level security; -- no policies: invisible to the app
-- insert into public.guide_emails (email) values ('guide@example.com');

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, display_name, invited_with, role)
  values (new.id,
          coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)),
          new.raw_user_meta_data->>'key',
          case when exists (select 1 from guide_emails g where lower(g.email) = lower(new.email)) then 'guide' else 'seeker' end);
  if new.raw_user_meta_data->>'key' is not null then
    update keys set redeemed_by = new.id, redeemed_at = now()
    where code = new.raw_user_meta_data->>'key' and redeemed_by is null;
  end if;
  return new;
end $$;

-- Hardening
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.open_sanctum() from public, anon, authenticated;
alter function public.search_texts(text, int) set search_path = public;
