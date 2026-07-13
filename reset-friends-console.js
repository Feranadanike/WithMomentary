// ============================================
// RESET FRIENDS & NOTIFICATIONS - CONSOLE CODE
// Copy and paste this in your browser console (F12)
// ============================================

async function resetFriendsAndNotifications() {
  console.log('🧹 Starting fresh reset...');
  
  try {
    // Get the current user
    const { data: { user }, error: userError } = await window.supabase.auth.getUser();
    if (userError || !user) {
      console.error('❌ Not logged in or user error:', userError);
      return;
    }
    
    console.log('👤 Current user:', user.id);
    
    // 1. Delete all friend relationships for this user
    console.log('🤝 Deleting all friendships...');
    const { error: friendsError } = await window.supabase
      .from('friends')
      .delete()
      .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`);
    
    if (friendsError) {
      console.error('❌ Error deleting friends:', friendsError);
    } else {
      console.log('✅ All friendships deleted');
    }
    
    // 2. Delete all notifications for this user
    console.log('🔔 Deleting all notifications...');
    const { error: notificationsError } = await window.supabase
      .from('notifications')
      .delete()
      .or(`from_user_id.eq.${user.id},to_user_id.eq.${user.id}`);
    
    if (notificationsError) {
      console.error('❌ Error deleting notifications:', notificationsError);
    } else {
      console.log('✅ All notifications deleted');
    }
    
    // 3. Reset invite code (make it inactive)
    console.log('🎫 Resetting invite code...');
    const { error: inviteError } = await window.supabase
      .from('invite_codes')
      .update({ is_active: false })
      .eq('user_id', user.id);
    
    if (inviteError) {
      console.error('❌ Error resetting invite code:', inviteError);
    } else {
      console.log('✅ Invite code reset');
    }
    
    // 4. Clear localStorage (if any)
    console.log('💾 Clearing localStorage...');
    localStorage.removeItem('local_friends');
    localStorage.removeItem(`notifications_${user.id}`);
    console.log('✅ localStorage cleared');
    
    console.log('🎉 RESET COMPLETE! You can now start fresh:');
    console.log('   1. Generate a new invite code');
    console.log('   2. Send friend requests');
    console.log('   3. Test notifications');
    console.log('');
    console.log('🔄 Refreshing page in 2 seconds...');
    
    // Refresh the page to see changes
    setTimeout(() => {
      window.location.reload();
    }, 2000);
    
  } catch (error) {
    console.error('❌ Unexpected error during reset:', error);
  }
}

// Run the reset
resetFriendsAndNotifications();
