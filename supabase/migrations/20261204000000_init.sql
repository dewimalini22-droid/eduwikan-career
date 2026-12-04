-- =====================================================================
-- EDUWIKAN CAREER — skema database awal
-- Jalankan di Supabase SQL Editor (atau `supabase db push`).
-- Berisi: tabel, fungsi helper, trigger, Row Level Security, dan storage.
-- =====================================================================

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------
-- 1. USER PROFILES, ROLES, MEMBERSHIP
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null default '',
  avatar_url text,
  is_active boolean not null default true,      -- false = dinonaktifkan admin
  last_seen_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('admin', 'member')),
  updated_at timestamptz not null default now()
);

create table if not exists public.memberships (
  user_id uuid primary key references auth.users (id) on delete cascade,
  status text not null default 'inactive'
    check (status in ('inactive', 'active', 'expired', 'suspended')),
  plan text not null default 'Career Kit',
  activated_at timestamptz,
  expires_at timestamptz,                        -- null = akses selamanya
  activated_by uuid references auth.users (id) on delete set null,
  note text,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 2. KONTEN: kategori, dokumen karier, materi, pertanyaan interview
-- ---------------------------------------------------------------------
create table if not exists public.material_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  kind text not null default 'document' check (kind in ('document', 'learning')),
  icon text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.career_documents (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.material_categories (id) on delete set null,
  title text not null,
  description text,
  file_type text not null default 'docx'
    check (file_type in ('docx', 'pdf', 'pptx', 'xlsx', 'gdocs', 'link')),
  language text check (language in ('id', 'en', 'id-en')),
  file_path text,            -- path di bucket "materials"
  external_url text,         -- link Google Docs / Canva / dsb
  preview_path text,         -- gambar preview di bucket "materials"
  is_published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.learning_materials (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.material_categories (id) on delete set null,
  slug text not null unique,
  title text not null,
  summary text,
  content text not null default '',   -- markdown sederhana
  read_minutes int not null default 5,
  is_published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.interview_questions (
  id uuid primary key default gen_random_uuid(),
  category text not null
    check (category in ('hr', 'user', 'fresh_graduate', 'internship', 'behavioral', 'sulit')),
  question text not null,
  sample_answer text,
  tips text,
  is_published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- 3. DATA MILIK USER: progress, lamaran, jadwal interview, aktivitas
-- ---------------------------------------------------------------------
create table if not exists public.user_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  item_type text not null check (item_type in ('document', 'material', 'question', 'checklist')),
  item_id text not null,
  item_title text,
  completed boolean not null default false,
  completed_at timestamptz,
  last_opened_at timestamptz not null default now(),
  primary key (user_id, item_type, item_id)
);

create table if not exists public.job_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  company_name text not null,
  position text not null,
  applied_date date,
  source text,
  status text not null default 'wishlist'
    check (status in ('wishlist', 'applied', 'under_review', 'interview', 'accepted', 'rejected')),
  interview_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists job_applications_user_idx on public.job_applications (user_id);

create table if not exists public.interview_schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  application_id uuid unique references public.job_applications (id) on delete cascade,
  company_name text,
  position text,
  scheduled_at timestamptz not null,
  notes text,
  created_at timestamptz not null default now()
);
create index if not exists interview_schedules_user_idx on public.interview_schedules (user_id, scheduled_at);

create table if not exists public.activity_logs (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete cascade,
  action text not null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists activity_logs_created_idx on public.activity_logs (created_at desc);

-- ---------------------------------------------------------------------
-- 4. FUNGSI HELPER (security definer, aman dipakai di policy)
-- ---------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.user_roles r
    join public.profiles p on p.id = r.user_id
    where r.user_id = auth.uid() and r.role = 'admin' and p.is_active
  );
$$;

create or replace function public.has_active_access()
returns boolean
language sql stable security definer set search_path = public
as $$
  select public.is_admin() or exists (
    select 1 from public.memberships m
    join public.profiles p on p.id = m.user_id
    where m.user_id = auth.uid()
      and p.is_active
      and m.status = 'active'
      and (m.expires_at is null or m.expires_at > now())
  );
$$;

revoke all on function public.is_admin() from public, anon;
revoke all on function public.has_active_access() from public, anon;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.has_active_access() to authenticated;

-- updated_at otomatis
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['profiles','user_roles','memberships','career_documents','learning_materials','job_applications']
  loop
    execute format('drop trigger if exists trg_touch_%1$s on public.%1$s', t);
    execute format('create trigger trg_touch_%1$s before update on public.%1$s for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- User baru: buat profile, role member, membership TIDAK aktif
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''), coalesce(new.email, ''))
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role) values (new.id, 'member')
  on conflict (user_id) do nothing;

  insert into public.memberships (user_id, status) values (new.id, 'inactive')
  on conflict (user_id) do nothing;

  insert into public.activity_logs (user_id, action) values (new.id, 'register');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Member tidak boleh mengubah kolom sensitif profilnya sendiri
create or replace function public.protect_profile_columns()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() and auth.uid() is not null then
    new.is_active := old.is_active;
    new.email := old.email;
    new.id := old.id;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile on public.profiles;
create trigger trg_protect_profile before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- Sinkron jadwal interview dari Job Tracker
create or replace function public.sync_interview_schedule()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.interview_at is null then
    delete from public.interview_schedules where application_id = new.id;
  else
    insert into public.interview_schedules (user_id, application_id, company_name, position, scheduled_at, notes)
    values (new.user_id, new.id, new.company_name, new.position, new.interview_at, new.notes)
    on conflict (application_id) do update
      set scheduled_at = excluded.scheduled_at,
          company_name = excluded.company_name,
          position = excluded.position,
          notes = excluded.notes;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_sync_interview on public.job_applications;
create trigger trg_sync_interview after insert or update of interview_at, company_name, position, notes
  on public.job_applications for each row execute function public.sync_interview_schedule();

-- ---------------------------------------------------------------------
-- 5. ROW LEVEL SECURITY
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.memberships enable row level security;
alter table public.material_categories enable row level security;
alter table public.career_documents enable row level security;
alter table public.learning_materials enable row level security;
alter table public.interview_questions enable row level security;
alter table public.user_progress enable row level security;
alter table public.job_applications enable row level security;
alter table public.interview_schedules enable row level security;
alter table public.activity_logs enable row level security;

-- profiles
drop policy if exists "profiles: baca milik sendiri / admin" on public.profiles;
create policy "profiles: baca milik sendiri / admin" on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
drop policy if exists "profiles: ubah milik sendiri / admin" on public.profiles;
create policy "profiles: ubah milik sendiri / admin" on public.profiles
  for update to authenticated using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());
drop policy if exists "profiles: admin hapus" on public.profiles;
create policy "profiles: admin hapus" on public.profiles
  for delete to authenticated using (public.is_admin());

-- user_roles: member hanya bisa membaca role sendiri, hanya admin yang mengubah
drop policy if exists "roles: baca" on public.user_roles;
create policy "roles: baca" on public.user_roles
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists "roles: admin kelola" on public.user_roles;
create policy "roles: admin kelola" on public.user_roles
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- memberships: member hanya baca, admin kelola
drop policy if exists "memberships: baca" on public.memberships;
create policy "memberships: baca" on public.memberships
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists "memberships: admin kelola" on public.memberships;
create policy "memberships: admin kelola" on public.memberships
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- kategori: semua user login boleh lihat nama kategori
drop policy if exists "categories: baca" on public.material_categories;
create policy "categories: baca" on public.material_categories
  for select to authenticated using (true);
drop policy if exists "categories: admin kelola" on public.material_categories;
create policy "categories: admin kelola" on public.material_categories
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- konten premium: hanya member dengan akses aktif
drop policy if exists "documents: member aktif" on public.career_documents;
create policy "documents: member aktif" on public.career_documents
  for select to authenticated using ((is_published and public.has_active_access()) or public.is_admin());
drop policy if exists "documents: admin kelola" on public.career_documents;
create policy "documents: admin kelola" on public.career_documents
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "materials: member aktif" on public.learning_materials;
create policy "materials: member aktif" on public.learning_materials
  for select to authenticated using ((is_published and public.has_active_access()) or public.is_admin());
drop policy if exists "materials: admin kelola" on public.learning_materials;
create policy "materials: admin kelola" on public.learning_materials
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "questions: member aktif" on public.interview_questions;
create policy "questions: member aktif" on public.interview_questions
  for select to authenticated using ((is_published and public.has_active_access()) or public.is_admin());
drop policy if exists "questions: admin kelola" on public.interview_questions;
create policy "questions: admin kelola" on public.interview_questions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- data milik user (progress, lamaran, jadwal): hanya pemilik; tulis butuh akses aktif
drop policy if exists "progress: baca sendiri" on public.user_progress;
create policy "progress: baca sendiri" on public.user_progress
  for select to authenticated using (user_id = auth.uid() or public.is_admin());
drop policy if exists "progress: tulis sendiri" on public.user_progress;
create policy "progress: tulis sendiri" on public.user_progress
  for insert to authenticated with check (user_id = auth.uid() and public.has_active_access());
drop policy if exists "progress: ubah sendiri" on public.user_progress;
create policy "progress: ubah sendiri" on public.user_progress
  for update to authenticated using (user_id = auth.uid() and public.has_active_access())
  with check (user_id = auth.uid());
drop policy if exists "progress: hapus sendiri" on public.user_progress;
create policy "progress: hapus sendiri" on public.user_progress
  for delete to authenticated using (user_id = auth.uid());

drop policy if exists "jobs: baca sendiri" on public.job_applications;
create policy "jobs: baca sendiri" on public.job_applications
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "jobs: tambah sendiri" on public.job_applications;
create policy "jobs: tambah sendiri" on public.job_applications
  for insert to authenticated with check (user_id = auth.uid() and public.has_active_access());
drop policy if exists "jobs: ubah sendiri" on public.job_applications;
create policy "jobs: ubah sendiri" on public.job_applications
  for update to authenticated using (user_id = auth.uid() and public.has_active_access())
  with check (user_id = auth.uid());
drop policy if exists "jobs: hapus sendiri" on public.job_applications;
create policy "jobs: hapus sendiri" on public.job_applications
  for delete to authenticated using (user_id = auth.uid());

drop policy if exists "schedules: baca sendiri" on public.interview_schedules;
create policy "schedules: baca sendiri" on public.interview_schedules
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "schedules: kelola sendiri" on public.interview_schedules;
create policy "schedules: kelola sendiri" on public.interview_schedules
  for all to authenticated using (user_id = auth.uid() and public.has_active_access())
  with check (user_id = auth.uid());

-- activity log: user menulis log miliknya, admin membaca semua
drop policy if exists "activity: tulis sendiri" on public.activity_logs;
create policy "activity: tulis sendiri" on public.activity_logs
  for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "activity: baca" on public.activity_logs;
create policy "activity: baca" on public.activity_logs
  for select to authenticated using (user_id = auth.uid() or public.is_admin());

-- ---------------------------------------------------------------------
-- 6. VIEW STATISTIK ADMIN (dipanggil lewat RPC, hanya admin)
-- ---------------------------------------------------------------------
create or replace function public.admin_stats()
returns json language plpgsql stable security definer set search_path = public as $$
declare result json;
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  select json_build_object(
    'total_users', (select count(*) from public.profiles),
    'active_members', (select count(*) from public.memberships m join public.profiles p on p.id = m.user_id
                        where m.status = 'active' and p.is_active and (m.expires_at is null or m.expires_at > now())),
    'active_7d', (select count(*) from public.profiles where last_seen_at > now() - interval '7 days'),
    'inactive_accounts', (select count(*) from public.profiles where not is_active),
    'total_documents', (select count(*) from public.career_documents),
    'total_materials', (select count(*) from public.learning_materials),
    'total_questions', (select count(*) from public.interview_questions)
  ) into result;
  return result;
end;
$$;
revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;

-- catat "terakhir aktif" tanpa membuka kolom lain
create or replace function public.touch_last_seen()
returns void language sql security definer set search_path = public as $$
  update public.profiles set last_seen_at = now() where id = auth.uid();
$$;
revoke all on function public.touch_last_seen() from public, anon;
grant execute on function public.touch_last_seen() to authenticated;

-- ---------------------------------------------------------------------
-- 7. STORAGE
--    materials : privat, file template & preview (download via signed URL)
--    avatars   : publik baca, user hanya tulis di folder <user_id>/
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('materials', 'materials', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "materials: member aktif baca" on storage.objects;
create policy "materials: member aktif baca" on storage.objects
  for select to authenticated using (bucket_id = 'materials' and public.has_active_access());
drop policy if exists "materials: admin tulis" on storage.objects;
create policy "materials: admin tulis" on storage.objects
  for insert to authenticated with check (bucket_id = 'materials' and public.is_admin());
drop policy if exists "materials: admin ubah" on storage.objects;
create policy "materials: admin ubah" on storage.objects
  for update to authenticated using (bucket_id = 'materials' and public.is_admin());
drop policy if exists "materials: admin hapus" on storage.objects;
create policy "materials: admin hapus" on storage.objects
  for delete to authenticated using (bucket_id = 'materials' and public.is_admin());

drop policy if exists "avatars: tulis folder sendiri" on storage.objects;
create policy "avatars: tulis folder sendiri" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatars: ubah folder sendiri" on storage.objects;
create policy "avatars: ubah folder sendiri" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatars: hapus folder sendiri" on storage.objects;
create policy "avatars: hapus folder sendiri" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
