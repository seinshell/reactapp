-- Create a table for public profiles
create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text unique,
  mobile_number text,
  fin_code text,
  user_type text default 'customer' not null,
  subscription_status text default 'standard' not null,
  balance numeric default 0 not null,
  created_at timestamp with time zone default now()
);

-- Set up Row Level Security (RLS)
alter table profiles enable row level security;

-- Policy for authenticated users to view their own profile
create policy "Users can view their own profile."
  on profiles for select
  using (auth.uid() = id);

-- Policy for authenticated users to update their own profile
create policy "Users can update their own profile."
  on profiles for update
  using (auth.uid() = id);

-- Policy for admins to view all profiles
create policy "Admins can view all profiles."
  on profiles for select
  using (
    (select user_type from profiles where id = auth.uid()) = 'admin'
  );

-- Policy for admins to insert new profiles (e.g., for initial setup or specific admin actions)
create policy "Admins can insert profiles."
  on profiles for insert
  with check (
    (select user_type from profiles where id = auth.uid()) = 'admin'
  );

-- Policy for admins to update any profile
create policy "Admins can update any profile."
  on profiles for update
  using (
    (select user_type from profiles where id = auth.uid()) = 'admin'
  );

-- Policy for admins to delete any profile
create policy "Admins can delete any profile."
  on profiles for delete
  using (
    (select user_type from profiles where id = auth.uid()) = 'admin'
  );

-- This trigger ensures that a profile is created for every new user
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();