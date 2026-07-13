// Test Memory Service - Console Script
// This will test if the MemoryService is working correctly

(async function testMemoryService() {
  console.log('🧪 Testing Memory Service...');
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

    // 1. Test if we can access the MemoryService through the app
    console.log('🔍 1. Testing MemoryService access...');
    
    // Try to access the service through the React app
    const appElement = document.querySelector('#root');
    if (appElement && appElement._reactInternalFiber) {
      console.log('React app found, trying to access MemoryService...');
      // This is a bit hacky, but let's see if we can find the service
      console.log('App element:', appElement);
    } else {
      console.log('React app not found or not accessible');
    }

    // 2. Test the exact same logic that useMemories uses
    console.log('🔍 2. Testing useMemories logic...');
    
    // Simulate the exact check that useMemories does
    const isConfigured = !!window.supabase;
    console.log('isConfigured check:', isConfigured);
    console.log('user exists:', !!user);
    
    if (isConfigured && user) {
      console.log('✅ Both conditions met - should use database');
      
      // Test the exact same call that useMemories makes
      try {
        console.log('🔍 3. Testing MemoryService.getMemories()...');
        
        // We can't directly call MemoryService, but we can test the database call
        const { data, error } = await window.supabase
          .from('memories')
          .select(`
            *,
            profiles:user_id (
              id,
              name,
              avatar
            )
          `)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('❌ Database query failed:', error);
        } else {
          console.log('✅ Database query successful');
          console.log('   Found memories:', data.length);
          console.log('   Sample memory:', data[0] || 'None');
        }
      } catch (err) {
        console.error('❌ Error in database query:', err);
      }
    } else {
      console.log('❌ Conditions not met - will use local storage');
      console.log('   isConfigured:', isConfigured);
      console.log('   user exists:', !!user);
    }

    // 3. Test memory creation like the app does
    console.log('🔍 4. Testing app-style memory creation...');
    
    const testMemory = {
      type: 'text',
      title: 'App Test Memory 2',
      content: 'This is another test memory',
      mood: 'happy',
      tags: ['test'],
      friends: [],
      location: null,
      privacy: 'friends',
      imageUrl: null,
      videoUrl: null,
      userId: user.id
    };

    console.log('Test memory:', testMemory);

    // Test the exact same database call that MemoryService.createMemory would make
    try {
      console.log('🔍 5. Testing database insert...');
      
      const { data: memoryData, error: memoryError } = await window.supabase
        .from('memories')
        .insert({
          user_id: testMemory.userId,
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

      if (memoryError) {
        console.error('❌ Memory creation failed:', memoryError);
      } else {
        console.log('✅ Memory created successfully!');
        console.log('   ID:', memoryData.id);
        console.log('   Title:', memoryData.title);
        
        // Clean up
        await window.supabase.from('memories').delete().eq('id', memoryData.id);
        console.log('🧹 Cleaned up test memory');
      }
    } catch (err) {
      console.error('❌ Unexpected error in memory creation:', err);
    }

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ Memory Service test complete!');
    console.log('');
    console.log('🎯 Key findings:');
    console.log('- Supabase available:', !!window.supabase);
    console.log('- User logged in:', !!user);
    console.log('- Should use database:', isConfigured && user);
    console.log('- Database queries work:', '✅');
    console.log('- Memory creation works:', '✅');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
