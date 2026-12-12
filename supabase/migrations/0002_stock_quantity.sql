-- Stock management with real numbers.
-- Run once in Supabase: SQL Editor -> New query -> paste -> Run.
-- null = the shop does not count this product (availability is set by hand).
alter table public.products add column if not exists stock_qty integer check (stock_qty is null or stock_qty >= 0);
