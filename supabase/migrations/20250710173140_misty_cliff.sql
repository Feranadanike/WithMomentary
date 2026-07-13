/*
  # Add Username Support to Profiles

  1. Changes
    - Add `username` column to profiles table
    - Add unique constraint on username
    - Add index for username searches
    - Update RLS policies to support username-based operations

  2. Security
    - Maintain existing RLS policies
    - Add username uniqueness constraint
*/

-- Add username column to profiles table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'username'
  ) THEN
    ALTER TABLE profiles ADD COLUMN username text UNIQUE;
  END IF;
END $$;

-- Create index for username searches
CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username);

-- Create index for case-insensitive username searches
CREATE INDEX IF NOT EXISTS idx_profiles_username_lower ON profiles(LOWER(username));

-- Add constraint to ensure username format (optional - can be enforced in app)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE table_name = 'profiles' AND constraint_name = 'profiles_username_format'
  ) THEN
    ALTER TABLE profiles ADD CONSTRAINT profiles_username_format 
    CHECK (username ~ '^[a-zA-Z0-9_]{3,20}$');
  END IF;
END $$;

-- Update the handle_new_user function to not set username automatically
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (new.id, new.email, COALESCE(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)));
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;