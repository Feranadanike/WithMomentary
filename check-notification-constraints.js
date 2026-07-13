// Check Notification Constraints - Console Script
// This will check what constraints exist on the notifications table

(async function checkNotificationConstraints() {
  console.log('🔍 Checking Notification Constraints...');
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

    // 1. Try different notification types to see which ones work
    console.log('🔍 1. Testing different notification types...');
    
    const notificationTypes = [
      'friend_request',
      'friend_accepted', 
      'memory_shared',
      'like',
      'comment',
      'test',
      'notification'
    ];

    for (const type of notificationTypes) {
      console.log(`Testing type: ${type}`);
      
      const { data: testNotif, error: testError } = await window.supabase
        .from('notifications')
        .insert({
          type: type,
          from_user_id: user.id,
          to_user_id: user.id, // Send to self
          memory_id: null,
          message: `Test notification with type: ${type}`,
          read: false,
          action_url: `test:${type}`
        })
        .select()
        .single();

      if (testError) {
        console.log(`❌ Type '${type}' failed:`, testError.message);
      } else {
        console.log(`✅ Type '${type}' works! ID: ${testNotif.id}`);
        
        // Clean up
        await window.supabase.from('notifications').delete().eq('id', testNotif.id);
        console.log(`🧹 Cleaned up ${type} notification`);
      }
    }

    console.log('');

    // 2. Test with a valid type that should work
    console.log('🔍 2. Testing with valid type...');
    
    const { data: validNotif, error: validError } = await window.supabase
      .from('notifications')
      .insert({
        type: 'memory_shared', // This should be valid
        from_user_id: user.id,
        to_user_id: user.id,
        memory_id: null,
        message: 'Test memory_shared notification',
        read: false,
        action_url: 'test:memory_shared'
      })
      .select()
      .single();

    if (validError) {
      console.error('❌ Valid type also failed:', validError);
      console.log('Error details:', {
        code: validError.code,
        message: validError.message,
        details: validError.details,
        hint: validError.hint
      });
    } else {
      console.log('✅ Valid type works!');
      console.log('   ID:', validNotif.id);
      console.log('   Type:', validNotif.type);
      
      // Clean up
      await window.supabase.from('notifications').delete().eq('id', validNotif.id);
      console.log('🧹 Cleaned up valid notification');
    }

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ Constraint check complete!');
    console.log('');
    console.log('🎯 This will show us which notification types are allowed');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
