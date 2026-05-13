<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/bc957877-21b7-48d5-b148-c438b58dbb03

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

## Backend Setup (Supabase)

To enable the dynamic Admin Panel and Product Management:

1. Create a project at [Supabase](https://supabase.com).
2. In the **SQL Editor**, run the following script to create the `products` table:

```sql
create table products (
  id bigint primary key generated always as identity,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  name text not null,
  description text,
  price text not null,
  image_url text,
  tag text,
  notes jsonb default '{"top": "", "heart": "", "base": ""}'::jsonb,
  ingredients text,
  ritual text,
  stock_status boolean default true
);

-- Enable Row Level Security
alter table products enable row level security;

-- Create policies (Adjust based on your needs)
create policy "Allow public read access" on products
  for select using (true);

create policy "Allow authenticated moderator access" on products
  for all using (auth.role() = 'authenticated');
```

3. Go to **Project Settings > API** and copy your `URL` and `anon public key`.
4. Create a `.env` file based on `.env.example` and paste your keys.

## Admin Access
- Navigate to `/admin` to log in.
- You must create a user in **Authentication > Users** in the Supabase dashboard to gain entry.

