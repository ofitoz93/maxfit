-- MAX-FİT web sitesi veritabanı şeması
-- Supabase > SQL Editor'de bir kez çalıştırın.

create table if not exists public.documents (
  collection text not null,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (collection, id)
);

create index if not exists documents_collection_idx on public.documents (collection);

-- Güvenlik: Tabloya yalnızca sunucu (service_role anahtarı) erişir.
-- RLS açık ve hiç politika yok => tarayıcıdan (anon anahtar) okuma/yazma yapılamaz.
alter table public.documents enable row level security;

-- Görsel ve PDF yüklemeleri için herkese açık okunabilir depolama alanı
insert into storage.buckets (id, name, public)
values ('uploads', 'uploads', true)
on conflict (id) do nothing;
