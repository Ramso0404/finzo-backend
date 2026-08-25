-- ============================================
-- Finzo - Esquema de base de datos (PostgreSQL)
-- Copia y pega esto en el "SQL Editor" de Supabase
-- ============================================

create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text not null,
  created_at timestamptz default now()
);

create table if not exists movimientos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  descripcion text not null,
  tipo text not null check (tipo in ('ingreso','gasto-fijo','gasto-variable')),
  categoria text not null,
  monto numeric(12,2) not null check (monto > 0),
  fecha date not null,
  created_at timestamptz default now()
);

create table if not exists tarjetas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  banco text not null,
  alias text default '',
  ultimos text not null,
  limite numeric(12,2) not null check (limite > 0),
  saldo numeric(12,2) not null default 0,
  dia_pago int not null check (dia_pago between 1 and 31),
  aviso_dias int not null default 5,
  created_at timestamptz default now()
);

create table if not exists metas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users(id) on delete cascade,
  nombre text not null,
  objetivo numeric(12,2) not null check (objetivo > 0),
  actual numeric(12,2) not null default 0,
  created_at timestamptz default now()
);

create index if not exists idx_movimientos_user on movimientos(user_id);
create index if not exists idx_tarjetas_user on tarjetas(user_id);
create index if not exists idx_metas_user on metas(user_id);
