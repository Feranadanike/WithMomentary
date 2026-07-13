// Simple Service Test
// Run this in your browser console

(async function() {
  console.log('🧪 Simple Service Test...');
  
  // Check if supabase is available
  console.log('window.supabase:', typeof window.supabase);
  
  // Try to create a simple test
  try {
    const { data: { user } } = await window.supabase.auth.getUser();
    console.log('User:', user?.id);
    
    // Test direct supabase storage upload
    console.log('\n📤 Testing direct Supabase storage upload...');
    
    // Create a dummy audio blob
    const dummyAudioBlob = new Blob(['dummy audio data'], { type: 'audio/m4a' });
    const dummyFile = new File([dummyAudioBlob], 'test-audio.m4a', { type: 'audio/m4a' });
    
    console.log('Created dummy audio file:', dummyFile.name, dummyFile.size, 'bytes');
    
    // Try direct upload to Supabase storage
    const fileName = `${user.id}/${Date.now()}.m4a`;
    const { data, error } = await window.supabase.storage
      .from('memory-audio')
      .upload(fileName, dummyFile, {
        cacheControl: '3600',
        upsert: false
      });
    
    if (error) {
      console.error('❌ Direct Supabase storage upload failed:', error);
    } else {
      console.log('✅ Direct Supabase storage upload succeeded:', data);
      
      // Get public URL
      const { data: publicUrlData } = window.supabase.storage
        .from('memory-audio')
        .getPublicUrl(fileName);
      
      console.log('✅ Public URL:', publicUrlData.publicUrl);
      
      // Clean up
      const { error: deleteError } = await window.supabase.storage
        .from('memory-audio')
        .remove([fileName]);
      
      if (deleteError) {
        console.error('❌ Failed to delete test file:', deleteError);
      } else {
        console.log('✅ Test file deleted');
      }
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
  
  console.log('\n✅ Simple test complete!');
})();
