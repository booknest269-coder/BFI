# BookNest — Supabase Backend Setup Guide

Follow these steps to connect your BookNest website to a free Supabase backend.

## Step 1: Create a Supabase account (5 minutes)

1. Go to **[supabase.com](https://supabase.com)** and sign up (free tier, no credit card required).
2. Click **"New Project"**.
3. Give your project a name (e.g., `booknest`), choose a region near you, and set a database password.
4. Wait ~1 minute for the project to be provisioned.

## Step 2: Get your API keys

1. In your Supabase dashboard, go to **Settings → API**.
2. Copy these two values:
   - **Project URL** (e.g., `https://abcdefghijklmnop.supabase.co`)
   - **Project API keys → anon public** (starts with `eyJ...`)

## Step 3: Configure BookNest

1. Open `booknest/js/supabase-config.js` in a text editor.
2. Replace the placeholder values:

```javascript
window.SUPABASE_CONFIG = {
  supabaseUrl: 'https://YOUR_PROJECT_REF.supabase.co',
  supabaseAnonKey: 'YOUR_ANON_PUBLIC_KEY_HERE'
};
```

Becomes:

```javascript
window.SUPABASE_CONFIG = {
  supabaseUrl: 'https://abcdefghijklmnop.supabase.co',
  supabaseAnonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
};
```

3. Save the file.

## Step 4: Set up the database

1. In your Supabase dashboard, go to the **SQL Editor** (left sidebar).
2. Click **"New query"**.
3. Copy the entire contents of `booknest/supabase-schema.sql` and paste it into the editor.
4. Click **"Run"** to create all tables, indexes, and security policies.

## Step 5: Test your site

Open `booknest/index.html` in your browser. If Supabase is configured, you'll see `✅ Supabase connected` in the browser console (F12 → Console). The site will fall back to mock data automatically if Supabase isn't configured.

## Step 6: Host on GitHub Pages

1. Create a new repository on GitHub (e.g., `booknest`).
2. Upload all files from the `booknest/` folder (do NOT upload `supabase-schema.sql` — that's just for setup).
3. Go to **Settings → Pages** in your GitHub repo.
4. Under "Build and deployment", set Source to "Deploy from a branch" and select `main` / `root`.
5. Click **Save**. Your site will be live at `https://yourusername.github.io/booknest/`.

## Important: Security note about your anon key

The `anon` key is safe to expose in frontend code — it's designed for browser/mobile use. Row Level Security (RLS) policies in the SQL schema ensure users can only read/write their own data. **Never** expose the `service_role` key in the frontend.

## File structure after setup

```
booknest/
├── index.html
├── search.html
├── hotel.html
├── booking.html
├── confirmation.html
├── login.html
├── signup.html
├── bookings.html
├── 404.html
├── supabase-schema.sql       <- run this once in Supabase SQL Editor
├── SETUP_SUPABASE.md         <- this file
├── manifest.json
├── robots.txt
├── sitemap.xml
├── locales/en.json
├── css/style.css
└── js/
    ├── supabase-config.js    <- add your keys here
    ├── supabase-service.js   <- all Supabase operations
    ├── data.js               <- mock data + Supabase loading
    └── main.js               <- UI logic
```

## What works now

With Supabase connected, you get:
- ✅ Real user sign up / sign in / sign out
- ✅ Real hotel data stored in PostgreSQL
- ✅ Real bookings tied to authenticated users
- ✅ Row Level Security (users only see their own bookings)
- ✅ Mock data fallback if Supabase isn't configured

## What you can add next

- Stripe integration for real payments (Stripe test mode is free)
- Email confirmations (Supabase has built-in email templates)
- Admin dashboard for hotel owners (add an `is_admin` column to profiles)
- More cities/hotels via the Supabase dashboard table editor
