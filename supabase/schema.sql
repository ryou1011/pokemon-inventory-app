-- ============================================================
-- EXTENSIONS
-- ============================================================
create extension if not exists "pgcrypto";

-- ============================================================
-- PROFILES
-- Mirrors auth.users; created via trigger on signup
-- ============================================================
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  email       text not null default '',
  created_at  timestamptz not null default now()
);

-- Auto-create profile row when a new user signs up
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helper function: generate a random 6-character alphanumeric invite code (A-Z, 0-9)
create or replace function public.generate_invite_code()
returns text language sql volatile as $$
  select string_agg(
    substr('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', ceil(random() * 36)::int, 1),
    ''
  )
  from generate_series(1, 6);
$$;

-- ============================================================
-- WORKSPACES
-- ============================================================
create table public.workspaces (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  invite_code text unique not null default public.generate_invite_code(),
  created_by  uuid not null references public.profiles(id) on delete restrict,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- WORKSPACE MEMBERS
-- ============================================================
create table public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id      uuid not null references public.profiles(id) on delete cascade,
  joined_at    timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

-- ============================================================
-- TRANSACTIONS
-- ============================================================
create table public.transactions (
  id           uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  logged_by    uuid not null references public.profiles(id) on delete restrict,
  type         text not null check (type in ('buy', 'sell', 'trade')),
  occurred_at  timestamptz not null default now(),
  photo_url    text,
  notes        text,
  created_at   timestamptz not null default now()
);

-- ============================================================
-- TRANSACTION ITEMS
-- ============================================================
create table public.transaction_items (
  id             uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references public.transactions(id) on delete cascade,
  direction      text not null check (direction in ('in', 'out')),
  card_name      text not null,
  card_type      text not null check (card_type in ('single', 'slab')),
  condition      text,
  grade          text,
  price          numeric(10,2) not null default 0,
  cash_amount    numeric(10,2) not null default 0,
  created_at     timestamptz not null default now()
);

-- ============================================================
-- VIEWS
-- ============================================================

-- inventory: qty held per card identity per workspace
create or replace view public.inventory as
select
  t.workspace_id,
  ti.card_name,
  ti.card_type,
  ti.condition,
  ti.grade,
  sum(case when ti.direction = 'in'  then 1 else 0 end) -
  sum(case when ti.direction = 'out' then 1 else 0 end) as qty_held,
  avg(case when ti.direction = 'in' then ti.price end)  as avg_cost_basis
from public.transaction_items ti
join public.transactions t on t.id = ti.transaction_id
group by
  t.workspace_id,
  ti.card_name,
  ti.card_type,
  ti.condition,
  ti.grade;

-- pnl_summary: realized P&L per card identity per workspace
create or replace view public.pnl_summary as
select
  t.workspace_id,
  ti_out.card_name,
  ti_out.card_type,
  ti_out.condition,
  ti_out.grade,
  avg(ti_in.price)                          as avg_cost_basis,
  avg(ti_out.price)                         as avg_sale_price,
  sum(ti_out.price - ti_in.price)           as realized_pnl,
  count(*)                                  as units_sold
from public.transaction_items ti_out
join public.transactions t          on t.id = ti_out.transaction_id
-- match cost basis from most-recent acquisition by card identity
join public.transaction_items ti_in on
  ti_in.card_name  = ti_out.card_name  and
  ti_in.card_type  = ti_out.card_type  and
  coalesce(ti_in.condition, '') = coalesce(ti_out.condition, '') and
  coalesce(ti_in.grade, '')     = coalesce(ti_out.grade, '')     and
  ti_in.direction  = 'in'
join public.transactions t_in on
  t_in.id = ti_in.transaction_id and
  t_in.workspace_id = t.workspace_id
where ti_out.direction = 'out'
group by
  t.workspace_id,
  ti_out.card_name,
  ti_out.card_type,
  ti_out.condition,
  ti_out.grade;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table public.profiles          enable row level security;
alter table public.workspaces        enable row level security;
alter table public.workspace_members enable row level security;
alter table public.transactions      enable row level security;
alter table public.transaction_items enable row level security;

-- Helper: is the calling user a member of a workspace?
create or replace function public.is_workspace_member(ws_id uuid)
returns boolean language sql security definer as $$
  select exists (
    select 1 from public.workspace_members
    where workspace_id = ws_id and user_id = auth.uid()
  );
$$;

-- profiles: users can read/update their own row
create policy "profiles_select_own" on public.profiles
  for select using (id = auth.uid());
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid());
-- allow members to read each other's display names
create policy "profiles_select_members" on public.profiles
  for select using (
    exists (
      select 1 from public.workspace_members wm1
      join public.workspace_members wm2 on wm1.workspace_id = wm2.workspace_id
      where wm1.user_id = auth.uid() and wm2.user_id = profiles.id
    )
  );

-- workspaces: readable/writable by members
create policy "workspaces_select" on public.workspaces
  for select using (public.is_workspace_member(id));
create policy "workspaces_insert" on public.workspaces
  for insert with check (created_by = auth.uid());
create policy "workspaces_update" on public.workspaces
  for update using (public.is_workspace_member(id));

-- workspace_members: members can see their workspace's roster; anyone can insert (join)
create policy "wm_select" on public.workspace_members
  for select using (public.is_workspace_member(workspace_id));
create policy "wm_insert" on public.workspace_members
  for insert with check (user_id = auth.uid());

-- transactions: workspace members only
create policy "transactions_select" on public.transactions
  for select using (public.is_workspace_member(workspace_id));
create policy "transactions_insert" on public.transactions
  for insert with check (
    public.is_workspace_member(workspace_id) and logged_by = auth.uid()
  );
create policy "transactions_update" on public.transactions
  for update using (public.is_workspace_member(workspace_id));
create policy "transactions_delete" on public.transactions
  for delete using (public.is_workspace_member(workspace_id));

-- transaction_items: workspace members only (via parent transaction)
create policy "items_select" on public.transaction_items
  for select using (
    exists (
      select 1 from public.transactions t
      where t.id = transaction_id and public.is_workspace_member(t.workspace_id)
    )
  );
create policy "items_insert" on public.transaction_items
  for insert with check (
    exists (
      select 1 from public.transactions t
      where t.id = transaction_id and public.is_workspace_member(t.workspace_id)
    )
  );
create policy "items_update" on public.transaction_items
  for update using (
    exists (
      select 1 from public.transactions t
      where t.id = transaction_id and public.is_workspace_member(t.workspace_id)
    )
  );
create policy "items_delete" on public.transaction_items
  for delete using (
    exists (
      select 1 from public.transactions t
      where t.id = transaction_id and public.is_workspace_member(t.workspace_id)
    )
  );

-- ============================================================
-- STORAGE
-- ============================================================
-- Run this in the Supabase dashboard Storage section, or via the Management API:
-- 1. Create bucket "card-photos" with public = true
-- 2. Add storage policy: members can upload to their workspace folder
--    Path convention: {workspace_id}/{transaction_id}/{filename}
--
-- SQL (run in Supabase SQL editor under storage schema):
-- insert into storage.buckets (id, name, public) values ('card-photos', 'card-photos', true);
