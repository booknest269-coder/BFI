-- BookNest Database Schema for Supabase
-- Run this in the Supabase SQL Editor (https://app.supabase.com/project/_/sql)

-- Enable required extensions
create extension if not exists "uuid-ossp";

-- 1. Profiles (extends Supabase Auth users)
create table public.profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  email text,
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. Hotels
create table public.hotels (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  city text not null,
  country text not null,
  address text,
  description text,
  image_url text,
  rating numeric(2,1) default 0 check (rating >= 0 and rating <= 5),
  reviews_count integer default 0,
  stars integer default 3 check (stars >= 1 and stars <= 5),
  price_per_night integer not null default 0,
  amenities text[] default '{}',
  location_lat numeric,
  location_lng numeric,
  is_active boolean default true,
  created_at timestamptz default now()
);

-- 3. Rooms
create table public.rooms (
  id uuid default uuid_generate_v4() primary key,
  hotel_id uuid not null references public.hotels(id) on delete cascade,
  type text not null,
  guests integer not null default 1,
  beds integer not null default 1,
  size_sqft text,
  price_per_night integer not null default 0,
  is_available boolean default true,
  amenities text[] default '{}',
  created_at timestamptz default now()
);

-- 4. Bookings
create table public.bookings (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  hotel_id uuid not null references public.hotels(id) on delete cascade,
  room_id uuid references public.rooms(id) on delete set null,
  check_in date not null,
  check_out date not null,
  nights integer not null default 1,
  guests integer not null default 1,
  total_price integer not null default 0,
  status text default 'confirmed' check (status in ('confirmed', 'cancelled', 'completed', 'pending')),
  booking_reference text unique not null,
  created_at timestamptz default now()
);

-- 5. Reviews
create table public.reviews (
  id uuid default uuid_generate_v4() primary key,
  hotel_id uuid not null references public.hotels(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamptz default now(),
  unique(hotel_id, user_id) -- one review per user per hotel
);

-- 6. Payments
create table public.payments (
  id uuid default uuid_generate_v4() primary key,
  booking_id uuid not null references public.bookings(id) on delete cascade,
  amount integer not null default 0,
  status text default 'pending' check (status in ('pending', 'succeeded', 'failed', 'refunded')),
  transaction_id text,
  created_at timestamptz default now()
);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

alter table public.profiles enable row level security;
alter table public.hotels enable row level security;
alter table public.rooms enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;
alter table public.payments enable row level security;

-- Profiles: users can read their own, insert their own
create policy "Users can view their own profile"
  on public.profiles for select
  using ( auth.uid() = id );

create policy "Users can insert their own profile"
  on public.profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update their own profile"
  on public.profiles for update
  using ( auth.uid() = id );

-- Hotels: public can read active hotels; only service role can write
create policy "Public can view active hotels"
  on public.hotels for select
  using ( is_active = true );

-- Rooms: public can read
create policy "Public can view rooms"
  on public.rooms for select
  using ( true );

-- Bookings: users can read their own, insert their own
create policy "Users can view their own bookings"
  on public.bookings for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own bookings"
  on public.bookings for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own bookings"
  on public.bookings for update
  using ( auth.uid() = user_id );

-- Reviews: public can read; authenticated users can insert their own
create policy "Public can view reviews"
  on public.reviews for select
  using ( true );

create policy "Authenticated users can insert reviews"
  on public.reviews for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own reviews"
  on public.reviews for update
  using ( auth.uid() = user_id );

-- Payments: users can read payments for their own bookings
create policy "Users can view payments for their bookings"
  on public.payments for select
  using (
    exists (
      select 1 from public.bookings
      where bookings.id = payments.booking_id
        and bookings.user_id = auth.uid()
    )
  );

-- ============================================================
-- Indexes for performance
-- ============================================================
create index idx_hotels_city on public.hotels(city);
create index idx_hotels_active on public.hotels(is_active);
create index idx_rooms_hotel on public.rooms(hotel_id);
create index idx_bookings_user on public.bookings(user_id);
create index idx_bookings_hotel on public.bookings(hotel_id);
create index idx_reviews_hotel on public.reviews(hotel_id);
create index idx_payments_booking on public.payments(booking_id);
