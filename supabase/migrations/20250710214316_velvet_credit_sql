/*
  # Add Invite Codes System

  1. New Tables
    - `invite_codes` - Store user invite codes and track usage

  2. Security
    - Enable RLS on invite_codes table
    - Add policies for users to manage their own codes

  3. Features
    - Unique invite codes per user
    - Track code usage and creation
    - Automatic friend relationship creation
*/

-- Invite codes table
CREATE TABLE IF NOT EXISTS invite_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  code text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now(),
  used_count integer DEFAULT 0,
  is_active boolean DEFAULT true
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_invite_codes_user_id ON invite_codes(user_id);
CREATE INDEX IF NOT EXISTS idx_invite_codes_code ON invite_codes(code);

-- Enable Row Level Security
ALTER TABLE invite_codes ENABLE ROW LEVEL SECURITY;

-- Invite codes policies
CREATE POLICY "Users can view their own invite codes" ON invite_codes
  FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Users can create their own invite codes" ON invite_codes
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update their own invite codes" ON invite_codes
  FOR UPDATE TO authenticated USING (user_id = auth.uid());

CREATE POLICY "Anyone can view active invite codes for joining" ON invite_codes
  FOR SELECT TO authenticated USING (is_active = true);

-- Function to generate unique invite code
CREATE OR REPLACE FUNCTION generate_invite_code()
RETURNS text AS $$
DECLARE
  code text;
  exists boolean;
BEGIN
  LOOP
    -- Generate 8-character alphanumeric code
    code := upper(substring(md5(random()::text) from 1 for 8));
    
    -- Check if code already exists
    SELECT EXISTS(SELECT 1 FROM invite_codes WHERE invite_codes.code = code) INTO exists;
    
    -- If code doesn't exist, return it
    IF NOT exists THEN
      RETURN code;
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to create or get user's invite code
CREATE OR REPLACE FUNCTION get_or_create_invite_code(user_uuid uuid)
RETURNS text AS $$
DECLARE
  existing_code text;
  new_code text;
BEGIN
  -- Check if user already has an active invite code
  SELECT code INTO existing_code 
  FROM invite_codes 
  WHERE user_id = user_uuid AND is_active = true 
  LIMIT 1;
  
  -- If code exists, return it
  IF existing_code IS NOT NULL THEN
    RETURN existing_code;
  END IF;
  
  -- Generate new code
  new_code := generate_invite_code();
  
  -- Insert new invite code
  INSERT INTO invite_codes (user_id, code)
  VALUES (user_uuid, new_code);
  
  RETURN new_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to use invite code and create friendship
CREATE OR REPLACE FUNCTION use_invite_code(code_to_use text, joining_user_id uuid)
RETURNS json AS $$
DECLARE
  invite_owner_id uuid;
  friendship_exists boolean;
  result json;
BEGIN
  -- Find the owner of the invite code
  SELECT user_id INTO invite_owner_id
  FROM invite_codes
  WHERE code = code_to_use AND is_active = true;
  
  -- If code doesn't exist or is inactive
  IF invite_owner_id IS NULL THEN
    RETURN json_build_object('success', false, 'error', 'Invalid or expired invite code');
  END IF;
  
  -- Check if user is trying to use their own code
  IF invite_owner_id = joining_user_id THEN
    RETURN json_build_object('success', false, 'error', 'You cannot use your own invite code');
  END IF;
  
  -- Check if friendship already exists
  SELECT EXISTS(
    SELECT 1 FROM friends 
    WHERE (user_id = invite_owner_id AND friend_id = joining_user_id)
       OR (user_id = joining_user_id AND friend_id = invite_owner_id)
  ) INTO friendship_exists;
  
  IF friendship_exists THEN
    RETURN json_build_object('success', false, 'error', 'You are already friends with this user');
  END IF;
  
  -- Create friendship (automatically accepted)
  INSERT INTO friends (user_id, friend_id, status)
  VALUES (joining_user_id, invite_owner_id, 'accepted');
  
  -- Create reverse friendship
  INSERT INTO friends (user_id, friend_id, status)
  VALUES (invite_owner_id, joining_user_id, 'accepted');
  
  -- Update invite code usage count
  UPDATE invite_codes 
  SET used_count = used_count + 1 
  WHERE code = code_to_use;
  
  -- Create notification for invite code owner
  INSERT INTO notifications (type, from_user_id, to_user_id, message)
  VALUES (
    'friend_accepted',
    joining_user_id,
    invite_owner_id,
    'Someone joined using your invite code!'
  );
  
  RETURN json_build_object(
    'success', true, 
    'message', 'Successfully connected with friend!',
    'friend_id', invite_owner_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION get_or_create_invite_code(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION use_invite_code(text, uuid) TO authenticated;