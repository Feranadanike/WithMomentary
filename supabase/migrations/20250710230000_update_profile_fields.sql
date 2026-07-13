/*
  # Update Profile Fields for Better UX
  
  1. Changes
    - Make username optional (can be NULL)
    - Remove username constraint when NULL
    - Ensure display name (name field) can have spaces and special characters
    - Update display name to be primary identifier
  
  2. Security
    - Maintain existing RLS policies
    - Keep username unique when set
*/

-- Drop the existing username format constraint
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_username_format;

-- Add new constraint that only validates username IF it's not null
ALTER TABLE profiles ADD CONSTRAINT profiles_username_format 
CHECK (
  username IS NULL OR 
  (username ~ '^[a-zA-Z0-9_]{3,20}$')
);

-- Ensure name field has reasonable length (but allows spaces and special chars)
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_name_length;
ALTER TABLE profiles ADD CONSTRAINT profiles_name_length 
CHECK (
  name IS NULL OR 
  (length(trim(name)) >= 1 AND length(name) <= 100)
);

-- Create index for name searches (case-insensitive)
CREATE INDEX IF NOT EXISTS idx_profiles_name_lower ON profiles(LOWER(name));

-- Update the handle_new_user function to prioritize name over username
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (
    new.id, 
    new.email, 
    COALESCE(
      new.raw_user_meta_data->>'name', 
      split_part(new.email, '@', 1)
    )
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    name = COALESCE(EXCLUDED.name, profiles.name),
    updated_at = now();
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add comment for clarity
COMMENT ON COLUMN profiles.name IS 'Display name (can contain spaces, special characters). Primary identifier shown to users.';
COMMENT ON COLUMN profiles.username IS 'Optional unique username handle (alphanumeric and underscores only). Used for @mentions.';

