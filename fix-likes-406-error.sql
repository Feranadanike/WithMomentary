-- Fix 406 Error for memory_likes table
-- Run this in your Supabase SQL Editor

-- Check current RLS status
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE tablename = 'memory_likes';

-- Check existing policies
SELECT policyname, permissive, roles, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'memory_likes';

-- Drop all existing policies to start fresh
DROP POLICY IF EXISTS "Users can view likes on their own memories" ON memory_likes;
DROP POLICY IF EXISTS "Users can view likes on friends' memories" ON memory_likes;
DROP POLICY IF EXISTS "Users can add likes" ON memory_likes;
DROP POLICY IF EXISTS "Users can remove their own likes" ON memory_likes;
DROP POLICY IF EXISTS "Allow authenticated users to view likes" ON memory_likes;
DROP POLICY IF EXISTS "Allow authenticated users to add likes" ON memory_likes;
DROP POLICY IF EXISTS "Allow authenticated users to remove likes" ON memory_likes;

-- Create simple, permissive policies
CREATE POLICY "Allow all authenticated users to view likes" ON memory_likes
FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Allow all authenticated users to add likes" ON memory_likes
FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Allow all authenticated users to remove likes" ON memory_likes
FOR DELETE USING (auth.role() = 'authenticated');

-- Verify policies were created
SELECT policyname, permissive, roles, cmd
FROM pg_policies 
WHERE tablename = 'memory_likes';
