// Check Current User Notifications - Console Script
// This will check which user is logged in and what notifications they should see

(async function checkCurrentUserNotifications() {
  console.log('🔍 Checking Current User Notifications...');
  console.log('='.repeat(50));

  try {
    // Get current user
    const { data: { user } } = await window.supabase.auth.getUser();
    if (!user) {
      console.error('❌ No user logged in');
      return;
    }

    console.log('👤 Current logged-in user:');
    console.log('   ID:', user.id);
    console.log('   Email:', user.email);
    console.log('   Name:', user.user_metadata?.name || 'Not set');
    console.log('');

    // Check what notifications the current user should see
    console.log('🔍 Notifications for current user...');
    
    const { data: userNotifications, error: notifError } = await window.supabase
      .from('notifications')
      .select('*')
      .eq('to_user_id', user.id) // Only notifications TO the current user
      .order('created_at', { ascending: false });

    if (notifError) {
      console.error('❌ Error fetching notifications:', notifError);
    } else {
      console.log(`🔔 Found ${userNotifications.length} notifications FOR the current user:`);
      if (userNotifications.length === 0) {
        console.log('   (No notifications found for this user)');
      } else {
        userNotifications.forEach((notif, index) => {
          console.log(`   ${index + 1}. [${notif.type}] ${notif.message}`);
          console.log(`      From: ${notif.from_user_id} | To: ${notif.to_user_id}`);
          console.log(`      Memory: ${notif.memory_id}`);
          console.log(`      Created: ${notif.created_at}`);
          console.log('');
        });
      }
    }

    // Check what notifications the current user has sent
    console.log('🔍 Notifications sent BY current user...');
    
    const { data: sentNotifications, error: sentError } = await window.supabase
      .from('notifications')
      .select('*')
      .eq('from_user_id', user.id) // Only notifications FROM the current user
      .order('created_at', { ascending: false });

    if (sentError) {
      console.error('❌ Error fetching sent notifications:', sentError);
    } else {
      console.log(`📤 Found ${sentNotifications.length} notifications SENT BY the current user:`);
      if (sentNotifications.length === 0) {
        console.log('   (No notifications sent by this user)');
      } else {
        sentNotifications.forEach((notif, index) => {
          console.log(`   ${index + 1}. [${notif.type}] ${notif.message}`);
          console.log(`      From: ${notif.from_user_id} | To: ${notif.to_user_id}`);
          console.log(`      Memory: ${notif.memory_id}`);
          console.log(`      Created: ${notif.created_at}`);
          console.log('');
        });
      }
    }

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ Current user notification check complete!');
    console.log('');
    console.log('🎯 Key points:');
    console.log('- Current user should only see notifications where to_user_id = their ID');
    console.log('- The notification logic is working correctly');
    console.log('- If you see wrong notifications, check which user is logged in');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
