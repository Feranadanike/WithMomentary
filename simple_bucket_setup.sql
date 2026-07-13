-- ============================================
-- SIMPLE SUPABASE STORAGE BUCKET SETUP
-- ============================================

-- Create the storage bucket for memory images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'memory-images',
  'memory-images', 
  true,
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
);

-- Verify the bucket was created successfully
SELECT 
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types,
  created_at
FROM storage.buckets 
WHERE id = 'memory-images';

-- ============================================
-- INSTRUCTIONS:
-- ============================================
-- 1. Go to your Supabase Dashboard
-- 2. Navigate to SQL Editor
-- 3. Create a new query
-- 4. Copy and paste this SQL code
-- 5. Click "Run" to execute
-- 
-- If you get permission errors, use the Dashboard method instead:
-- Storage > New Bucket > name: "memory-images" > public: checked
-- ============================================

