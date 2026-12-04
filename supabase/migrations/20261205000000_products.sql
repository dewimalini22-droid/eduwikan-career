-- =====================================================================
-- EDUWIKAN — 3 produk (Excel, Accounting, Career) + akses per produk
--            + order pembayaran Xendit.
-- Jalankan SETELAH 20261204000000_init.sql. Aman dijalankan ulang.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. PRODUK
-- ---------------------------------------------------------------------
create table if not exists public.products (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  tagline text,
  description text,
  price int not null default 0 check (price >= 0),   -- rupiah, 0 = belum dijual online
  access_days int check (access_days is null or access_days > 0), -- null = akses selamanya
  is_for_sale boolean not null default false,       -- tombol "Beli" aktif?
  sort_order int not null default 0,
  updated_at timestamptz not null default now()
);

insert into public.products (slug, name, tagline, description, price, sort_order) values
  ('excel', 'Excel & Template Admin', 'Dari nol sampai pede ngolah data.',
   'Modul Excel step-by-step, studi kasus kerjaan admin beneran, plus template admin yang tinggal pakai.', 59000, 1),
  ('accounting', 'Accounting & Template Laporan Keuangan', 'Laporan keuangan rapi tanpa ribet.',
   'Template jurnal sampai laporan keuangan yang udah otomatis. Cocok buat UMKM, freelancer, dan bisnis kecil.', 49000, 2),
  ('career', 'Berkas Lengkap Career', 'Siap lamar kerja, siap interview.',
   'Template CV ATS, cover letter, email lamaran, contekan jawaban interview, dan Job Tracker.', 39000, 3)
on conflict (slug) do nothing;

-- nama & harga resmi (cuma diisi kalau harga belum pernah diatur admin)
update public.products set name = 'Excel & Template Admin', price = 59000 where slug = 'excel' and price = 0;
update public.products set name = 'Accounting & Template Laporan Keuangan', price = 49000 where slug = 'accounting' and price = 0;
update public.products set name = 'Berkas Lengkap Career', price = 39000 where slug = 'career' and price = 0;

-- ---------------------------------------------------------------------
-- 2. AKSES PER PRODUK
-- ---------------------------------------------------------------------
create table if not exists public.product_access (
  user_id uuid not null references auth.users (id) on delete cascade,
  product text not null references public.products (slug) on update cascade on delete cascade,
  status text not null default 'active' check (status in ('active', 'expired', 'suspended')),
  source text not null default 'admin' check (source in ('payment', 'admin')),
  activated_at timestamptz not null default now(),
  expires_at timestamptz,                         -- null = selamanya
  activated_by uuid references auth.users (id) on delete set null,
  order_id uuid,
  note text,
  updated_at timestamptz not null default now(),
  primary key (user_id, product)
);

-- ---------------------------------------------------------------------
-- 3. ORDER (dibuat server saat user klik "Beli", diupdate webhook Xendit)
-- ---------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),   -- dipakai sebagai external_id di Xendit
  user_id uuid not null references auth.users (id) on delete cascade,
  product text not null references public.products (slug) on update cascade,
  amount int not null check (amount > 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'expired', 'failed')),
  provider text not null default 'xendit',
  provider_invoice_id text unique,
  invoice_url text,
  payment_method text,
  paid_at timestamptz,
  raw jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);

-- ---------------------------------------------------------------------
-- 4. KONTEN DITANDAI PER PRODUK
-- ---------------------------------------------------------------------
alter table public.material_categories add column if not exists product text not null default 'career'
  references public.products (slug) on update cascade;
alter table public.career_documents add column if not exists product text not null default 'career'
  references public.products (slug) on update cascade;
alter table public.learning_materials add column if not exists product text not null default 'career'
  references public.products (slug) on update cascade;

-- dokumen/materi ikut produk kategorinya
create or replace function public.inherit_category_product()
returns trigger language plpgsql as $$
begin
  if new.category_id is not null then
    select c.product into new.product from public.material_categories c where c.id = new.category_id;
  end if;
  return new;
end;
$$;
drop trigger if exists trg_docs_product on public.career_documents;
create trigger trg_docs_product before insert or update of category_id, product on public.career_documents
  for each row execute function public.inherit_category_product();
drop trigger if exists trg_materials_product on public.learning_materials;
create trigger trg_materials_product before insert or update of category_id, product on public.learning_materials
  for each row execute function public.inherit_category_product();

-- ---------------------------------------------------------------------
-- 5. FUNGSI AKSES
-- ---------------------------------------------------------------------
create or replace function public.has_product_access(p_product text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select public.is_admin() or exists (
    select 1 from public.product_access a
    join public.profiles p on p.id = a.user_id
    where a.user_id = auth.uid()
      and a.product = p_product
      and p.is_active
      and a.status = 'active'
      and (a.expires_at is null or a.expires_at > now())
  );
$$;
revoke all on function public.has_product_access(text) from public, anon;
grant execute on function public.has_product_access(text) to authenticated;

-- fitur karier lama (pertanyaan interview, tracker, checklist) = produk "career"
create or replace function public.has_active_access()
returns boolean
language sql stable security definer set search_path = public
as $$
  select public.has_product_access('career');
$$;

-- punya minimal 1 produk aktif? (buat progress belajar lintas produk)
create or replace function public.has_any_access()
returns boolean
language sql stable security definer set search_path = public
as $$
  select public.is_admin() or exists (
    select 1 from public.product_access a
    join public.profiles p on p.id = a.user_id
    where a.user_id = auth.uid() and p.is_active and a.status = 'active'
      and (a.expires_at is null or a.expires_at > now())
  );
$$;
revoke all on function public.has_any_access() from public, anon;
grant execute on function public.has_any_access() to authenticated;

-- Dipanggil HANYA oleh server (service role) setelah pembayaran terverifikasi.
create or replace function public.mark_order_paid(
  p_order_id uuid, p_invoice_id text, p_paid_amount int, p_method text, p_paid_at timestamptz, p_raw jsonb
) returns text
language plpgsql security definer set search_path = public
as $$
declare
  o public.orders;
  days int;
begin
  select * into o from public.orders where id = p_order_id for update;
  if not found then return 'order_not_found'; end if;
  if o.status = 'paid' then return 'already_paid'; end if;
  if p_paid_amount < o.amount then return 'amount_mismatch'; end if;
  if o.provider_invoice_id is not null and o.provider_invoice_id <> p_invoice_id then return 'invoice_mismatch'; end if;

  update public.orders
     set status = 'paid', paid_at = coalesce(p_paid_at, now()), payment_method = p_method,
         provider_invoice_id = p_invoice_id, raw = p_raw
   where id = o.id;

  select access_days into days from public.products where slug = o.product;

  insert into public.product_access as pa (user_id, product, status, source, activated_at, expires_at, order_id)
  values (o.user_id, o.product, 'active', 'payment', now(),
          case when days is null then null else now() + make_interval(days => days) end, o.id)
  on conflict (user_id, product) do update
     set status = 'active', source = 'payment', order_id = excluded.order_id,
         activated_at = now(),
         -- perpanjang dari tanggal habis lama kalau masih berlaku
         expires_at = case
           when days is null or pa.expires_at is null and pa.status = 'active' then null
           else greatest(coalesce(pa.expires_at, now()), now()) + make_interval(days => days)
         end;

  insert into public.activity_logs (user_id, action, detail)
  values (o.user_id, 'purchase', jsonb_build_object('title', 'Beli produk ' || o.product, 'order_id', o.id, 'amount', o.amount));
  return 'ok';
end;
$$;
revoke all on function public.mark_order_paid(uuid, text, int, text, timestamptz, jsonb) from public, anon, authenticated;
grant execute on function public.mark_order_paid(uuid, text, int, text, timestamptz, jsonb) to service_role;

-- ---------------------------------------------------------------------
-- 6. PINDAHKAN AKSES LAMA (memberships aktif -> produk career)
-- ---------------------------------------------------------------------
insert into public.product_access (user_id, product, status, source, activated_at, expires_at, activated_by, note)
select m.user_id, 'career',
       case when m.status = 'suspended' then 'suspended' when m.status = 'expired' then 'expired' else 'active' end,
       'admin', coalesce(m.activated_at, now()), m.expires_at, m.activated_by, m.note
from public.memberships m
where m.status in ('active', 'expired', 'suspended')
on conflict (user_id, product) do nothing;

-- ---------------------------------------------------------------------
-- 7. RLS
-- ---------------------------------------------------------------------
alter table public.products enable row level security;
alter table public.product_access enable row level security;
alter table public.orders enable row level security;

drop policy if exists "products: semua baca" on public.products;
create policy "products: semua baca" on public.products for select to anon, authenticated using (true);
drop policy if exists "products: admin kelola" on public.products;
create policy "products: admin kelola" on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "access: baca sendiri / admin" on public.product_access;
create policy "access: baca sendiri / admin" on public.product_access for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists "access: admin kelola" on public.product_access;
create policy "access: admin kelola" on public.product_access for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- order hanya dibuat/diubah server (service role); user cuma bisa lihat miliknya
drop policy if exists "orders: baca sendiri / admin" on public.orders;
create policy "orders: baca sendiri / admin" on public.orders for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- konten per produk
drop policy if exists "documents: member aktif" on public.career_documents;
create policy "documents: member aktif" on public.career_documents
  for select to authenticated using ((is_published and public.has_product_access(product)) or public.is_admin());
drop policy if exists "materials: member aktif" on public.learning_materials;
create policy "materials: member aktif" on public.learning_materials
  for select to authenticated using ((is_published and public.has_product_access(product)) or public.is_admin());

-- progress belajar: boleh dicatat selama punya produk apa pun
drop policy if exists "progress: tulis sendiri" on public.user_progress;
create policy "progress: tulis sendiri" on public.user_progress
  for insert to authenticated with check (user_id = auth.uid() and public.has_any_access());
drop policy if exists "progress: ubah sendiri" on public.user_progress;
create policy "progress: ubah sendiri" on public.user_progress
  for update to authenticated using (user_id = auth.uid() and public.has_any_access())
  with check (user_id = auth.uid());

-- file storage: folder pertama = slug produk (excel/..., accounting/...). File lama tanpa folder produk = career.
create or replace function public.can_read_material_file(p_name text)
returns boolean language sql stable security definer set search_path = public as $$
  select case
    when exists (select 1 from public.products where slug = (storage.foldername(p_name))[1])
      then public.has_product_access((storage.foldername(p_name))[1])
    else public.has_product_access('career')
  end;
$$;
revoke all on function public.can_read_material_file(text) from public, anon;
grant execute on function public.can_read_material_file(text) to authenticated;

drop policy if exists "materials: member aktif baca" on storage.objects;
create policy "materials: member aktif baca" on storage.objects
  for select to authenticated using (bucket_id = 'materials' and public.can_read_material_file(name));

-- updated_at otomatis
do $$
declare t text;
begin
  foreach t in array array['products','product_access','orders']
  loop
    execute format('drop trigger if exists trg_touch_%1$s on public.%1$s', t);
    execute format('create trigger trg_touch_%1$s before update on public.%1$s for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 8. STATISTIK ADMIN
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
    'active_members', (select count(distinct a.user_id) from public.product_access a join public.profiles p on p.id = a.user_id
                        where a.status = 'active' and p.is_active and (a.expires_at is null or a.expires_at > now())),
    'active_7d', (select count(*) from public.profiles where last_seen_at > now() - interval '7 days'),
    'inactive_accounts', (select count(*) from public.profiles where not is_active),
    'total_documents', (select count(*) from public.career_documents),
    'total_materials', (select count(*) from public.learning_materials),
    'total_questions', (select count(*) from public.interview_questions),
    'paid_orders', (select count(*) from public.orders where status = 'paid'),
    'revenue', (select coalesce(sum(amount), 0) from public.orders where status = 'paid'),
    'per_product', (select coalesce(json_object_agg(x.product, x.n), '{}'::json) from (
        select a.product, count(*) n from public.product_access a
        where a.status = 'active' and (a.expires_at is null or a.expires_at > now()) group by a.product) x)
  ) into result;
  return result;
end;
$$;
