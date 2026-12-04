-- =====================================================================
-- EDUWIKAN — Sistem affiliate
-- Link referral (?ref=kode) -> order Xendit lunas -> komisi otomatis
-- -> admin transfer manual & tandai sudah dibayar.
-- Jalankan SETELAH 20261205000000_products.sql. Aman dijalankan ulang.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. PENGATURAN (1 baris)
-- ---------------------------------------------------------------------
create table if not exists public.affiliate_settings (
  id boolean primary key default true check (id),
  commission_percent int not null default 20 check (commission_percent between 0 and 90),
  min_payout int not null default 50000 check (min_payout >= 0),
  is_open boolean not null default true,          -- pendaftaran affiliate dibuka?
  updated_at timestamptz not null default now()
);
insert into public.affiliate_settings (id) values (true) on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- 2. AFFILIATE
-- ---------------------------------------------------------------------
create table if not exists public.affiliates (
  user_id uuid primary key references auth.users (id) on delete cascade,
  code text not null unique check (code ~ '^[a-z0-9][a-z0-9-]{2,23}$'),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected', 'suspended')),
  commission_percent int check (commission_percent is null or commission_percent between 0 and 90), -- null = ikut pengaturan umum
  payout_method text check (payout_method in ('bank', 'ewallet')),
  payout_provider text,        -- BCA / Mandiri / DANA / GoPay ...
  payout_account text,         -- nomor rekening / nomor HP
  payout_name text,            -- nama pemilik rekening
  promo_note text,             -- "promosi lewat mana?"
  admin_note text,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.affiliate_clicks (
  id bigint generated always as identity primary key,
  affiliate_id uuid not null references public.affiliates (user_id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists affiliate_clicks_aff_idx on public.affiliate_clicks (affiliate_id, created_at desc);

alter table public.orders add column if not exists affiliate_id uuid references public.affiliates (user_id) on delete set null;

create table if not exists public.affiliate_payouts (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references public.affiliates (user_id) on delete cascade,
  amount int not null check (amount > 0),
  transfer_note text,
  paid_by uuid references auth.users (id) on delete set null,
  paid_at timestamptz not null default now()
);

create table if not exists public.affiliate_commissions (
  id uuid primary key default gen_random_uuid(),
  affiliate_id uuid not null references public.affiliates (user_id) on delete cascade,
  order_id uuid not null unique references public.orders (id) on delete cascade,
  product text not null,
  order_amount int not null,
  percent int not null,
  amount int not null check (amount >= 0),
  status text not null default 'unpaid' check (status in ('unpaid', 'paid', 'cancelled')),
  payout_id uuid references public.affiliate_payouts (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists affiliate_commissions_aff_idx on public.affiliate_commissions (affiliate_id, created_at desc);

-- ---------------------------------------------------------------------
-- 3. PROTEKSI KOLOM: affiliate tidak bisa approve diri sendiri
-- ---------------------------------------------------------------------
-- sengaja BUKAN security definer: current_user = peran pemanggil (authenticated / service_role)
create or replace function public.protect_affiliate_columns()
returns trigger language plpgsql set search_path = public as $$
begin
  if public.is_admin() or current_user in ('service_role', 'postgres', 'supabase_admin') then
    if tg_op = 'UPDATE' and new.status = 'approved' and old.status <> 'approved' then
      new.approved_at = now();
    end if;
    return new;
  end if;
  if tg_op = 'INSERT' then
    if not (select is_open from public.affiliate_settings where id) then
      raise exception 'Pendaftaran affiliate lagi ditutup';
    end if;
    new.status = 'pending';
    new.commission_percent = null;
    new.admin_note = null;
    new.approved_at = null;
  else
    new.status = old.status;
    new.commission_percent = old.commission_percent;
    new.admin_note = old.admin_note;
    new.approved_at = old.approved_at;
    new.user_id = old.user_id;
    if old.status = 'approved' then new.code = old.code; end if;  -- link yang udah dibagikan jangan berubah
  end if;
  new.code = lower(new.code);
  return new;
end;
$$;
drop trigger if exists trg_protect_affiliate on public.affiliates;
create trigger trg_protect_affiliate before insert or update on public.affiliates
  for each row execute function public.protect_affiliate_columns();

do $$
declare t text;
begin
  foreach t in array array['affiliates','affiliate_settings']
  loop
    execute format('drop trigger if exists trg_touch_%1$s on public.%1$s', t);
    execute format('create trigger trg_touch_%1$s before update on public.%1$s for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 4. FUNGSI
-- ---------------------------------------------------------------------
-- dipanggil server saat ada yang buka link ?ref=kode
create or replace function public.track_affiliate_click(p_code text)
returns boolean language plpgsql security definer set search_path = public as $$
declare aff uuid;
begin
  select user_id into aff from public.affiliates where code = lower(p_code) and status = 'approved';
  if aff is null then return false; end if;
  insert into public.affiliate_clicks (affiliate_id) values (aff);
  return true;
end;
$$;
revoke all on function public.track_affiliate_click(text) from public, anon, authenticated;
grant execute on function public.track_affiliate_click(text) to service_role;

-- admin: tandai semua komisi belum dibayar milik 1 affiliate sudah ditransfer
create or replace function public.admin_pay_affiliate(p_affiliate uuid, p_note text)
returns int language plpgsql security definer set search_path = public as $$
declare total int; pid uuid;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select coalesce(sum(amount), 0) into total from public.affiliate_commissions
   where affiliate_id = p_affiliate and status = 'unpaid';
  if total <= 0 then return 0; end if;
  insert into public.affiliate_payouts (affiliate_id, amount, transfer_note, paid_by)
  values (p_affiliate, total, nullif(trim(p_note), ''), auth.uid()) returning id into pid;
  update public.affiliate_commissions set status = 'paid', payout_id = pid
   where affiliate_id = p_affiliate and status = 'unpaid';
  insert into public.activity_logs (user_id, action, detail)
  values (auth.uid(), 'admin_affiliate_payout', jsonb_build_object('title', 'Transfer komisi Rp' || total, 'affiliate', p_affiliate));
  return total;
end;
$$;
revoke all on function public.admin_pay_affiliate(uuid, text) from public, anon;
grant execute on function public.admin_pay_affiliate(uuid, text) to authenticated;

-- order lunas -> buka akses + catat komisi affiliate
create or replace function public.mark_order_paid(
  p_order_id uuid, p_invoice_id text, p_paid_amount int, p_method text, p_paid_at timestamptz, p_raw jsonb
) returns text
language plpgsql security definer set search_path = public
as $$
declare
  o public.orders;
  days int;
  aff public.affiliates;
  pct int;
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
         expires_at = case
           when days is null or pa.expires_at is null and pa.status = 'active' then null
           else greatest(coalesce(pa.expires_at, now()), now()) + make_interval(days => days)
         end;

  insert into public.activity_logs (user_id, action, detail)
  values (o.user_id, 'purchase', jsonb_build_object('title', 'Beli produk ' || o.product, 'order_id', o.id, 'amount', o.amount));

  -- komisi affiliate (bukan beli lewat link sendiri)
  if o.affiliate_id is not null and o.affiliate_id <> o.user_id then
    select * into aff from public.affiliates where user_id = o.affiliate_id and status = 'approved';
    if found then
      pct := coalesce(aff.commission_percent, (select commission_percent from public.affiliate_settings where id), 0);
      insert into public.affiliate_commissions (affiliate_id, order_id, product, order_amount, percent, amount)
      values (aff.user_id, o.id, o.product, o.amount, pct, floor(o.amount * pct / 100.0)::int)
      on conflict (order_id) do nothing;
    end if;
  end if;
  return 'ok';
end;
$$;
revoke all on function public.mark_order_paid(uuid, text, int, text, timestamptz, jsonb) from public, anon, authenticated;
grant execute on function public.mark_order_paid(uuid, text, int, text, timestamptz, jsonb) to service_role;

-- ringkasan buat dashboard affiliate (milik sendiri)
create or replace function public.my_affiliate_stats()
returns json language sql stable security definer set search_path = public as $$
  select json_build_object(
    'clicks', (select count(*) from public.affiliate_clicks where affiliate_id = auth.uid()),
    'clicks_30d', (select count(*) from public.affiliate_clicks where affiliate_id = auth.uid() and created_at > now() - interval '30 days'),
    'sales', (select count(*) from public.affiliate_commissions where affiliate_id = auth.uid() and status <> 'cancelled'),
    'unpaid', (select coalesce(sum(amount), 0) from public.affiliate_commissions where affiliate_id = auth.uid() and status = 'unpaid'),
    'paid', (select coalesce(sum(amount), 0) from public.affiliate_commissions where affiliate_id = auth.uid() and status = 'paid')
  );
$$;
revoke all on function public.my_affiliate_stats() from public, anon;
grant execute on function public.my_affiliate_stats() to authenticated;

-- ringkasan per affiliate buat admin
create or replace function public.admin_affiliate_summary()
returns table (affiliate_id uuid, clicks bigint, sales bigint, unpaid bigint, paid bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return query
  select a.user_id,
    (select count(*) from public.affiliate_clicks c where c.affiliate_id = a.user_id),
    (select count(*) from public.affiliate_commissions m where m.affiliate_id = a.user_id and m.status <> 'cancelled'),
    (select coalesce(sum(m.amount), 0) from public.affiliate_commissions m where m.affiliate_id = a.user_id and m.status = 'unpaid'),
    (select coalesce(sum(m.amount), 0) from public.affiliate_commissions m where m.affiliate_id = a.user_id and m.status = 'paid')
  from public.affiliates a;
end;
$$;
revoke all on function public.admin_affiliate_summary() from public, anon;
grant execute on function public.admin_affiliate_summary() to authenticated;

-- ---------------------------------------------------------------------
-- 5. RLS
-- ---------------------------------------------------------------------
alter table public.affiliate_settings enable row level security;
alter table public.affiliates enable row level security;
alter table public.affiliate_clicks enable row level security;
alter table public.affiliate_commissions enable row level security;
alter table public.affiliate_payouts enable row level security;

drop policy if exists "aff settings: baca" on public.affiliate_settings;
create policy "aff settings: baca" on public.affiliate_settings for select to anon, authenticated using (true);
drop policy if exists "aff settings: admin ubah" on public.affiliate_settings;
create policy "aff settings: admin ubah" on public.affiliate_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "affiliates: baca sendiri / admin" on public.affiliates;
create policy "affiliates: baca sendiri / admin" on public.affiliates for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists "affiliates: daftar sendiri" on public.affiliates;
create policy "affiliates: daftar sendiri" on public.affiliates for insert to authenticated
  with check (user_id = auth.uid() or public.is_admin());
drop policy if exists "affiliates: ubah sendiri / admin" on public.affiliates;
create policy "affiliates: ubah sendiri / admin" on public.affiliates for update to authenticated
  using (user_id = auth.uid() or public.is_admin()) with check (user_id = auth.uid() or public.is_admin());
drop policy if exists "affiliates: admin hapus" on public.affiliates;
create policy "affiliates: admin hapus" on public.affiliates for delete to authenticated using (public.is_admin());

drop policy if exists "aff clicks: admin baca" on public.affiliate_clicks;
create policy "aff clicks: admin baca" on public.affiliate_clicks for select to authenticated using (public.is_admin());

drop policy if exists "aff commissions: baca sendiri / admin" on public.affiliate_commissions;
create policy "aff commissions: baca sendiri / admin" on public.affiliate_commissions for select to authenticated
  using (affiliate_id = auth.uid() or public.is_admin());
drop policy if exists "aff commissions: admin ubah" on public.affiliate_commissions;
create policy "aff commissions: admin ubah" on public.affiliate_commissions for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "aff payouts: baca sendiri / admin" on public.affiliate_payouts;
create policy "aff payouts: baca sendiri / admin" on public.affiliate_payouts for select to authenticated
  using (affiliate_id = auth.uid() or public.is_admin());
