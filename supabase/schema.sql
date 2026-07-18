-- =============================================================================
-- schema.sql
-- Jalankan file ini di Supabase Dashboard -> SQL Editor -> New query -> Run
--
-- Membuat tabel `notes` dan menerapkan Row Level Security (RLS) sehingga
-- setiap pengguna HANYA bisa melihat/mengubah/menghapus catatan miliknya
-- sendiri. Ini adalah implementasi konkret dari prinsip IAM / least-privilege
-- di level database, terlepas dari kode frontend yang dipakai.
-- =============================================================================

-- 1. Tabel notes
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  content text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Index untuk mempercepat query "ambil semua notes milik user X"
create index if not exists notes_user_id_idx on public.notes (user_id);

-- 2. Trigger untuk otomatis update kolom updated_at setiap kali baris diubah
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_notes_updated_at on public.notes;
create trigger trg_notes_updated_at
  before update on public.notes
  for each row execute function public.set_updated_at();

-- 3. Aktifkan Row Level Security (WAJIB — tanpa ini, RLS tidak berlaku)
alter table public.notes enable row level security;

-- 4. Policy: user hanya boleh SELECT baris miliknya sendiri
drop policy if exists "Users can view own notes" on public.notes;
create policy "Users can view own notes"
  on public.notes for select
  using (auth.uid() = user_id);

-- 5. Policy: user hanya boleh INSERT dengan user_id = dirinya sendiri
drop policy if exists "Users can insert own notes" on public.notes;
create policy "Users can insert own notes"
  on public.notes for insert
  with check (auth.uid() = user_id);

-- 6. Policy: user hanya boleh UPDATE baris miliknya sendiri
drop policy if exists "Users can update own notes" on public.notes;
create policy "Users can update own notes"
  on public.notes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 7. Policy: user hanya boleh DELETE baris miliknya sendiri
drop policy if exists "Users can delete own notes" on public.notes;
create policy "Users can delete own notes"
  on public.notes for delete
  using (auth.uid() = user_id);

-- =============================================================================
-- Verifikasi cepat (jalankan manual setelah insert data uji):
--   select * from public.notes;              -- sebagai service_role: lihat semua
--   -- sebagai anon/user lain via API dengan anon key + JWT user berbeda,
--   -- baris user lain TIDAK akan muncul sama sekali (bukan error, tapi kosong).
-- =============================================================================
