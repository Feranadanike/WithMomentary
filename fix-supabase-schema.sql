-- Fix Supabase invite codes schema issues
-- Run this in your Supabase SQL editor

-- 1. First, let's see what's causing the "ambiguous column" error
-- The issue is likely in the get_or_create_invite_code function

-- 2. Drop the existing function if it exists
DROP FUNCTION IF EXISTS get_or_create_invite_code(uuid);

-- 3. Create a corrected function
CREATE OR REPLACE FUNCTION get_or_create_invite_code(user_uuid uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    existing_code text;
    new_code text;
BEGIN
    -- Check if user already has an active invite code
    SELECT invite_codes.code INTO existing_code 
    FROM invite_codes 
    WHERE invite_codes.user_id = user_uuid 
    AND invite_codes.is_active = true 
    LIMIT 1;
    
    -- If code exists, return it
    IF existing_code IS NOT NULL THEN
        RETURN existing_code;
    END IF;
    
    -- Generate new code
    new_code := upper(substring(md5(random()::text || user_uuid::text) from 1 for 8));
    
    -- Insert new code
    INSERT INTO invite_codes (user_id, code, is_active, created_at)
    VALUES (user_uuid, new_code, true, now());
    
    RETURN new_code;
END;
$$;

-- 4. Make sure the invite_codes table exists with correct structure
CREATE TABLE IF NOT EXISTS invite_codes (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
    code text NOT NULL UNIQUE,
    is_active boolean DEFAULT true,
    used_count integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- 5. Add RLS policies
ALTER TABLE invite_codes ENABLE ROW LEVEL SECURITY;

-- Users can read their own invite codes
CREATE POLICY "Users can read own invite codes" ON invite_codes
    FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own invite codes  
CREATE POLICY "Users can insert own invite codes" ON invite_codes
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own invite codes
CREATE POLICY "Users can update own invite codes" ON invite_codes
    FOR UPDATE USING (auth.uid() = user_id);

-- 6. Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_invite_codes_user_id ON invite_codes(user_id);
CREATE INDEX IF NOT EXISTS idx_invite_codes_code ON invite_codes(code);
CREATE INDEX IF NOT EXISTS idx_invite_codes_active ON invite_codes(is_active);
