// Complete Tagging Debug Script
// Run this in the browser console to debug all tagging issues

console.log('🔍 Complete Tagging Debug - Starting...');

// Get current user
const { data: { user } } = await window.supabase.auth.getUser();
if (!user) {
  console.error('❌ No user logged in');
  return;
}

console.log('👤 Current user:', user.id);

// Step 1: Check if memories are being created with tagged users
console.log('🔍 Step 1: Checking recent memories with tagged users...');
try {
  const { data: memories, error } = await window.supabase
    .from('memories')
    .select('id, title, user_id, tagged_users, created_at')
    .order('created_at', { ascending: false })
    .limit(10);

  if (error) {
    console.error('❌ Error fetching memories:', error);
  } else {
    console.log('📝 Recent memories:', memories.length);
    memories.forEach((memory, index) => {
      console.log(`${index + 1}. "${memory.title}" - Creator: ${memory.user_id} - Tagged: ${memory.tagged_users?.length || 0} users`);
      if (memory.tagged_users && memory.tagged_users.length > 0) {
        console.log(`   Tagged users: ${memory.tagged_users.join(', ')}`);
      }
    });
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

// Step 2: Check memory_tags table
console.log('🔍 Step 2: Checking memory_tags table...');
try {
  const { data: memoryTags, error } = await window.supabase
    .from('memory_tags')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(10);

  if (error) {
    console.error('❌ Error fetching memory_tags:', error);
  } else {
    console.log('🏷️ Memory tags:', memoryTags.length);
    memoryTags.forEach((tag, index) => {
      console.log(`${index + 1}. Memory ${tag.memory_id} -> User ${tag.tagged_user_id}`);
    });
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

// Step 3: Check notifications
console.log('🔍 Step 3: Checking notifications...');
try {
  const { data: notifications, error } = await window.supabase
    .from('notifications')
    .select('*')
    .eq('to_user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(10);

  if (error) {
    console.error('❌ Error fetching notifications:', error);
  } else {
    console.log('📬 Notifications for current user:', notifications.length);
    notifications.forEach((notif, index) => {
      console.log(`${index + 1}. ${notif.type}: ${notif.message} (${notif.created_at})`);
    });
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

// Step 4: Check if current user is tagged in any memories
console.log('🔍 Step 4: Checking if current user is tagged...');
try {
  const { data: taggedMemories, error } = await window.supabase
    .from('memories')
    .select('id, title, user_id, tagged_users')
    .contains('tagged_users', [user.id]);

  if (error) {
    console.error('❌ Error fetching tagged memories:', error);
  } else {
    console.log('🏷️ Memories where current user is tagged:', taggedMemories.length);
    taggedMemories.forEach((memory, index) => {
      console.log(`${index + 1}. "${memory.title}" by ${memory.user_id}`);
    });
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

// Step 5: Check memory_tags for current user
console.log('🔍 Step 5: Checking memory_tags for current user...');
try {
  const { data: userTags, error } = await window.supabase
    .from('memory_tags')
    .select('*')
    .eq('tagged_user_id', user.id);

  if (error) {
    console.error('❌ Error fetching user memory tags:', error);
  } else {
    console.log('🏷️ Memory tags for current user:', userTags.length);
    userTags.forEach((tag, index) => {
      console.log(`${index + 1}. Memory ${tag.memory_id} - Hidden: ${tag.hidden_from_feed}, Timeline: ${tag.added_to_timeline}`);
    });
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

// Step 6: Test creating a memory with tagging
console.log('🔍 Step 6: Testing memory creation with tagging...');
try {
  const testMemory = {
    user_id: user.id,
    type: 'text',
    title: 'Debug Test Memory',
    content: 'This is a test memory for debugging',
    mood: '😊',
    tags: ['debug', 'test'],
    friends: [],
    location: null,
    privacy: 'friends',
    image_url: null,
    video_url: null,
    tagged_users: [user.id] // Tag self for testing
  };

  console.log('🧪 Creating test memory with data:', testMemory);

  const { data: createdMemory, error: createError } = await window.supabase
    .from('memories')
    .insert(testMemory)
    .select()
    .single();

  if (createError) {
    console.error('❌ Error creating test memory:', createError);
  } else {
    console.log('✅ Test memory created:', createdMemory);
    
    // Now test creating memory tags
    const { data: memoryTag, error: tagError } = await window.supabase
      .from('memory_tags')
      .insert({
        memory_id: createdMemory.id,
        tagged_user_id: user.id
      })
      .select()
      .single();

    if (tagError) {
      console.error('❌ Error creating memory tag:', tagError);
    } else {
      console.log('✅ Memory tag created:', memoryTag);
    }

    // Test creating notification
    const { data: notification, error: notifError } = await window.supabase
      .from('notifications')
      .insert({
        type: 'memory_shared',
        from_user_id: user.id,
        to_user_id: user.id,
        memory_id: createdMemory.id,
        message: 'You were tagged in a new memory: "Debug Test Memory"',
        read: false,
        action_url: `/memories/${createdMemory.id}`
      })
      .select()
      .single();

    if (notifError) {
      console.error('❌ Error creating notification:', notifError);
    } else {
      console.log('✅ Notification created:', notification);
    }

    // Clean up test data
    await window.supabase.from('notifications').delete().eq('id', notification.id);
    await window.supabase.from('memory_tags').delete().eq('id', memoryTag.id);
    await window.supabase.from('memories').delete().eq('id', createdMemory.id);
    console.log('🧹 Test data cleaned up');
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

console.log('✅ Complete tagging debug finished!');
console.log('📋 Summary:');
console.log('- Check if memories have tagged_users field populated');
console.log('- Check if memory_tags table has entries');
console.log('- Check if notifications are being created');
console.log('- Check if tagged users can see memories in their feed');
