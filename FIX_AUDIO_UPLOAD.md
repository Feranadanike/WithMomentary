# 🔧 Fix Audio Upload Issue

## Problem
Audio recordings are not uploading to Supabase Storage. The console shows "Uploading audio to Supabase Storage..." but nothing happens.

## Solutions

### Step 1: Check if Bucket Exists

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Navigate to **Storage** in the left sidebar
4. Check if you see a bucket named **`memory-audio`**

**If the bucket doesn't exist:**
- Click **"New bucket"**
- Name: `memory-audio`
- Public: ✅ **Checked** (make it public)
- File size limit: `52428800` (50MB)
- Allowed MIME types: `audio/mpeg, audio/mp4, audio/wav, audio/m4a, audio/ogg, audio/webm`
- Click **"Create bucket"**

### Step 2: Update Bucket to Allow WebM (Most Important!)

The browser records audio as `audio/webm`, but your bucket might not allow it.

**Option A: Via SQL Editor (Recommended)**

1. Go to **SQL Editor** in Supabase Dashboard
2. Create a new query
3. Copy and paste this:

```sql
-- Update the memory-audio bucket to allow webm format
UPDATE storage.buckets
SET allowed_mime_types = ARRAY[
  'audio/mpeg', 
  'audio/mp4', 
  'audio/wav', 
  'audio/m4a', 
  'audio/ogg',
  'audio/webm',
  'audio/webm;codecs=opus'
]
WHERE id = 'memory-audio';
```

4. Click **"Run"**

**Option B: Via Dashboard**

1. Go to **Storage** → **Buckets**
2. Click on **`memory-audio`** bucket
3. Click **"Edit"**
4. In **Allowed MIME types**, add: `audio/webm`
5. Click **"Save"**

### Step 3: Check RLS Policies

The bucket needs proper permissions for users to upload.

1. Go to **Storage** → **Policies**
2. Make sure you have policies for `memory-audio` bucket:

**Required Policies:**

```sql
-- Allow authenticated users to upload audio
CREATE POLICY "Allow authenticated users to upload audio" ON storage.objects
FOR INSERT WITH CHECK (
  bucket_id = 'memory-audio' 
  AND auth.role() = 'authenticated'
);

-- Allow everyone to view audio
CREATE POLICY "Allow everyone to view audio" ON storage.objects
FOR SELECT USING (bucket_id = 'memory-audio');

-- Allow users to delete their own audio
CREATE POLICY "Allow users to delete their own audio" ON storage.objects
FOR DELETE USING (
  bucket_id = 'memory-audio' 
  AND auth.role() = 'authenticated'
  AND auth.uid()::text = (storage.foldername(name))[1]
);
```

**To add these:**
1. Go to **Storage** → **Policies**
2. Click **"New Policy"** for each one above
3. Or run the SQL in **SQL Editor**

### Step 4: Test the Upload

After making changes:

1. **Refresh your app**
2. Try recording audio again
3. Check the browser console (F12) for detailed error messages
4. Look for:
   - ✅ "Audio uploaded successfully"
   - ❌ Any error messages (will now show detailed info)

### Step 5: Check Console for Errors

The updated code now shows detailed error messages. Check the browser console for:

- **Bucket doesn't exist**: "Bucket not found"
- **MIME type not allowed**: "Invalid MIME type"
- **Permission denied**: "new row violates row-level security policy"
- **File too large**: "File size exceeds limit"

## Quick Fix Checklist

- [ ] `memory-audio` bucket exists in Storage
- [ ] Bucket is set to **Public**
- [ ] Bucket allows `audio/webm` MIME type
- [ ] RLS policies allow authenticated users to upload
- [ ] User is logged in (authenticated)
- [ ] File size is under 50MB

## Common Issues

### Issue: "Bucket not found"
**Solution**: Create the `memory-audio` bucket (Step 1)

### Issue: "Invalid MIME type"
**Solution**: Add `audio/webm` to allowed MIME types (Step 2)

### Issue: "Permission denied" or "RLS policy violation"
**Solution**: Add/update RLS policies (Step 3)

### Issue: Upload starts but never completes
**Solution**: Check network tab in browser DevTools for failed requests

## Still Not Working?

1. **Check browser console** - The new code shows detailed errors
2. **Check Supabase logs**:
   - Go to **Logs** → **API Logs**
   - Look for storage-related errors
3. **Test with a small file** - Make sure it's not a file size issue
4. **Try different browser** - Some browsers handle audio recording differently

## Test Script

You can test the bucket directly in browser console:

```javascript
// Test if bucket exists and is accessible
const { data, error } = await supabase.storage
  .from('memory-audio')
  .list('', { limit: 1 });

if (error) {
  console.error('❌ Bucket error:', error);
} else {
  console.log('✅ Bucket accessible:', data);
}
```


