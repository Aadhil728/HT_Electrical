create extension if not exists pgcrypto;

create type public.stock_status as enum ('in_stock', 'low_stock', 'out_of_stock', 'preorder');
create type public.order_status as enum ('new', 'contacted', 'confirmed', 'preparing', 'dispatched', 'delivered', 'cancelled');

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  display_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id),
  code text not null unique,
  name text not null,
  slug text not null unique,
  description text not null default '',
  price numeric(12,2),
  show_price boolean not null default true,
  stock_status public.stock_status not null default 'in_stock',
  warranty text,
  image_url text,
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  phone text not null,
  district text,
  address text,
  delivery_method text not null check (delivery_method in ('delivery','pickup')),
  notes text,
  subtotal numeric(12,2) not null default 0,
  status public.order_status not null default 'new',
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id),
  product_code text not null,
  product_name text not null,
  unit_price numeric(12,2),
  quantity integer not null check (quantity > 0),
  image_url text
);

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "Published categories are public" on public.categories for select using (active = true);
create policy "Published products are public" on public.products for select using (published = true);

-- Admin write policies and server-side order creation are added after the owner's auth account is created.
