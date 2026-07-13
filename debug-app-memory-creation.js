// Debug App Memory Creation - Console Script
// This will test what happens when the app tries to create a memory

(async function debugAppMemoryCreation() {
  console.log('🔍 Debug App Memory Creation...');
  console.log('='.repeat(50));

  try {
    // Get current user
    const { data: { user } } = await window.supabase.auth.getUser();
    if (!user) {
      console.error('❌ No user logged in');
      return;
    }

    console.log('👤 Current user:', user.id);
    console.log('');

    // 1. Check if MemoryService.isConfigured() returns true
    console.log('🔍 1. Checking MemoryService configuration...');
    
    // We can't directly access the service, but we can check if supabase is available
    console.log('Supabase available:', !!window.supabase);
    console.log('Supabase URL:', window.supabase?.supabaseUrl);
    console.log('Supabase Key:', window.supabase?.supabaseKey ? 'Present' : 'Missing');
    
    // 2. Test the exact same call that the app would make
    console.log('🔍 2. Testing app-style memory creation...');
    
    const testMemory = {
      type: 'text',
      title: 'App Test Memory',
      content: 'This is a test memory created like the app would',
      mood: 'happy',
      tags: ['test', 'app'],
      friends: [],
      location: null,
      privacy: 'friends',
      imageUrl: null,
      videoUrl: null,
      taggedUsers: [] // Empty for now
    };

    console.log('Test memory object:', testMemory);
    console.log('User ID:', user.id);

    // 3. Check what happens when we try to create a memory like the app does
    console.log('🔍 3. Simulating app memory creation flow...');
    
    // First, let's see if we can access the MemoryService through the window object
    if (window.MemoryService) {
      console.log('MemoryService found on window object');
      try {
        const result = await window.MemoryService.createMemory({
          ...testMemory,
          userId: user.id
        });
        console.log('✅ Memory created via MemoryService:', result);
      } catch (error) {
        console.error('❌ MemoryService.createMemory failed:', error);
      }
    } else {
      console.log('MemoryService not found on window object');
    }

    // 4. Check if there are any console errors when creating memories
    console.log('🔍 4. Checking for console errors...');
    
    // Override console.error to catch any errors
    const originalError = console.error;
    const errors = [];
    console.error = function(...args) {
      errors.push(args.join(' '));
      originalError.apply(console, args);
    };

    // Try to create a memory and see what errors occur
    try {
      const { data, error } = await window.supabase
        .from('memories')
        .insert({
          user_id: user.id,
          type: testMemory.type,
          title: testMemory.title,
          content: testMemory.content,
          mood: testMemory.mood,
          tags: testMemory.tags,
          friends: testMemory.friends,
          location: testMemory.location,
          privacy: testMemory.privacy,
          image_url: testMemory.imageUrl,
          video_url: testMemory.videoUrl
        })
        .select()
        .single();

      if (error) {
        console.error('Database error:', error);
      } else {
        console.log('✅ Direct database creation successful:', data.id);
        
        // Clean up
        await window.supabase.from('memories').delete().eq('id', data.id);
        console.log('🧹 Cleaned up test memory');
      }
    } catch (err) {
      console.error('Unexpected error:', err);
    }

    // Restore console.error
    console.error = originalError;

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ App memory creation debug complete!');
    console.log('');
    console.log('📊 Summary:');
    console.log('- Supabase available:', !!window.supabase);
    console.log('- MemoryService on window:', !!window.MemoryService);
    console.log('- Direct database creation:', errors.length === 0 ? '✅ Working' : '❌ Failed');
    console.log('- Errors captured:', errors.length);
    
    if (errors.length > 0) {
      console.log('Error details:');
      errors.forEach((error, index) => {
        console.log(`   ${index + 1}. ${error}`);
      });
    }

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
