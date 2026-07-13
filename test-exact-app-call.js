// Test Exact App Call - Console Script
// This will test the exact same call the app makes to create a memory

(async function testExactAppCall() {
  console.log('🧪 Testing Exact App Call...');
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

    // 1. Test the exact same call that useMemories.addMemory makes
    console.log('🔍 1. Testing exact useMemories.addMemory call...');
    
    const testMemory = {
      type: 'text',
      title: 'Exact App Test Memory',
      content: 'This is a test memory with the exact same structure as the app',
      mood: 'happy',
      tags: ['test', 'exact'],
      friends: [],
      location: null,
      privacy: 'friends',
      imageUrl: null,
      videoUrl: null,
      taggedUsers: ['522b5c8b-6d0d-4e03-839f-c227d408cfb0'] // Tag another user
    };

    console.log('Test memory object:', testMemory);
    console.log('User ID:', user.id);

    // 2. Test the exact same database call that MemoryService.createMemory makes
    console.log('🔍 2. Testing exact MemoryService.createMemory database call...');
    
    try {
      // This is the exact same call that MemoryService.createMemory makes
      const { data: memoryData, error: memoryError } = await window.supabase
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

      if (memoryError) {
        console.error('❌ Memory creation failed:', memoryError);
        console.log('Error details:', {
          code: memoryError.code,
          message: memoryError.message,
          details: memoryError.details,
          hint: memoryError.hint
        });
      } else {
        console.log('✅ Memory created successfully!');
        console.log('   ID:', memoryData.id);
        console.log('   Title:', memoryData.title);
        
        // 3. Test memory tags creation (this is where it might fail)
        console.log('🔍 3. Testing memory tags creation...');
        
        if (testMemory.taggedUsers && testMemory.taggedUsers.length > 0) {
          try {
            console.log('Creating memory tags for users:', testMemory.taggedUsers);
            
            const { data: tagData, error: tagError } = await window.supabase
              .from('memory_tags')
              .insert(
                testMemory.taggedUsers.map(taggedUserId => ({
                  memory_id: memoryData.id,
                  tagged_user_id: taggedUserId
                }))
              )
              .select();

            if (tagError) {
              console.error('❌ Memory tags creation failed:', tagError);
              console.log('Tag error details:', {
                code: tagError.code,
                message: tagError.message,
                details: tagError.details,
                hint: tagError.hint
              });
            } else {
              console.log('✅ Memory tags created successfully!');
              console.log('   Tags created:', tagData.length);
              console.log('   Tag data:', tagData);
            }
          } catch (tagErr) {
            console.error('❌ Unexpected error in memory tags creation:', tagErr);
          }
        }

        // 4. Test notification creation (this might also fail)
        console.log('🔍 4. Testing notification creation...');
        
        if (testMemory.taggedUsers && testMemory.taggedUsers.length > 0) {
          try {
            console.log('Creating notifications for tagged users...');
            
            // Get the creator's name
            const { data: creatorProfile } = await window.supabase
              .from('profiles')
              .select('name')
              .eq('id', user.id)
              .single();

            const creatorName = creatorProfile?.name || user.email?.split('@')[0] || 'Someone';
            
            // Create notifications for each tagged user
            for (const taggedUserId of testMemory.taggedUsers) {
              const { data: notifData, error: notifError } = await window.supabase
                .from('notifications')
                .insert({
                  type: 'memory_shared',
                  from_user_id: user.id,
                  to_user_id: taggedUserId,
                  memory_id: memoryData.id,
                  message: `${creatorName} tagged you in a memory: "${testMemory.title}"`,
                  read: false,
                  action_url: `memory:${memoryData.id}`
                })
                .select()
                .single();

              if (notifError) {
                console.error('❌ Notification creation failed for user', taggedUserId, ':', notifError);
                console.log('Notification error details:', {
                  code: notifError.code,
                  message: notifError.message,
                  details: notifError.details,
                  hint: notifError.hint
                });
              } else {
                console.log('✅ Notification created successfully for user', taggedUserId);
                console.log('   Notification ID:', notifData.id);
                console.log('   Message:', notifData.message);
              }
            }
          } catch (notifErr) {
            console.error('❌ Unexpected error in notification creation:', notifErr);
          }
        }

        // Clean up
        console.log('🧹 Cleaning up test data...');
        await window.supabase.from('notifications').delete().eq('memory_id', memoryData.id);
        await window.supabase.from('memory_tags').delete().eq('memory_id', memoryData.id);
        await window.supabase.from('memories').delete().eq('id', memoryData.id);
        console.log('✅ Test data cleaned up');
      }
    } catch (err) {
      console.error('❌ Unexpected error in memory creation:', err);
    }

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ Exact app call test complete!');
    console.log('');
    console.log('🎯 This test simulates the exact same call the app makes');
    console.log('If this works but the app doesn\'t, there\'s an issue in the app code');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
