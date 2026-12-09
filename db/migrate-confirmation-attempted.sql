-- Run once in Supabase > SQL Editor.
alter table public.orders
  add column if not exists confirmation_attempted_at timestamptz;
