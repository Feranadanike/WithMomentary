// Debug Notifications Only - Console Script
// Run this in the browser console to debug notification issues

console.log('🔔 Debug Notifications Only - Starting...');

// Get current user
const { data: { user } } = await window.supabase.auth.getUser();
if (!user) {
  console.error('❌ No user logged in');
  return;
}

console.log('👤 Current user:', user.id);

// Step 1: Check if notifications table exists and is accessible
console.log('🔍 Step 1: Testing notifications table access...');
try {
  const { data: notifications, error } = await window.supabase
    .from('notifications')
    .select('*')
    .limit(1);

  if (error) {
    console.error('❌ Error accessing notifications table:', error);
  } else {
    console.log('✅ Notifications table accessible');
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

// Step 2: Check current notifications
console.log('🔍 Step 2: Checking current notifications...');
try {
  const { data: notifications, error } = await window.supabase
    .from('notifications')
    .select('*')
    .eq('to_user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('❌ Error fetching notifications:', error);
  } else {
    console.log('📬 Current notifications:', notifications.length);
    notifications.forEach((notif, index) => {
      console.log(`${index + 1}. ${notif.type}: ${notif.message} (${notif.created_at})`);
    });
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

// Step 3: Test creating a notification manually
console.log('🔍 Step 3: Testing notification creation...');
try {
  const testNotification = {
    type: 'memory_shared',
    from_user_id: user.id,
    to_user_id: user.id,
    memory_id: null,
    message: 'Test notification - you were tagged in a memory',
    read: false,
    action_url: null
  };

  console.log('🧪 Creating test notification with data:', testNotification);

  const { data: createdNotif, error: createError } = await window.supabase
    .from('notifications')
    .insert(testNotification)
    .select()
    .single();

  if (createError) {
    console.error('❌ Error creating test notification:', createError);
  } else {
    console.log('✅ Test notification created successfully:', createdNotif);
    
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

// Step 4: Check if there are any RLS policies blocking notifications
console.log('🔍 Step 4: Testing notification creation with different user...');
try {
  // Try to create a notification for a different user (this might fail due to RLS)
  const testNotification2 = {
    type: 'memory_shared',
    from_user_id: user.id,
    to_user_id: 'test-user-id', // This should fail if RLS is working
    memory_id: null,
    message: 'Test notification for different user',
    read: false,
    action_url: null
  };

  const { data: createdNotif2, error: createError2 } = await window.supabase
    .from('notifications')
    .insert(testNotification2)
    .select()
    .single();

  if (createError2) {
    console.log('✅ RLS is working (expected error):', createError2.message);
  } else {
    console.log('⚠️ RLS might not be working - notification created for different user:', createdNotif2);
    // Clean up
    await window.supabase
      .from('notifications')
      .delete()
      .eq('id', createdNotif2.id);
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

// Step 5: Check recent memories to see if any have tagged users
console.log('🔍 Step 5: Checking recent memories for tagged users...');
try {
  const { data: memories, error } = await window.supabase
    .from('memories')
    .select('id, title, user_id, created_at')
    .order('created_at', { ascending: false })
    .limit(5);

  if (error) {
    console.error('❌ Error fetching memories:', error);
  } else {
    console.log('📝 Recent memories:', memories.length);
    for (const memory of memories) {
      // Check if this memory has any memory_tags
      const { data: memoryTags } = await window.supabase
        .from('memory_tags')
        .select('tagged_user_id')
        .eq('memory_id', memory.id);
      
      console.log(`- "${memory.title}" by ${memory.user_id} - Tagged users: ${memoryTags?.length || 0}`);
      if (memoryTags && memoryTags.length > 0) {
        console.log(`  Tagged user IDs: ${memoryTags.map(t => t.tagged_user_id).join(', ')}`);
      }
    }
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

console.log('✅ Notification debug complete!');
console.log('📋 Next steps:');
console.log('1. If notifications table is accessible, the issue is in the notification creation logic');
console.log('2. If RLS is blocking, we need to fix the RLS policies');
console.log('3. If no memories have tagged users, the tagging isn\'t working');
