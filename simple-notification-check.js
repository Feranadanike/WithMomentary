// Simple Notification Check - Console Script
// Copy and paste this entire script in your browser console

(async function checkNotifications() {
  console.log('🔍 Simple Notification Check - Starting...');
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

    // 1. Check notifications table access
    console.log('🔍 1. Testing notifications table access...');
    const { data: notifications, error } = await window.supabase
      .from('notifications')
      .select('*')
      .limit(1);

    if (error) {
      console.error('❌ Error accessing notifications table:', error);
    } else {
      console.log('✅ Notifications table accessible');
    }

    console.log('');

    // 2. Check current notifications
    console.log('🔍 2. Current notifications for this user...');
    const { data: userNotifications, error: notifError } = await window.supabase
      .from('notifications')
      .select('*')
      .eq('to_user_id', user.id)
      .order('created_at', { ascending: false });

    if (notifError) {
      console.error('❌ Error fetching notifications:', notifError);
    } else {
      console.log(`📬 Found ${userNotifications.length} notifications:`);
      if (userNotifications.length === 0) {
        console.log('   (No notifications found)');
      } else {
        userNotifications.forEach((notif, index) => {
          console.log(`   ${index + 1}. [${notif.type}] ${notif.message}`);
          console.log(`      From: ${notif.from_user_id} | Created: ${notif.created_at}`);
        });
      }
    }

    console.log('');

    // 3. Test creating a notification
    console.log('🔍 3. Testing notification creation...');
    const testNotification = {
      type: 'memory_shared',
      from_user_id: user.id,
      to_user_id: user.id,
      memory_id: null,
      message: 'Test notification - you were tagged in a memory',
      read: false,
      action_url: 'test:notification'
    };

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

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ Notification check complete!');
    console.log('');
    console.log('📋 Summary:');
    console.log('1. Notifications table accessible:', !error ? '✅' : '❌');
    console.log('2. Current notifications:', userNotifications?.length || 0);
    console.log('3. Can create notifications:', !createError ? '✅' : '❌');
    console.log('');
    console.log('🎯 Next steps:');
    console.log('- If notifications work: Create a memory and tag a friend');
    console.log('- If errors: Check Supabase RLS policies');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
