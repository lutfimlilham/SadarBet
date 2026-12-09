-- Jalankan di Supabase: SQL Editor -> New query -> Run.

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text, full_name text,
  role text not null default 'user' check (role in ('user','admin')),
  goal text,
  created_at timestamptz not null default now()
);
create table if not exists public.scans (
  id bigserial primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  label text not null check (label in ('judol','aman','tidak_pasti')),
  prob real, source text, text_len int,
  created_at timestamptz not null default now()
);
create table if not exists public.urge_sessions (
  id bigserial primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  goal text,
  outcome text not null check (outcome in ('bertahan','hubungi_pendamping')),
  amount_saved bigint default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.reports (
  id bigserial primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  text text, url text,
  status text not null default 'baru' check (status in ('baru','ditinjau','diteruskan','selesai')),
  created_at timestamptz not null default now()
);
create table if not exists public.companion_links (
  id bigserial primary key,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  companion_email text not null,
  accepted boolean not null default false,
  created_at timestamptz not null default now(),
  unique (user_id, companion_email)
);

-- profil otomatis saat pengguna baru login
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

-- RLS
alter table public.profiles enable row level security;
alter table public.scans enable row level security;
alter table public.urge_sessions enable row level security;
alter table public.reports enable row level security;
alter table public.companion_links enable row level security;

create policy "profil: baca milik sendiri" on public.profiles for select using (id = auth.uid() or public.is_admin());
-- pengguna hanya boleh mengubah 'goal' miliknya (role tidak bisa diubah sendiri)
create policy "profil: ubah milik sendiri" on public.profiles for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));

create policy "scans: milik sendiri" on public.scans for select using (user_id = auth.uid());
create policy "scans: tambah milik sendiri" on public.scans for insert with check (user_id = auth.uid());

create policy "urge: milik sendiri" on public.urge_sessions for select using (user_id = auth.uid());
create policy "urge: tambah milik sendiri" on public.urge_sessions for insert with check (user_id = auth.uid());

create policy "reports: baca" on public.reports for select using (user_id = auth.uid() or public.is_admin());
create policy "reports: tambah" on public.reports for insert with check (user_id = auth.uid());
create policy "reports: admin ubah status" on public.reports for update using (public.is_admin());

create policy "links: pemilik atau pendamping baca" on public.companion_links for select
  using (user_id = auth.uid() or lower(companion_email) = lower(auth.jwt() ->> 'email'));
create policy "links: pemilik tambah" on public.companion_links for insert with check (user_id = auth.uid() and accepted = false);
create policy "links: pemilik hapus" on public.companion_links for delete using (user_id = auth.uid());

-- pendamping menerima undangan lewat fungsi (tidak bisa mengubah kolom lain)
create or replace function public.accept_companion_link(link_id bigint) returns void
language sql security definer set search_path = public as $$
  update public.companion_links set accepted = true
  where id = link_id and lower(companion_email) = lower(auth.jwt() ->> 'email');
$$;

-- ringkasan untuk pendamping: tanpa tujuan pribadi dan tanpa isi teks
create or replace function public.companion_summary()
returns table (user_id uuid, display_name text, sessions bigint, bertahan bigint, last_at timestamptz)
language sql security definer stable set search_path = public as $$
  select p.id, coalesce(p.full_name, p.email),
         count(u.id), count(u.id) filter (where u.outcome = 'bertahan'), max(u.created_at)
  from public.companion_links l
  join public.profiles p on p.id = l.user_id
  left join public.urge_sessions u on u.user_id = p.id
  where l.accepted and lower(l.companion_email) = lower(auth.jwt() ->> 'email')
  group by p.id, p.full_name, p.email;
$$;

create or replace function public.admin_stats() returns json
language plpgsql security definer stable set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return json_build_object(
    'users', (select count(*) from profiles),
    'scans', (select count(*) from scans),
    'flagged', (select count(*) from scans where label = 'judol'),
    'ai_assisted', (select count(*) from scans where source = 'model+ai'),
    'urge_sessions', (select count(*) from urge_sessions),
    'reports', (select count(*) from reports));
end $$;

create or replace function public.admin_daily()
returns table (day date, scans bigint, flagged bigint)
language plpgsql security definer stable set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query
    select d::date, count(s.id), count(s.id) filter (where s.label = 'judol')
    from generate_series(current_date - 13, current_date, '1 day') d
    left join public.scans s on s.created_at::date = d::date
    group by d order by d;
end $$;

-- Jadikan diri sendiri admin (ganti email), jalankan SETELAH login pertama:
-- update public.profiles set role = 'admin' where email = 'emailkamu@gmail.com';
