// Test Friends and Tagging - Console Script
// Copy and paste this entire script in your browser console

(async function testFriendsAndTagging() {
  console.log('🔍 Testing Friends and Tagging - Starting...');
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

    // 1. Check friends list
    console.log('🔍 1. Checking friends list...');
    const { data: friends, error: friendsError } = await window.supabase
      .from('friends')
      .select('*')
      .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`)
      .eq('status', 'accepted');

    if (friendsError) {
      console.error('❌ Error fetching friends:', friendsError);
    } else {
      console.log(`👥 Found ${friends.length} friends:`);
      if (friends.length === 0) {
        console.log('   (No friends found - you need friends to test tagging)');
        console.log('   💡 Add a friend first using invite codes');
      } else {
        friends.forEach((friendship, index) => {
          const friendId = friendship.user_id === user.id ? friendship.friend_id : friendship.user_id;
          console.log(`   ${index + 1}. Friend ID: ${friendId}`);
          console.log(`      Status: ${friendship.status}`);
        });
      }
    }

    console.log('');

    // 2. Check recent memories
    console.log('🔍 2. Checking recent memories...');
    const { data: memories, error: memoriesError } = await window.supabase
      .from('memories')
      .select('id, title, user_id, created_at, privacy')
      .order('created_at', { ascending: false })
      .limit(5);

    if (memoriesError) {
      console.error('❌ Error fetching memories:', memoriesError);
    } else {
      console.log(`📝 Found ${memories.length} recent memories:`);
      if (memories.length === 0) {
        console.log('   (No memories found)');
      } else {
        for (const memory of memories) {
          console.log(`   - "${memory.title}" by ${memory.user_id}`);
          console.log(`     ID: ${memory.id} | Privacy: ${memory.privacy}`);
          
          // Check if this memory has tags
          const { data: memoryTags } = await window.supabase
            .from('memory_tags')
            .select('tagged_user_id')
            .eq('memory_id', memory.id);
          
          console.log(`     🏷️  Tagged users: ${memoryTags?.length || 0}`);
        }
      }
    }

    console.log('');

    // 3. Test creating a memory with tagging (if you have friends)
    if (friends && friends.length > 0) {
      console.log('🔍 3. Testing memory creation with tagging...');
      const friendId = friends[0].user_id === user.id ? friends[0].friend_id : friends[0].user_id;
      
      const testMemory = {
        user_id: user.id,
        type: 'text',
        title: 'Test Memory with Tagging',
        content: 'This is a test memory to check if tagging works',
        mood: 'happy',
        tags: ['test'],
        friends: [],
        location: null,
        privacy: 'friends',
        image_url: null,
        video_url: null
      };

      console.log('🧪 Creating test memory...');
      const { data: createdMemory, error: memoryError } = await window.supabase
        .from('memories')
        .insert(testMemory)
        .select()
        .single();

      if (memoryError) {
        console.error('❌ Error creating test memory:', memoryError);
      } else {
        console.log('✅ Test memory created successfully!');
        console.log('   ID:', createdMemory.id);
        console.log('   Title:', createdMemory.title);
        
        // Now add a memory tag
        console.log('🏷️  Adding memory tag...');
        const { error: tagError } = await window.supabase
          .from('memory_tags')
          .insert({
            memory_id: createdMemory.id,
            tagged_user_id: friendId
          });

        if (tagError) {
          console.error('❌ Error adding memory tag:', tagError);
        } else {
          console.log('✅ Memory tag added successfully!');
          
          // Now create a notification
          console.log('🔔 Creating notification for tagged user...');
          const { error: notifError } = await window.supabase
            .from('notifications')
            .insert({
              type: 'memory_shared',
              from_user_id: user.id,
              to_user_id: friendId,
              memory_id: createdMemory.id,
              message: `${user.id} tagged you in a memory: "${createdMemory.title}"`,
              read: false,
              action_url: `memory:${createdMemory.id}`
            });

          if (notifError) {
            console.error('❌ Error creating notification:', notifError);
          } else {
            console.log('✅ Notification created successfully!');
          }
        }
        
        // Clean up test memory
        console.log('🧹 Cleaning up test memory...');
        await window.supabase
          .from('memory_tags')
          .delete()
          .eq('memory_id', createdMemory.id);
        await window.supabase
          .from('memories')
          .delete()
          .eq('id', createdMemory.id);
        console.log('✅ Test memory cleaned up');
      }
    } else {
      console.log('🔍 3. Skipping memory creation test (no friends to tag)');
    }

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ Friends and tagging test complete!');
    console.log('');
    console.log('📋 Summary:');
    console.log('1. Friends found:', friends?.length || 0);
    console.log('2. Recent memories:', memories?.length || 0);
    console.log('3. Memory creation:', friends && friends.length > 0 ? '✅ Tested' : '⏭️ Skipped (no friends)');
    console.log('');
    console.log('🎯 Next steps:');
    if (friends && friends.length > 0) {
      console.log('- Try creating a memory in the app and tag a friend');
      console.log('- Check if the tagged friend gets a notification');
    } else {
      console.log('- Add a friend first using invite codes');
      console.log('- Then test memory creation with tagging');
    }

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
