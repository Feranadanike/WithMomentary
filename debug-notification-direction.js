// Debug Notification Direction - Console Script
// This will test notification creation in different directions

(async function debugNotificationDirection() {
  console.log('🔍 Debugging Notification Direction...');
  console.log('='.repeat(50));

  try {
    // Get current user
    const { data: { user } } = await window.supabase.auth.getUser();
    if (!user) {
      console.error('❌ No user logged in');
      return;
    }

    console.log('👤 Current user:', user.id);
    console.log('👤 Target user: 522b5c8b-6d0d-4e03-839f-c227d408cfb0');
    console.log('');

    // Test 1: Current user sends notification to target user (this should work)
    console.log('🔍 Test 1: Current user → Target user');
    
    const { data: notif1, error: error1 } = await window.supabase
      .from('notifications')
      .insert({
        type: 'memory_shared',
        from_user_id: user.id, // Current user sends
        to_user_id: '522b5c8b-6d0d-4e03-839f-c227d408cfb0', // To target user
        memory_id: null,
        message: 'Test notification from current user to target user',
        read: false,
        action_url: 'test:direction1'
      })
      .select()
      .single();

    if (error1) {
      console.error('❌ Test 1 failed:', error1.message);
    } else {
      console.log('✅ Test 1 successful! ID:', notif1.id);
      // Clean up
      await window.supabase.from('notifications').delete().eq('id', notif1.id);
    }

    // Test 2: Target user sends notification to current user (this should work)
    console.log('🔍 Test 2: Target user → Current user');
    
    const { data: notif2, error: error2 } = await window.supabase
      .from('notifications')
      .insert({
        type: 'memory_shared',
        from_user_id: '522b5c8b-6d0d-4e03-839f-c227d408cfb0', // Target user sends
        to_user_id: user.id, // To current user
        memory_id: null,
        message: 'Test notification from target user to current user',
        read: false,
        action_url: 'test:direction2'
      })
      .select()
      .single();

    if (error2) {
      console.error('❌ Test 2 failed:', error2.message);
    } else {
      console.log('✅ Test 2 successful! ID:', notif2.id);
      // Clean up
      await window.supabase.from('notifications').delete().eq('id', notif2.id);
    }

    // Test 3: Current user sends notification to themselves (this should work)
    console.log('🔍 Test 3: Current user → Current user');
    
    const { data: notif3, error: error3 } = await window.supabase
      .from('notifications')
      .insert({
        type: 'memory_shared',
        from_user_id: user.id, // Current user sends
        to_user_id: user.id, // To themselves
        memory_id: null,
        message: 'Test notification from current user to themselves',
        read: false,
        action_url: 'test:direction3'
      })
      .select()
      .single();

    if (error3) {
      console.error('❌ Test 3 failed:', error3.message);
    } else {
      console.log('✅ Test 3 successful! ID:', notif3.id);
      // Clean up
      await window.supabase.from('notifications').delete().eq('id', notif3.id);
    }

    // Test 4: Test with a real memory ID
    console.log('🔍 Test 4: With real memory ID');
    
    // First create a memory
    const { data: memoryData, error: memoryError } = await window.supabase
      .from('memories')
      .insert({
        user_id: user.id,
        type: 'text',
        title: 'Test Memory for Notifications',
        content: 'This memory tests notification direction',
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
    } else {
      console.log('✅ Memory created! ID:', memoryData.id);
      
      // Now test notification with real memory ID
      const { data: notif4, error: error4 } = await window.supabase
        .from('notifications')
        .insert({
          type: 'memory_shared',
          from_user_id: user.id,
          to_user_id: '522b5c8b-6d0d-4e03-839f-c227d408cfb0',
          memory_id: memoryData.id, // Real memory ID
          message: `You were tagged in a memory: "${memoryData.title}"`,
          read: false,
          action_url: `memory:${memoryData.id}`
        })
        .select()
        .single();

      if (error4) {
        console.error('❌ Test 4 failed:', error4.message);
        console.log('Error details:', {
          code: error4.code,
          message: error4.message,
          details: error4.details,
          hint: error4.hint
        });
      } else {
        console.log('✅ Test 4 successful! ID:', notif4.id);
        // Clean up
        await window.supabase.from('notifications').delete().eq('id', notif4.id);
      }
      
      // Clean up memory
      await window.supabase.from('memories').delete().eq('id', memoryData.id);
    }

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ Notification direction test complete!');
    console.log('');
    console.log('🎯 This will show us which notification directions work');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
