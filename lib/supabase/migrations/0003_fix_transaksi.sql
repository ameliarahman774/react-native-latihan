-- ============================================================
-- Perbaikan tabel transaksi untuk dompet lama (id bigint)
-- Aman dijalankan ulang: hanya membuat tabel/kolom/policy
-- yang belum ada, tidak menghapus data.
-- ============================================================

create extension if not exists pgcrypto;

do $$
declare
    dompet_id_type text;
begin
    select format_type(a.atttypid, a.atttypmod)
      into dompet_id_type
      from pg_attribute a
      join pg_class c on c.oid = a.attrelid
      join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public'
       and c.relname = 'dompet'
       and a.attname = 'id'
       and a.attnum > 0
       and not a.attisdropped;

    if dompet_id_type is null then
        raise exception 'Tabel public.dompet tidak ditemukan';
    end if;

    if not exists (
        select 1 from pg_class c
        join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relname = 'transaksi'
    ) then
        execute format(
            'create table public.transaksi (
                id uuid primary key default gen_random_uuid(),
                user_id uuid references auth.users (id) on delete set null,
                dompet_id %s not null references public.dompet (id) on delete cascade,
                type text not null check (type in (''in'', ''out'')),
                amount numeric(18, 0) not null check (amount > 0),
                method text not null,
                note text,
                transaction_at timestamptz not null default now(),
                receipt_name text,
                created_at timestamptz not null default now(),
                updated_at timestamptz not null default now()
            )',
            dompet_id_type
        );
    end if;
end $$;

alter table public.transaksi
  add column if not exists user_id uuid references auth.users(id) on delete set null,
  add column if not exists type text,
  add column if not exists amount numeric(18,0),
  add column if not exists method text,
  add column if not exists note text,
  add column if not exists transaction_at timestamptz not null default now(),
  add column if not exists receipt_name text,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

create index if not exists transaksi_dompet_id_idx on public.transaksi (dompet_id);
create index if not exists transaksi_user_id_idx on public.transaksi (user_id);
create index if not exists transaksi_dompet_waktu_idx on public.transaksi (dompet_id, transaction_at desc);

alter table public.transaksi enable row level security;

drop policy if exists "transaksi_select_own" on public.transaksi;
create policy "transaksi_select_own" on public.transaksi for select
  to authenticated using (auth.uid() = user_id);

drop policy if exists "transaksi_insert_own" on public.transaksi;
create policy "transaksi_insert_own" on public.transaksi for insert
  to authenticated with check (auth.uid() = user_id);

drop policy if exists "transaksi_update_own" on public.transaksi;
create policy "transaksi_update_own" on public.transaksi for update
  to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "transaksi_delete_own" on public.transaksi;
create policy "transaksi_delete_own" on public.transaksi for delete
  to authenticated using (auth.uid() = user_id);

grant select, insert, update, delete on public.transaksi to authenticated;

notify pgrst, 'reload schema';
