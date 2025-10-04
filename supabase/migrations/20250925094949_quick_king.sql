-- Create Test User Account
-- Run this SQL in your Supabase SQL Editor

-- Insert test user into auth.users table
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token,
  aud,
  role
) VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'test@luxe.com',
  crypt('password123', gen_salt('bf')),
  now(),
  now(),
  now(),
  '',
  '',
  '',
  '',
  'authenticated',
  'authenticated'
);

-- Create user profile for the test user
INSERT INTO public.user_profiles (
  user_id,
  first_name,
  last_name,
  phone,
  gender
) VALUES (
  (SELECT id FROM auth.users WHERE email = 'test@luxe.com'),
  'Test',
  'User',
  '+1234567890',
  'other'
);

-- Add a default shipping address
INSERT INTO public.user_addresses (
  user_id,
  type,
  is_default,
  first_name,
  last_name,
  address_line_1,
  city,
  state,
  postal_code,
  country,
  phone
) VALUES (
  (SELECT id FROM auth.users WHERE email = 'test@luxe.com'),
  'shipping',
  true,
  'Test',
  'User',
  '123 Main Street',
  'New York',
  'NY',
  '10001',
  'United States',
  '+1234567890'
);