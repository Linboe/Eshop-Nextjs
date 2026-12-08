-- Stage 2 database changes. Run once in Supabase > SQL Editor.

-- 1. Stock on products
alter table public.products
  add column if not exists stock integer not null default 10;

alter table public.products drop constraint if exists products_stock_check;
alter table public.products
  add constraint products_stock_check check (stock >= 0);

-- 2. Order statuses: drop the old status check, turn 'placed' into 'paid', add the new check
do $$
declare c record;
begin
  for c in
    select conname from pg_constraint
    where conrelid = 'public.orders'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%status%'
  loop
    execute format('alter table public.orders drop constraint %I', c.conname);
  end loop;
end $$;

update public.orders set status = 'paid' where status = 'placed';

alter table public.orders alter column status set default 'pending';
alter table public.orders
  add constraint orders_status_check
  check (status in ('pending', 'paid', 'cancelled'));

-- 3. New columns on orders
alter table public.orders add column if not exists stripe_session_id text;
alter table public.orders add column if not exists paid_at timestamptz;
alter table public.orders add column if not exists confirmation_sent_at timestamptz;

create unique index if not exists orders_stripe_session_id_key
  on public.orders (stripe_session_id);