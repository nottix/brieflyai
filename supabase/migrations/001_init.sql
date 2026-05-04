-- Users profile (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  full_name text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Users can view their own profile"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Subscriptions
create type subscription_status as enum ('active', 'canceled', 'past_due', 'trialing', 'free');

create table if not exists public.subscriptions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null unique,
  stripe_customer_id text,
  stripe_subscription_id text,
  status subscription_status default 'free' not null,
  current_period_end timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.subscriptions enable row level security;

create policy "Users can view their own subscription"
  on public.subscriptions for select using (auth.uid() = user_id);

-- Briefs
create table if not exists public.briefs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  keyword text not null,
  language text not null default 'en',
  tone text not null default 'professional',
  content jsonb not null,
  created_at timestamptz default now()
);

alter table public.briefs enable row level security;

create policy "Users can view their own briefs"
  on public.briefs for select using (auth.uid() = user_id);

create policy "Users can insert their own briefs"
  on public.briefs for insert with check (auth.uid() = user_id);

create policy "Users can delete their own briefs"
  on public.briefs for delete using (auth.uid() = user_id);

-- Helper: count briefs this month
create or replace function public.count_briefs_this_month(p_user_id uuid)
returns integer language sql security definer
as $$
  select count(*)::integer from public.briefs
  where user_id = p_user_id
    and created_at >= date_trunc('month', now());
$$;
