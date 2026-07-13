-- Setup Supabase Storage Buckets for Images and Audio
-- Run this in your Supabase SQL Editor

-- Create storage bucket for memory images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'memory-images',
  'memory-images',
  true,
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Create storage bucket for memory audio
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'memory-audio',
  'memory-audio',
  true,
  52428800, -- 50MB limit
  ARRAY['audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/m4a', 'audio/ogg']
)
ON CONFLICT (id) DO NOTHING;

-- Create RLS policies for memory-images bucket
CREATE POLICY "Users can upload their own images" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'memory-images' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view all images" ON storage.objects
FOR SELECT USING (bucket_id = 'memory-images');

CREATE POLICY "Users can delete their own images" ON storage.objects
FOR DELETE USING (
  bucket_id = 'memory-images' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Create RLS policies for memory-audio bucket
CREATE POLICY "Users can upload their own audio" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'memory-audio' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view all audio" ON storage.objects
FOR SELECT USING (bucket_id = 'memory-audio');

CREATE POLICY "Users can delete their own audio" ON storage.objects
FOR DELETE USING (
  bucket_id = 'memory-audio' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Verify buckets were created
SELECT * FROM storage.buckets WHERE id IN ('memory-images', 'memory-audio');
