// Test Complete Memory Flow - Console Script
// This will test the complete memory creation flow with notifications

(async function testCompleteMemoryFlow() {
  console.log('🧪 Testing Complete Memory Flow...');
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

    // 1. Create a memory (like the app does)
    console.log('🔍 1. Creating memory...');
    
    const { data: memoryData, error: memoryError } = await window.supabase
      .from('memories')
      .insert({
        user_id: user.id,
        type: 'text',
        title: 'Complete Flow Test Memory',
        content: 'This memory tests the complete flow including notifications',
        mood: 'happy',
        tags: ['test', 'complete'],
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

    console.log('✅ Memory created successfully!');
    console.log('   ID:', memoryData.id);
    console.log('   Title:', memoryData.title);

    // 2. Add memory tags
    console.log('🔍 2. Adding memory tags...');
    
    const { data: tagData, error: tagError } = await window.supabase
      .from('memory_tags')
      .insert({
        memory_id: memoryData.id,
        tagged_user_id: '522b5c8b-6d0d-4e03-839f-c227d408cfb0' // Tag another user
      })
      .select()
      .single();

    if (tagError) {
      console.error('❌ Memory tag creation failed:', tagError);
    } else {
      console.log('✅ Memory tag created successfully!');
      console.log('   Tag ID:', tagData.id);
    }

    // 3. Create notification for tagged user
    console.log('🔍 3. Creating notification for tagged user...');
    
    const { data: notifData, error: notifError } = await window.supabase
      .from('notifications')
      .insert({
        type: 'memory_shared',
        from_user_id: user.id,
        to_user_id: '522b5c8b-6d0d-4e03-839f-c227d408cfb0',
        memory_id: memoryData.id,
        message: `You were tagged in a memory: "${memoryData.title}"`,
        read: false,
        action_url: `memory:${memoryData.id}`
      })
      .select()
      .single();

    if (notifError) {
      console.error('❌ Notification creation failed:', notifError);
    } else {
      console.log('✅ Notification created successfully!');
      console.log('   Notification ID:', notifData.id);
      console.log('   Message:', notifData.message);
    }

    // 4. Test like functionality
    console.log('🔍 4. Testing like functionality...');
    
    const { data: likeData, error: likeError } = await window.supabase
      .from('memory_likes')
      .insert({
        memory_id: memoryData.id,
        user_id: '522b5c8b-6d0d-4e03-839f-c227d408cfb0' // Different user likes
      })
      .select()
      .single();

    if (likeError) {
      console.error('❌ Like creation failed:', likeError);
    } else {
      console.log('✅ Like created successfully!');
      console.log('   Like ID:', likeData.id);
    }

    // 5. Create like notification
    console.log('🔍 5. Creating like notification...');
    
    const { data: likeNotifData, error: likeNotifError } = await window.supabase
      .from('notifications')
      .insert({
        type: 'like',
        from_user_id: '522b5c8b-6d0d-4e03-839f-c227d408cfb0',
        to_user_id: user.id, // Memory owner gets notification
        memory_id: memoryData.id,
        message: `Someone liked your memory "${memoryData.title}"`,
        read: false,
        action_url: `memory:${memoryData.id}`
      })
      .select()
      .single();

    if (likeNotifError) {
      console.error('❌ Like notification creation failed:', likeNotifError);
    } else {
      console.log('✅ Like notification created successfully!');
      console.log('   Like Notification ID:', likeNotifData.id);
    }

    // 6. Test comment functionality
    console.log('🔍 6. Testing comment functionality...');
    
    const { data: commentData, error: commentError } = await window.supabase
      .from('memory_comments')
      .insert({
        memory_id: memoryData.id,
        user_id: '522b5c8b-6d0d-4e03-839f-c227d408cfb0', // Different user comments
        content: 'This is a test comment!'
      })
      .select()
      .single();

    if (commentError) {
      console.error('❌ Comment creation failed:', commentError);
    } else {
      console.log('✅ Comment created successfully!');
      console.log('   Comment ID:', commentData.id);
    }

    // 7. Create comment notification
    console.log('🔍 7. Creating comment notification...');
    
    const { data: commentNotifData, error: commentNotifError } = await window.supabase
      .from('notifications')
      .insert({
        type: 'comment',
        from_user_id: '522b5c8b-6d0d-4e03-839f-c227d408cfb0',
        to_user_id: user.id, // Memory owner gets notification
        memory_id: memoryData.id,
        message: `Someone commented on your memory "${memoryData.title}"`,
        read: false,
        action_url: `memory:${memoryData.id}`
      })
      .select()
      .single();

    if (commentNotifError) {
      console.error('❌ Comment notification creation failed:', commentNotifError);
    } else {
      console.log('✅ Comment notification created successfully!');
      console.log('   Comment Notification ID:', commentNotifData.id);
    }

    // 8. Check all notifications for the current user
    console.log('🔍 8. Checking all notifications for current user...');
    
    const { data: allNotifications, error: allNotifError } = await window.supabase
      .from('notifications')
      .select('*')
      .eq('to_user_id', user.id)
      .order('created_at', { ascending: false });

    if (allNotifError) {
      console.error('❌ Error fetching notifications:', allNotifError);
    } else {
      console.log(`✅ Found ${allNotifications.length} notifications for current user:`);
      allNotifications.forEach((notif, index) => {
        console.log(`   ${index + 1}. [${notif.type}] ${notif.message}`);
        console.log(`      From: ${notif.from_user_id} | Created: ${notif.created_at}`);
      });
    }

    // Clean up
    console.log('🧹 Cleaning up test data...');
    await window.supabase.from('notifications').delete().eq('memory_id', memoryData.id);
    await window.supabase.from('memory_comments').delete().eq('memory_id', memoryData.id);
    await window.supabase.from('memory_likes').delete().eq('memory_id', memoryData.id);
    await window.supabase.from('memory_tags').delete().eq('memory_id', memoryData.id);
    await window.supabase.from('memories').delete().eq('id', memoryData.id);
    console.log('✅ Test data cleaned up');

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ Complete memory flow test complete!');
    console.log('');
    console.log('🎯 If all steps worked, the app should be able to create memories and notifications!');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
