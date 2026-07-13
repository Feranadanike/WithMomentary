-- Fix Storage RLS Policies
-- Run this in your Supabase SQL Editor

-- Drop existing policies first
DROP POLICY IF EXISTS "Users can upload their own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can view all images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own images" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own audio" ON storage.objects;
DROP POLICY IF EXISTS "Users can view all audio" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own audio" ON storage.objects;

-- Create simpler, more permissive policies for storage
CREATE POLICY "Allow authenticated users to upload images" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'memory-images' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Allow everyone to view images" ON storage.objects
FOR SELECT USING (bucket_id = 'memory-images');

CREATE POLICY "Allow authenticated users to delete their own images" ON storage.objects
FOR DELETE USING (
  bucket_id = 'memory-images' 
  AND auth.role() = 'authenticated'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Allow authenticated users to upload audio" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'memory-audio' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Allow everyone to view audio" ON storage.objects
FOR SELECT USING (bucket_id = 'memory-audio');

CREATE POLICY "Allow authenticated users to delete their own audio" ON storage.objects
FOR DELETE USING (
  bucket_id = 'memory-audio' 
  AND auth.role() = 'authenticated'
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Verify policies were created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE tablename = 'objects' AND schemaname = 'storage';
