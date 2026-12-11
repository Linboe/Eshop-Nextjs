-- Saved delivery details: the checkout fills them in for returning customers.
-- Run once in Supabase > SQL Editor. Safe to run twice. Nothing is deleted.
alter table public.profiles add column if not exists delivery_name text;
alter table public.profiles add column if not exists address text;
alter table public.profiles add column if not exists postcode text;
alter table public.profiles add column if not exists city text;
