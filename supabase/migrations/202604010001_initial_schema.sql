create extension if not exists pgcrypto;

create type public.app_role as enum ('user', 'admin');
create type public.subscription_status as enum ('incomplete', 'trialing', 'active', 'past_due', 'canceled', 'unpaid', 'inactive');
create type public.billing_interval as enum ('month', 'year');
create type public.draw_status as enum ('draft', 'simulated', 'published', 'archived');
create type public.draw_mode as enum ('random', 'algorithmic');
create type public.match_tier as enum ('match_5', 'match_4', 'match_3');
create type public.winner_status as enum ('pending_proof', 'proof_submitted', 'approved', 'rejected');
create type public.payout_status as enum ('pending', 'processing', 'paid', 'failed');

create table public.charities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  website_url text,
  logo_url text,
  country_code text,
  category text,
  is_active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.app_role not null default 'user',
  full_name text,
  country_code text,
  preferred_currency text not null default 'USD',
  selected_charity_id uuid references public.charities(id),
  charity_percentage numeric(5,2) not null default 10.00 check (charity_percentage >= 10 and charity_percentage <= 100),
  marketing_opt_in boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subscription_plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  billing_interval public.billing_interval not null,
  currency text not null,
  unit_amount integer not null check (unit_amount > 0),
  stripe_price_id text not null unique,
  country_code text,
  is_active boolean not null default true
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  stripe_customer_id text not null,
  stripe_subscription_id text unique,
  plan_id uuid not null references public.subscription_plans(id),
  status public.subscription_status not null default 'inactive',
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  canceled_at timestamptz,
  last_webhook_event_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, stripe_customer_id)
);

create table public.scores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  score_date date not null,
  stableford_score integer not null check (stableford_score between 1 and 45),
  created_at timestamptz not null default now()
);
create index scores_user_created_idx on public.scores(user_id, score_date desc, created_at desc);

create table public.draws (
  id uuid primary key default gen_random_uuid(),
  draw_month date not null unique,
  mode public.draw_mode not null,
  status public.draw_status not null default 'draft',
  winning_scores integer[] not null check (array_length(winning_scores, 1) = 5),
  active_user_count integer not null default 0,
  gross_subscription_pool integer not null default 0,
  charity_total integer not null default 0,
  prize_pool_total integer not null default 0,
  rollover_from_previous integer not null default 0,
  prize_pool_match_5 integer not null default 0,
  prize_pool_match_4 integer not null default 0,
  prize_pool_match_3 integer not null default 0,
  executed_at timestamptz,
  published_at timestamptz,
  created_by uuid references public.profiles(id),
  notes text
);

create table public.draw_entries (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references public.draws(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  score_snapshot integer[] not null check (array_length(score_snapshot, 1) = 5),
  matched_count integer not null default 0 check (matched_count between 0 and 5),
  entered_at timestamptz not null default now(),
  unique (draw_id, user_id)
);

create table public.winners (
  id uuid primary key default gen_random_uuid(),
  draw_id uuid not null references public.draws(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  draw_entry_id uuid not null references public.draw_entries(id) on delete cascade,
  tier public.match_tier not null,
  prize_amount integer not null default 0,
  status public.winner_status not null default 'pending_proof',
  proof_storage_path text,
  proof_uploaded_at timestamptz,
  admin_reviewed_by uuid references public.profiles(id),
  admin_reviewed_at timestamptz,
  rejection_reason text,
  created_at timestamptz not null default now()
);

create table public.payouts (
  id uuid primary key default gen_random_uuid(),
  winner_id uuid not null unique references public.winners(id) on delete cascade,
  payout_status public.payout_status not null default 'pending',
  amount integer not null,
  currency text not null,
  provider text not null default 'manual',
  external_reference text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.email_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  template_key text not null,
  provider_message_id text,
  status text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  event_id text not null unique,
  event_type text not null,
  payload jsonb not null,
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    full_name,
    selected_charity_id,
    charity_percentage
  )
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    nullif(new.raw_user_meta_data->>'selected_charity_id', '')::uuid,
    coalesce((new.raw_user_meta_data->>'charity_percentage')::numeric, 10)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.charities enable row level security;
alter table public.subscription_plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.scores enable row level security;
alter table public.draws enable row level security;
alter table public.draw_entries enable row level security;
alter table public.winners enable row level security;
alter table public.payouts enable row level security;

create policy "public charities read active"
on public.charities for select
using (is_active = true);

create policy "users can read own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "users can insert own profile"
on public.profiles for insert
with check (auth.uid() = id);

create policy "users can update own profile"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "admins manage profiles"
on public.profiles for all
using (public.is_admin())
with check (public.is_admin());

create policy "admins manage charities"
on public.charities for all
using (public.is_admin())
with check (public.is_admin());

create policy "users can read plans"
on public.subscription_plans for select
using (true);

create policy "admins manage plans"
on public.subscription_plans for all
using (public.is_admin())
with check (public.is_admin());

create policy "users can read own subscriptions"
on public.subscriptions for select
using (auth.uid() = user_id);

create policy "admins manage subscriptions"
on public.subscriptions for all
using (public.is_admin())
with check (public.is_admin());

create policy "users can read own scores"
on public.scores for select
using (auth.uid() = user_id);

create policy "users can insert own scores"
on public.scores for insert
with check (auth.uid() = user_id);

create policy "users can update own scores"
on public.scores for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "users can delete own scores"
on public.scores for delete
using (auth.uid() = user_id);

create policy "admins manage scores"
on public.scores for all
using (public.is_admin())
with check (public.is_admin());

create policy "users can read published draws"
on public.draws for select
using (status = 'published' or public.is_admin());

create policy "admins manage draws"
on public.draws for all
using (public.is_admin())
with check (public.is_admin());

create policy "users can read own draw entries"
on public.draw_entries for select
using (auth.uid() = user_id or public.is_admin());

create policy "admins manage draw entries"
on public.draw_entries for all
using (public.is_admin())
with check (public.is_admin());

create policy "users can read own winners"
on public.winners for select
using (auth.uid() = user_id);

create policy "admins manage winners"
on public.winners for all
using (public.is_admin())
with check (public.is_admin());

create policy "users can read own payouts"
on public.payouts for select
using (
  exists (
    select 1 from public.winners
    where public.winners.id = payouts.winner_id
      and public.winners.user_id = auth.uid()
  )
);

create policy "admins manage payouts"
on public.payouts for all
using (public.is_admin())
with check (public.is_admin());
