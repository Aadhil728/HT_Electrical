-- HT Electrical & Multi Center: database schema.
-- Run once in Supabase: SQL Editor -> New query -> paste this whole file -> Run.
-- Shapes match the website's own Product and Order types, so the app reads and writes them directly.

create table if not exists public.products (
  id            text primary key,                       -- URL id, e.g. "fan-086"
  code          text not null unique,
  name          text not null,
  category      text not null,
  price         numeric(12,2),                          -- null = "Ask for price"
  image         text not null default '',
  images        jsonb not null default '[]'::jsonb,     -- up to 5 photo URLs
  variant_label text,
  variants      jsonb not null default '[]'::jsonb,     -- [{id,label,price}]
  highlights    jsonb not null default '[]'::jsonb,     -- ["Key feature", ...]
  description   text not null default '',
  stock_status  text not null default 'in_stock' check (stock_status in ('in_stock','low_stock','out_of_stock','preorder')),
  featured      boolean not null default false,
  new_arrival   boolean not null default false,
  warranty      text,
  published     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists products_category_idx on public.products (category);
create index if not exists products_published_idx on public.products (published);

create table if not exists public.orders (
  id              text primary key,                     -- order number, e.g. "HT-20261212-0076"
  customer_name   text not null,
  phone           text not null,
  district        text not null default '',
  delivery_method text not null check (delivery_method in ('delivery','pickup')),
  address         text not null default '',
  notes           text not null default '',
  lines           jsonb not null,                       -- snapshot of ordered items and prices
  subtotal        numeric(12,2) not null default 0,
  status          text not null default 'new' check (status in ('new','contacted','confirmed','preparing','dispatched','delivered','cancelled')),
  cancelled_at    timestamptz,
  cancel_reason   text,
  history         jsonb not null default '[]'::jsonb,   -- [{status, at, note}]
  created_at      timestamptz not null default now()
);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_created_idx on public.orders (created_at desc);

-- Row level security: the public (browser) key may only READ published products.
-- Orders have no public policy at all, so customer details can never be read from the browser.
-- The website server uses the secret key, which bypasses these rules for admin work and order creation.
alter table public.products enable row level security;
alter table public.orders enable row level security;
drop policy if exists "Published products are public" on public.products;
create policy "Published products are public" on public.products for select using (published = true);
