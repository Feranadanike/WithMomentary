// Complete Notification & Memory Tagging Check - Console Script
// Copy and paste this entire script in your browser console

console.log('🔍 Complete Notification & Memory Tagging Check - Starting...');
console.log('='.repeat(60));

// Get current user
const { data: { user } } = await window.supabase.auth.getUser();
if (!user) {
  console.error('❌ No user logged in');
  throw new Error('No user logged in');
}

console.log('👤 Current user:', user.id);
console.log('');

// 1. Check notifications table access
console.log('🔍 1. Testing notifications table access...');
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

console.log('');

// 2. Check current notifications
console.log('🔍 2. Current notifications for this user...');
try {
  const { data: notifications, error } = await window.supabase
    .from('notifications')
    .select('*')
    .eq('to_user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('❌ Error fetching notifications:', error);
  } else {
    console.log(`📬 Found ${notifications.length} notifications:`);
    if (notifications.length === 0) {
      console.log('   (No notifications found)');
    } else {
      notifications.forEach((notif, index) => {
        console.log(`   ${index + 1}. [${notif.type}] ${notif.message}`);
        console.log(`      From: ${notif.from_user_id} | To: ${notif.to_user_id}`);
        console.log(`      Created: ${notif.created_at} | Read: ${notif.read}`);
        console.log(`      Action URL: ${notif.action_url}`);
        console.log('');
      });
    }
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

console.log('');

// 3. Check recent memories and their tags
console.log('🔍 3. Recent memories and their tags...');
try {
  const { data: memories, error } = await window.supabase
    .from('memories')
    .select('id, title, user_id, created_at, privacy')
    .order('created_at', { ascending: false })
    .limit(10);

  if (error) {
    console.error('❌ Error fetching memories:', error);
  } else {
    console.log(`📝 Found ${memories.length} recent memories:`);
    
    for (const memory of memories) {
      console.log(`\n   Memory: "${memory.title}"`);
      console.log(`   ID: ${memory.id}`);
      console.log(`   Creator: ${memory.user_id}`);
      console.log(`   Privacy: ${memory.privacy}`);
      console.log(`   Created: ${memory.created_at}`);
      
      // Check memory tags
      const { data: memoryTags, error: tagError } = await window.supabase
        .from('memory_tags')
        .select('tagged_user_id, hidden_from_feed, added_to_timeline')
        .eq('memory_id', memory.id);
      
      if (tagError) {
        console.log(`   ❌ Error fetching tags: ${tagError.message}`);
      } else {
        console.log(`   🏷️  Tagged users: ${memoryTags.length}`);
        if (memoryTags.length > 0) {
          memoryTags.forEach((tag, index) => {
            console.log(`      ${index + 1}. User: ${tag.tagged_user_id}`);
            console.log(`         Hidden from feed: ${tag.hidden_from_feed}`);
            console.log(`         Added to timeline: ${tag.added_to_timeline}`);
          });
        }
      }
    }
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

console.log('');

// 4. Test notification creation manually
console.log('🔍 4. Testing notification creation...');
try {
  const testNotification = {
    type: 'memory_shared',
    from_user_id: user.id,
    to_user_id: user.id, // Send to self for testing
    memory_id: null,
    message: `Test notification - you were tagged in a memory by yourself`,
    read: false,
    action_url: 'test:notification'
  };

  console.log('🧪 Creating test notification...');
  const { data: createdNotif, error: createError } = await window.supabase
    .from('notifications')
    .insert(testNotification)
    .select()
    .single();

  if (createError) {
    console.error('❌ Error creating test notification:', createError);
  } else {
    console.log('✅ Test notification created successfully!');
    console.log('   ID:', createdNotif.id);
    console.log('   Message:', createdNotif.message);
    
    // Clean up test notification
    console.log('🧹 Cleaning up test notification...');
    const { error: deleteError } = await window.supabase
      .from('notifications')
      .delete()
      .eq('id', createdNotif.id);
    
    if (deleteError) {
      console.error('❌ Error cleaning up:', deleteError);
    } else {
      console.log('✅ Test notification cleaned up');
    }
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

console.log('');

// 5. Check friends list
console.log('🔍 5. Checking friends list...');
try {
  const { data: friends, error } = await window.supabase
    .from('friends')
    .select('*')
    .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`)
    .eq('status', 'accepted');

  if (error) {
    console.error('❌ Error fetching friends:', error);
  } else {
    console.log(`👥 Found ${friends.length} friends:`);
    if (friends.length === 0) {
      console.log('   (No friends found)');
    } else {
      friends.forEach((friendship, index) => {
        const friendId = friendship.user_id === user.id ? friendship.friend_id : friendship.user_id;
        console.log(`   ${index + 1}. Friend ID: ${friendId}`);
        console.log(`      Status: ${friendship.status}`);
        console.log(`      Created: ${friendship.created_at}`);
      });
    }
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

console.log('');

// 6. Check profiles table
console.log('🔍 6. Checking profiles table...');
try {
  const { data: profiles, error } = await window.supabase
    .from('profiles')
    .select('id, name, username')
    .limit(5);

  if (error) {
    console.error('❌ Error fetching profiles:', error);
  } else {
    console.log(`👤 Found ${profiles.length} profiles:`);
    profiles.forEach((profile, index) => {
      console.log(`   ${index + 1}. ${profile.name || 'No name'} (@${profile.username || 'no-username'})`);
      console.log(`      ID: ${profile.id}`);
    });
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

console.log('');

// 7. Test RLS policies
console.log('🔍 7. Testing RLS policies...');
try {
  // Try to create a notification for a different user (should fail if RLS is working)
  const testNotification2 = {
    type: 'memory_shared',
    from_user_id: user.id,
    to_user_id: '00000000-0000-0000-0000-000000000000', // Fake user ID
    memory_id: null,
    message: 'Test notification for fake user',
    read: false,
    action_url: 'test:fake'
  };

  const { data: createdNotif2, error: createError2 } = await window.supabase
    .from('notifications')
    .insert(testNotification2)
    .select()
    .single();

  if (createError2) {
    console.log('✅ RLS is working (expected error):', createError2.message);
  } else {
    console.log('⚠️ RLS might not be working - notification created for fake user!');
    // Clean up
    await window.supabase
      .from('notifications')
      .delete()
      .eq('id', createdNotif2.id);
    console.log('🧹 Cleaned up fake notification');
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

console.log('');
console.log('='.repeat(60));
console.log('✅ Complete check finished!');
console.log('');
console.log('📋 Summary:');
console.log('1. If notifications table is accessible ✅');
console.log('2. Check if you have any notifications above');
console.log('3. Check if recent memories have tagged users');
console.log('4. Test notification creation should work');
console.log('5. Check your friends list');
console.log('6. Check profiles are accessible');
console.log('7. RLS should prevent fake user notifications');
console.log('');
console.log('🎯 Next steps:');
console.log('- If no notifications: Create a memory and tag a friend');
console.log('- If RLS errors: Check Supabase RLS policies');
console.log('- If no friends: Add a friend first');
console.log('- If no profiles: Check profile creation');
