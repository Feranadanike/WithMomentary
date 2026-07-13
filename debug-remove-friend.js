// DEBUG SCRIPT - Run this in browser console to test friend removal directly
async function testRemoveFriend() {
  const { data: { user } } = await window.supabase.auth.getUser();
  if (!user) { 
    console.log('❌ Not logged in'); 
    return; 
  }
  
  console.log('🔍 Current user:', user.id);
  
  // First, let's see what friends exist
  const { data: friendsBefore, error: beforeError } = await window.supabase
    .from('friends')
    .select('*')
    .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`)
    .eq('status', 'accepted');
  
  if (beforeError) {
    console.error('❌ Error fetching friends before:', beforeError);
    return;
  }
  
  console.log('📊 Friends before removal:', friendsBefore);
  
  if (friendsBefore.length === 0) {
    console.log('❌ No friends to remove');
    return;
  }
  
  // Get the friend to remove (use the first one for testing)
  const friendToRemove = friendsBefore[0];
  const friendId = friendToRemove.user_id === user.id ? friendToRemove.friend_id : friendToRemove.user_id;
  
  console.log('🗑️ Attempting to remove friend:', friendId);
  console.log('🗑️ Friendship record:', friendToRemove);
  
  // Try the same query that FriendService.removeFriend uses
  const { data: deleteResult, error: deleteError } = await window.supabase
    .from('friends')
    .delete()
    .or(`and(user_id.eq.${user.id},friend_id.eq.${friendId}),and(user_id.eq.${friendId},friend_id.eq.${user.id})`);
  
  if (deleteError) {
    console.error('❌ Error deleting friend:', deleteError);
    return;
  }
  
  console.log('✅ Delete result:', deleteResult);
  
  // Check friends after deletion
  const { data: friendsAfter, error: afterError } = await window.supabase
    .from('friends')
    .select('*')
    .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`)
    .eq('status', 'accepted');
  
  if (afterError) {
    console.error('❌ Error fetching friends after:', afterError);
    return;
  }
  
  console.log('📊 Friends after removal:', friendsAfter);
  console.log('📈 Friends count before:', friendsBefore.length, 'after:', friendsAfter.length);
}

testRemoveFriend();
