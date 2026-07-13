// Mark Notifications as Unread - Console Script
// This will mark some notifications as unread so you can see them in the UI

(async function markNotificationsUnread() {
  console.log('🔍 Marking Notifications as Unread - Starting...');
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

    // 1. Get all notifications for current user
    console.log('🔍 1. Getting current notifications...');
    const { data: notifications, error: notifError } = await window.supabase
      .from('notifications')
      .select('*')
      .eq('to_user_id', user.id)
      .order('created_at', { ascending: false });

    if (notifError) {
      console.error('❌ Error fetching notifications:', notifError);
      return;
    }

    console.log(`📬 Found ${notifications.length} notifications:`);
    notifications.forEach((notif, index) => {
      console.log(`   ${index + 1}. [${notif.type}] ${notif.message}`);
      console.log(`      Read: ${notif.read} | Created: ${notif.created_at}`);
    });

    console.log('');

    // 2. Mark the most recent 2 notifications as unread
    console.log('🔍 2. Marking recent notifications as unread...');
    const recentNotifications = notifications.slice(0, 2);
    
    for (const notification of recentNotifications) {
      console.log(`📝 Marking notification as unread: ${notification.message}`);
      
      const { error: updateError } = await window.supabase
        .from('notifications')
        .update({ read: false })
        .eq('id', notification.id);

      if (updateError) {
        console.error(`❌ Error updating notification ${notification.id}:`, updateError);
      } else {
        console.log(`✅ Notification marked as unread: ${notification.id}`);
      }
    }

    console.log('');

    // 3. Verify the changes
    console.log('🔍 3. Verifying changes...');
    const { data: updatedNotifications, error: verifyError } = await window.supabase
      .from('notifications')
      .select('*')
      .eq('to_user_id', user.id)
      .order('created_at', { ascending: false });

    if (verifyError) {
      console.error('❌ Error verifying notifications:', verifyError);
    } else {
      console.log(`📬 Updated notifications:`);
      const unreadCount = updatedNotifications.filter(n => !n.read).length;
      console.log(`   Total: ${updatedNotifications.length}`);
      console.log(`   Unread: ${unreadCount}`);
      console.log(`   Read: ${updatedNotifications.length - unreadCount}`);
      
      console.log('');
      console.log('📋 Unread notifications:');
      updatedNotifications
        .filter(n => !n.read)
        .forEach((notif, index) => {
          console.log(`   ${index + 1}. [${notif.type}] ${notif.message}`);
          console.log(`      Created: ${notif.created_at}`);
        });
    }

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ Mark notifications as unread complete!');
    console.log('');
    console.log('🎯 Next steps:');
    console.log('- Check the notification bell icon in the app');
    console.log('- You should see a red badge with the unread count');
    console.log('- Click the bell to see the unread notifications');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
