-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles (creators) - extends Supabase auth.users
create table profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  username text unique not null,
  display_name text,
  bio text,
  avatar_url text,
  instagram_handle text,
  whatsapp_number text,
  -- Bank account for Razorpay Route payouts
  bank_account_name text,
  bank_account_number text,
  bank_ifsc text,
  razorpay_contact_id text,   -- created via Route API
  razorpay_fund_account_id text, -- linked bank account in Route
  -- Subscription
  plan text default 'free' check (plan in ('free', 'pro')),
  plan_expires_at timestamptz,
  razorpay_subscription_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Products (digital plans/services a creator sells)
create table products (
  id uuid default uuid_generate_v4() primary key,
  creator_id uuid references profiles(id) on delete cascade not null,
  name text not null,
  description text,
  price integer not null, -- in paise (INR * 100)
  currency text default 'INR',
  delivery_type text not null check (delivery_type in ('email', 'whatsapp', 'both')),
  delivery_content text, -- text content, link, or instructions
  delivery_file_url text, -- PDF or file URL
  is_active boolean default true,
  slug text not null,
  created_at timestamptz default now(),
  unique(creator_id, slug)
);

-- Orders
create table orders (
  id uuid default uuid_generate_v4() primary key,
  product_id uuid references products(id) not null,
  creator_id uuid references profiles(id) not null,
  buyer_name text not null,
  buyer_email text not null,
  buyer_phone text,
  amount integer not null, -- in paise
  currency text default 'INR',
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  razorpay_signature text,
  status text default 'pending' check (status in ('pending', 'paid', 'delivered', 'failed')),
  delivered_at timestamptz,
  razorpay_transfer_id text,  -- Route transfer to creator's bank
  transferred_at timestamptz,
  created_at timestamptz default now()
);

-- Leads (people who showed interest but didn't buy)
create table leads (
  id uuid default uuid_generate_v4() primary key,
  creator_id uuid references profiles(id) on delete cascade not null,
  name text,
  email text,
  phone text,
  source text default 'storefront',
  created_at timestamptz default now()
);

-- RLS Policies
alter table profiles enable row level security;
alter table products enable row level security;
alter table orders enable row level security;
alter table leads enable row level security;

-- Profiles: creators can read/write their own
create policy "Profiles are viewable by everyone" on profiles for select using (true);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

-- Products: public read, creator write
create policy "Products are viewable by everyone" on products for select using (is_active = true);
create policy "Creators can manage own products" on products for all using (auth.uid() = creator_id);

-- Orders: creator sees their orders, service role writes
create policy "Creators can view own orders" on orders for select using (auth.uid() = creator_id);
create policy "Service role can insert orders" on orders for insert with check (true);
create policy "Service role can update orders" on orders for update using (true);

-- Leads: only creator sees their leads
create policy "Creators can view own leads" on leads for select using (auth.uid() = creator_id);
create policy "Anyone can insert leads" on leads for insert with check (true);

-- Function to auto-create profile on signup
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, username, display_name)
  values (
    new.id,
    split_part(new.email, '@', 1) || '_' || substr(new.id::text, 1, 6),
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
