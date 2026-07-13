// Test Notification Display - Console Script
// This will test what notifications are actually being shown in the UI

(async function testNotificationDisplay() {
  console.log('🔍 Testing Notification Display...');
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

    // 1. Create a test memory
    console.log('🔍 1. Creating test memory...');
    
    const { data: memoryData, error: memoryError } = await window.supabase
      .from('memories')
      .insert({
        user_id: user.id,
        type: 'text',
        title: 'Test Memory for Notifications',
        content: 'This memory tests notification display',
        mood: 'happy',
        tags: ['test'],
        friends: [],
        location: null,
        privacy: 'friends',
        image_url: null,
        video_url: null
      })
      .select()
      .single();

    if (memoryError) {
      console.error('❌ Memory creation failed:', memoryError);
      return;
    }

    console.log('✅ Memory created! ID:', memoryData.id);

    // 2. Create a comment on this memory (by the same user)
    console.log('🔍 2. Creating comment on own memory...');
    
    const { data: commentData, error: commentError } = await window.supabase
      .from('memory_comments')
      .insert({
        memory_id: memoryData.id,
        user_id: user.id, // Same user commenting on their own memory
        content: 'This is a comment on my own memory'
      })
      .select()
      .single();

    if (commentError) {
      console.error('❌ Comment creation failed:', commentError);
    } else {
      console.log('✅ Comment created! ID:', commentData.id);
    }

    // 3. Check if any notifications were created for this comment
    console.log('🔍 3. Checking for notifications...');
    
    const { data: notifications, error: notifError } = await window.supabase
      .from('notifications')
      .select('*')
      .eq('memory_id', memoryData.id)
      .order('created_at', { ascending: false });

    if (notifError) {
      console.error('❌ Error fetching notifications:', notifError);
    } else {
      console.log(`🔔 Found ${notifications.length} notifications for this memory:`);
      if (notifications.length === 0) {
        console.log('   ✅ CORRECT: No notifications created (user commented on own memory)');
      } else {
        console.log('   ❌ WRONG: Notifications were created when they shouldn\'t be!');
        notifications.forEach((notif, index) => {
          console.log(`   ${index + 1}. [${notif.type}] ${notif.message}`);
          console.log(`      From: ${notif.from_user_id} | To: ${notif.to_user_id}`);
        });
      }
    }

    // 4. Test with a different user commenting
    console.log('🔍 4. Testing with different user...');
    
    // Simulate another user commenting (we'll use a fake user ID)
    const fakeUserId = '00000000-0000-0000-0000-000000000000';
    
    const { data: fakeCommentData, error: fakeCommentError } = await window.supabase
      .from('memory_comments')
      .insert({
        memory_id: memoryData.id,
        user_id: fakeUserId, // Different user commenting
        content: 'This is a comment from a different user'
      })
      .select()
      .single();

    if (fakeCommentError) {
      console.log('❌ Fake comment failed (expected):', fakeCommentError.message);
    } else {
      console.log('✅ Fake comment created! ID:', fakeCommentData.id);
      
      // Check for notifications
      const { data: newNotifications, error: newNotifError } = await window.supabase
        .from('notifications')
        .select('*')
        .eq('memory_id', memoryData.id)
        .order('created_at', { ascending: false });

      if (newNotifError) {
        console.error('❌ Error fetching new notifications:', newNotifError);
      } else {
        console.log(`🔔 Found ${newNotifications.length} notifications after fake comment:`);
        newNotifications.forEach((notif, index) => {
          console.log(`   ${index + 1}. [${notif.type}] ${notif.message}`);
          console.log(`      From: ${notif.from_user_id} | To: ${notif.to_user_id}`);
        });
      }
    }

    // Clean up
    console.log('🧹 Cleaning up test data...');
    await window.supabase.from('notifications').delete().eq('memory_id', memoryData.id);
    await window.supabase.from('memory_comments').delete().eq('memory_id', memoryData.id);
    await window.supabase.from('memories').delete().eq('id', memoryData.id);
    console.log('✅ Test data cleaned up');

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ Notification display test complete!');
    console.log('');
    console.log('🎯 Key points:');
    console.log('- You should NOT get notifications when commenting on your own memory');
    console.log('- You SHOULD get notifications when others comment on your memory');
    console.log('- The issue might be in the UI display logic');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
