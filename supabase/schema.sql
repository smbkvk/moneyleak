create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  name text,
  monthly_income numeric,
  monthly_budget numeric,
  main_goal text,
  currency text default '₽',
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric not null,
  category text not null,
  description text,
  date date not null,
  created_at timestamp with time zone default now()
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  target_amount numeric not null,
  current_amount numeric default 0,
  deadline date,
  created_at timestamp with time zone default now()
);

create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null,
  duration_days integer not null,
  estimated_savings numeric default 0,
  start_date date,
  status text not null default 'not_started',
  created_at timestamp with time zone default now()
);

create table if not exists public.incomes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric not null,
  source text not null,
  description text,
  date date not null,
  created_at timestamp with time zone default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  type text not null default 'expense',
  icon text,
  color text,
  is_default boolean default false,
  created_at timestamp with time zone default now()
);

create table if not exists public.category_budgets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  category text not null,
  monthly_limit numeric not null,
  created_at timestamp with time zone default now()
);

create table if not exists public.recurring_payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  amount numeric not null,
  category text not null,
  description text,
  frequency text not null default 'monthly',
  next_payment_date date not null,
  is_active boolean default true,
  created_at timestamp with time zone default now()
);

create table if not exists public.goal_contributions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_id uuid not null references public.goals(id) on delete cascade,
  amount numeric not null,
  type text not null default 'deposit',
  description text,
  date date not null,
  created_at timestamp with time zone default now()
);

alter table public.challenges add column if not exists end_date date;
alter table public.challenges add column if not exists completed_at timestamp with time zone;
alter table public.challenges add column if not exists failed_at timestamp with time zone;
alter table public.challenges add column if not exists fail_reason text;
alter table public.challenges add column if not exists violations_count integer default 0;

alter table public.profiles enable row level security;
alter table public.expenses enable row level security;
alter table public.goals enable row level security;
alter table public.challenges enable row level security;
alter table public.incomes enable row level security;
alter table public.categories enable row level security;
alter table public.category_budgets enable row level security;
alter table public.recurring_payments enable row level security;
alter table public.goal_contributions enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_delete_own" on public.profiles;
drop policy if exists "expenses_select_own" on public.expenses;
drop policy if exists "expenses_insert_own" on public.expenses;
drop policy if exists "expenses_update_own" on public.expenses;
drop policy if exists "expenses_delete_own" on public.expenses;
drop policy if exists "goals_select_own" on public.goals;
drop policy if exists "goals_insert_own" on public.goals;
drop policy if exists "goals_update_own" on public.goals;
drop policy if exists "goals_delete_own" on public.goals;
drop policy if exists "challenges_select_own" on public.challenges;
drop policy if exists "challenges_insert_own" on public.challenges;
drop policy if exists "challenges_update_own" on public.challenges;
drop policy if exists "challenges_delete_own" on public.challenges;
drop policy if exists "incomes_select_own" on public.incomes;
drop policy if exists "incomes_insert_own" on public.incomes;
drop policy if exists "incomes_update_own" on public.incomes;
drop policy if exists "incomes_delete_own" on public.incomes;
drop policy if exists "categories_select_own" on public.categories;
drop policy if exists "categories_insert_own" on public.categories;
drop policy if exists "categories_update_own" on public.categories;
drop policy if exists "categories_delete_own" on public.categories;
drop policy if exists "category_budgets_select_own" on public.category_budgets;
drop policy if exists "category_budgets_insert_own" on public.category_budgets;
drop policy if exists "category_budgets_update_own" on public.category_budgets;
drop policy if exists "category_budgets_delete_own" on public.category_budgets;
drop policy if exists "recurring_payments_select_own" on public.recurring_payments;
drop policy if exists "recurring_payments_insert_own" on public.recurring_payments;
drop policy if exists "recurring_payments_update_own" on public.recurring_payments;
drop policy if exists "recurring_payments_delete_own" on public.recurring_payments;
drop policy if exists "goal_contributions_select_own" on public.goal_contributions;
drop policy if exists "goal_contributions_insert_own" on public.goal_contributions;
drop policy if exists "goal_contributions_update_own" on public.goal_contributions;
drop policy if exists "goal_contributions_delete_own" on public.goal_contributions;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = user_id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = user_id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = user_id);

create policy "expenses_select_own" on public.expenses for select using (auth.uid() = user_id);
create policy "expenses_insert_own" on public.expenses for insert with check (auth.uid() = user_id);
create policy "expenses_update_own" on public.expenses for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "expenses_delete_own" on public.expenses for delete using (auth.uid() = user_id);

create policy "goals_select_own" on public.goals for select using (auth.uid() = user_id);
create policy "goals_insert_own" on public.goals for insert with check (auth.uid() = user_id);
create policy "goals_update_own" on public.goals for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "goals_delete_own" on public.goals for delete using (auth.uid() = user_id);

create policy "challenges_select_own" on public.challenges for select using (auth.uid() = user_id);
create policy "challenges_insert_own" on public.challenges for insert with check (auth.uid() = user_id);
create policy "challenges_update_own" on public.challenges for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "challenges_delete_own" on public.challenges for delete using (auth.uid() = user_id);

create policy "incomes_select_own" on public.incomes for select using (auth.uid() = user_id);
create policy "incomes_insert_own" on public.incomes for insert with check (auth.uid() = user_id);
create policy "incomes_update_own" on public.incomes for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "incomes_delete_own" on public.incomes for delete using (auth.uid() = user_id);

create policy "categories_select_own" on public.categories for select using (auth.uid() = user_id);
create policy "categories_insert_own" on public.categories for insert with check (auth.uid() = user_id);
create policy "categories_update_own" on public.categories for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "categories_delete_own" on public.categories for delete using (auth.uid() = user_id);

create policy "category_budgets_select_own" on public.category_budgets for select using (auth.uid() = user_id);
create policy "category_budgets_insert_own" on public.category_budgets for insert with check (auth.uid() = user_id);
create policy "category_budgets_update_own" on public.category_budgets for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "category_budgets_delete_own" on public.category_budgets for delete using (auth.uid() = user_id);

create policy "recurring_payments_select_own" on public.recurring_payments for select using (auth.uid() = user_id);
create policy "recurring_payments_insert_own" on public.recurring_payments for insert with check (auth.uid() = user_id);
create policy "recurring_payments_update_own" on public.recurring_payments for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "recurring_payments_delete_own" on public.recurring_payments for delete using (auth.uid() = user_id);

create policy "goal_contributions_select_own" on public.goal_contributions for select using (auth.uid() = user_id);
create policy "goal_contributions_insert_own" on public.goal_contributions for insert with check (auth.uid() = user_id);
create policy "goal_contributions_update_own" on public.goal_contributions for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "goal_contributions_delete_own" on public.goal_contributions for delete using (auth.uid() = user_id);
