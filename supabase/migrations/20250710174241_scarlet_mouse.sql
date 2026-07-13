/*
  # Fix Username Setup Issue

  1. Changes
    - Update handle_new_user function to ensure profile creation works properly
    - Add function to create profile if it doesn't exist
    - Ensure username can be set after profile creation

  2. Security
    - Maintain existing RLS policies
    - Ensure users can only update their own profiles
*/

-- Function to ensure profile exists for a user
CREATE OR REPLACE FUNCTION public.ensure_profile_exists(user_id uuid, user_email text, user_name text DEFAULT NULL)
RETURNS void AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (user_id, user_email, COALESCE(user_name, split_part(user_email, '@', 1)))
  ON CONFLICT (id) DO NOTHING;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update the handle_new_user function to be more robust
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (
    new.id, 
    new.email, 
    COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1))
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    name = COALESCE(EXCLUDED.name, profiles.name),
    updated_at = now();
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add policy to allow users to create their own profile if it doesn't exist
CREATE POLICY "Users can insert own profile if not exists" ON profiles
  FOR INSERT TO authenticated 
  WITH CHECK (auth.uid() = id);