// Debug Notifications - Console Script
// Run this in the browser console to debug notification issues

console.log('🔍 Debugging notifications...');

// Get current user
const { data: { user } } = await window.supabase.auth.getUser();
if (!user) {
  console.error('❌ No user logged in');
  return;
}

console.log('👤 Current user:', user.id);

// Check notifications in database
console.log('🔍 Checking notifications in database...');
try {
  const { data: notifications, error } = await window.supabase
    .from('notifications')
    .select('*')
    .eq('to_user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('❌ Error fetching notifications:', error);
  } else {
    console.log('📬 Notifications in database:', notifications.length);
    notifications.forEach((notif, index) => {
      console.log(`${index + 1}. ${notif.type}: ${notif.message} (${notif.created_at})`);
    });
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

// Check memory_tags table
console.log('🔍 Checking memory_tags table...');
try {
  const { data: memoryTags, error } = await window.supabase
    .from('memory_tags')
    .select('*')
    .eq('tagged_user_id', user.id);

  if (error) {
    console.error('❌ Error fetching memory_tags:', error);
  } else {
    console.log('🏷️ Memory tags for user:', memoryTags.length);
    memoryTags.forEach((tag, index) => {
      console.log(`${index + 1}. Memory ${tag.memory_id} - Hidden: ${tag.hidden_from_feed}, Timeline: ${tag.added_to_timeline}`);
    });
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

// Check recent memories
console.log('🔍 Checking recent memories...');
try {
  const { data: memories, error } = await window.supabase
    .from('memories')
    .select('id, title, tagged_users, user_id')
    .order('created_at', { ascending: false })
    .limit(5);

  if (error) {
    console.error('❌ Error fetching memories:', error);
  } else {
    console.log('📝 Recent memories:', memories.length);
    memories.forEach((memory, index) => {
      console.log(`${index + 1}. ${memory.title} - Tagged users: ${memory.tagged_users?.length || 0} - Creator: ${memory.user_id}`);
    });
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

// Test creating a notification manually
console.log('🧪 Testing notification creation...');
try {
  const testNotification = {
    type: 'memory_shared',
    from_user_id: user.id, // Self for testing
    to_user_id: user.id,
    memory_id: null,
    message: 'Test notification - you were tagged in a memory',
    read: false,
    action_url: null
  };

  const { data: createdNotif, error: createError } = await window.supabase
    .from('notifications')
    .insert(testNotification)
    .select()
    .single();

  if (createError) {
    console.error('❌ Error creating test notification:', createError);
  } else {
    console.log('✅ Test notification created:', createdNotif);
    
    // Clean up test notification
    await window.supabase
      .from('notifications')
      .delete()
      .eq('id', createdNotif.id);
    console.log('🧹 Test notification cleaned up');
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

console.log('✅ Debug complete!');