// Test Like/Comment Notification Creation - Console Script
// This will test if we can create like and comment notifications

(async function testLikeCommentNotifications() {
  console.log('🧪 Testing Like/Comment Notification Creation...');
  console.log('='.repeat(60));

  try {
    // Get current user
    const { data: { user } } = await window.supabase.auth.getUser();
    if (!user) {
      console.error('❌ No user logged in');
      return;
    }

    console.log('👤 Current user:', user.id);
    console.log('');

    // 1. Test creating a like notification
    console.log('🔍 1. Testing like notification creation...');
    const likeNotification = {
      type: 'like',
      from_user_id: user.id,
      to_user_id: 'b3b23943-555c-4e3c-b50e-be261d57a96c', // Different user
      memory_id: '0b17ffdb-1bdf-451e-9ce7-9642e5e168a5', // Existing memory
      message: `${user.name || user.email?.split('@')[0] || 'Someone'} liked your memory "Test Memory"`,
      read: false,
      action_url: `memory:0b17ffdb-1bdf-451e-9ce7-9642e5e168a5`
    };

    const { data: likeNotif, error: likeError } = await window.supabase
      .from('notifications')
      .insert(likeNotification)
      .select()
      .single();

    if (likeError) {
      console.error('❌ Error creating like notification:', likeError);
    } else {
      console.log('✅ Like notification created successfully!');
      console.log('   ID:', likeNotif.id);
      console.log('   Message:', likeNotif.message);
      
      // Clean up
      await window.supabase.from('notifications').delete().eq('id', likeNotif.id);
      console.log('🧹 Like notification cleaned up');
    }

    console.log('');

    // 2. Test creating a comment notification
    console.log('🔍 2. Testing comment notification creation...');
    const commentNotification = {
      type: 'comment',
      from_user_id: user.id,
      to_user_id: 'b3b23943-555c-4e3c-b50e-be261d57a96c', // Different user
      memory_id: '0b17ffdb-1bdf-451e-9ce7-9642e5e168a5', // Existing memory
      message: `${user.name || user.email?.split('@')[0] || 'Someone'} commented on your memory "Test Memory"`,
      read: false,
      action_url: `memory:0b17ffdb-1bdf-451e-9ce7-9642e5e168a5`
    };

    const { data: commentNotif, error: commentError } = await window.supabase
      .from('notifications')
      .insert(commentNotification)
      .select()
      .single();

    if (commentError) {
      console.error('❌ Error creating comment notification:', commentError);
    } else {
      console.log('✅ Comment notification created successfully!');
      console.log('   ID:', commentNotif.id);
      console.log('   Message:', commentNotif.message);
      
      // Clean up
      await window.supabase.from('notifications').delete().eq('id', commentNotif.id);
      console.log('🧹 Comment notification cleaned up');
    }

    console.log('');

    // 3. Test the NotificationService directly
    console.log('🔍 3. Testing NotificationService.createNotification...');
    try {
      // Import the service (this might not work in console, but let's try)
      const testNotif = {
        type: 'like',
        fromUserId: user.id,
        toUserId: 'b3b23943-555c-4e3c-b50e-be261d57a96c',
        memoryId: '0b17ffdb-1bdf-451e-9ce7-9642e5e168a5',
        message: 'Test notification via service',
        read: false,
        actionUrl: 'test:service'
      };

      // We can't directly import the service in console, so let's test the RPC function
      const { data: rpcData, error: rpcError } = await window.supabase
        .rpc('get_user_notifications', { user_id: user.id });

      if (rpcError) {
        console.error('❌ RPC function error:', rpcError);
      } else {
        console.log('✅ RPC function works, found notifications:', rpcData?.length || 0);
      }

    } catch (err) {
      console.log('⚠️  Could not test service directly:', err.message);
    }

    console.log('');
    console.log('='.repeat(60));
    console.log('✅ Test complete!');
    console.log('');
    console.log('🎯 Results:');
    console.log('- Like notifications:', likeError ? '❌ Failed' : '✅ Working');
    console.log('- Comment notifications:', commentError ? '❌ Failed' : '✅ Working');
    console.log('- RPC function:', rpcError ? '❌ Failed' : '✅ Working');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
