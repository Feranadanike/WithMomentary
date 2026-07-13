// Debug Real App Notifications - Console Script
// Run this while the app is open to see what's happening

(async function debugRealAppNotifications() {
  console.log('🔍 Debug Real App Notifications - Starting...');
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

    // 1. Check all notifications in database
    console.log('🔍 1. All notifications in database...');
    const { data: allNotifications, error: allNotifError } = await window.supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false });

    if (allNotifError) {
      console.error('❌ Error fetching all notifications:', allNotifError);
    } else {
      console.log(`📬 Total notifications in database: ${allNotifications.length}`);
      allNotifications.forEach((notif, index) => {
        console.log(`   ${index + 1}. [${notif.type}] ${notif.message}`);
        console.log(`      From: ${notif.from_user_id} | To: ${notif.to_user_id}`);
        console.log(`      Created: ${notif.created_at} | Read: ${notif.read}`);
        console.log(`      Action URL: ${notif.action_url}`);
        console.log('');
      });
    }

    console.log('');

    // 2. Check notifications for current user specifically
    console.log('🔍 2. Notifications for current user...');
    const { data: userNotifications, error: userNotifError } = await window.supabase
      .from('notifications')
      .select('*')
      .eq('to_user_id', user.id)
      .order('created_at', { ascending: false });

    if (userNotifError) {
      console.error('❌ Error fetching user notifications:', userNotifError);
    } else {
      console.log(`📬 Notifications for ${user.id}: ${userNotifications.length}`);
      if (userNotifications.length === 0) {
        console.log('   (No notifications found for current user)');
      } else {
        userNotifications.forEach((notif, index) => {
          console.log(`   ${index + 1}. [${notif.type}] ${notif.message}`);
          console.log(`      From: ${notif.from_user_id} | Created: ${notif.created_at}`);
          console.log(`      Read: ${notif.read} | Action URL: ${notif.action_url}`);
        });
      }
    }

    console.log('');

    // 3. Check if NotificationContext is working
    console.log('🔍 3. Checking NotificationContext...');
    
    // Check if the notification context is available
    if (window.React && window.React.useContext) {
      console.log('✅ React is available');
    } else {
      console.log('❌ React not available in window');
    }

    // Check if there's a notification context provider
    const notificationElements = document.querySelectorAll('[data-testid*="notification"], [class*="notification"], [id*="notification"]');
    console.log(`🔍 Found ${notificationElements.length} notification-related elements in DOM`);

    // Check if there's a notification dropdown or bell icon
    const bellElements = document.querySelectorAll('[class*="bell"], [class*="notification"], [aria-label*="notification"], [title*="notification"]');
    console.log(`🔍 Found ${bellElements.length} bell/notification UI elements`);

    console.log('');

    // 4. Test creating a notification and immediately checking
    console.log('🔍 4. Testing real-time notification creation...');
    const testNotification = {
      type: 'memory_shared',
      from_user_id: user.id,
      to_user_id: user.id, // Send to self for testing
      memory_id: null,
      message: 'REAL-TIME TEST: You were tagged in a memory!',
      read: false,
      action_url: 'test:realtime'
    };

    console.log('🧪 Creating real-time test notification...');
    const { data: realtimeNotif, error: realtimeError } = await window.supabase
      .from('notifications')
      .insert(testNotification)
      .select()
      .single();

    if (realtimeError) {
      console.error('❌ Error creating real-time notification:', realtimeError);
    } else {
      console.log('✅ Real-time notification created!');
      console.log('   ID:', realtimeNotif.id);
      console.log('   Message:', realtimeNotif.message);
      
      // Wait a moment and check if it appears
      console.log('⏳ Waiting 2 seconds to see if notification appears in UI...');
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Check if the notification count changed
      const { data: updatedNotifications } = await window.supabase
        .from('notifications')
        .select('*')
        .eq('to_user_id', user.id)
        .order('created_at', { ascending: false });

      console.log(`📊 Notification count after creation: ${updatedNotifications.length}`);
      
      // Clean up
      console.log('🧹 Cleaning up real-time test notification...');
      await window.supabase
        .from('notifications')
        .delete()
        .eq('id', realtimeNotif.id);
      console.log('✅ Real-time test notification cleaned up');
    }

    console.log('');

    // 5. Check if there are any console errors
    console.log('🔍 5. Checking for console errors...');
    console.log('   (Check the browser console for any red error messages)');
    console.log('   (Look for errors related to notifications, React, or Supabase)');

    console.log('');
    console.log('='.repeat(60));
    console.log('✅ Real app notification debug complete!');
    console.log('');
    console.log('📋 Summary:');
    console.log('1. Total notifications in DB:', allNotifications?.length || 0);
    console.log('2. Notifications for current user:', userNotifications?.length || 0);
    console.log('3. Notification UI elements found:', bellElements.length);
    console.log('4. Real-time creation:', realtimeError ? '❌ Failed' : '✅ Worked');
    console.log('');
    console.log('🎯 Next steps:');
    console.log('- If notifications exist in DB but not in UI: Check NotificationContext');
    console.log('- If no notifications in DB: Check memory creation process');
    console.log('- If UI elements not found: Check notification dropdown component');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
