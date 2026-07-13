// TEST FIXED REMOVE FRIEND - Run this in browser console
async function testFixedRemoveFriend() {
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
  
  // Use the NEW fixed approach - two separate delete queries
  console.log('🔄 Trying first direction: user_id =', user.id, ', friend_id =', friendId);
  const { data: delete1, error: error1 } = await window.supabase
    .from('friends')
    .delete()
    .eq('user_id', user.id)
    .eq('friend_id', friendId);
  
  console.log('🔄 Trying second direction: user_id =', friendId, ', friend_id =', user.id);
  const { data: delete2, error: error2 } = await window.supabase
    .from('friends')
    .delete()
    .eq('user_id', friendId)
    .eq('friend_id', user.id);
  
  if (error1) console.error('❌ Error1:', error1);
  if (error2) console.error('❌ Error2:', error2);
  
  console.log('✅ Delete results - Direction 1:', delete1, 'Direction 2:', delete2);
  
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
  
  if (friendsAfter.length < friendsBefore.length) {
    console.log('🎉 SUCCESS! Friend was removed');
  } else {
    console.log('❌ FAILED! Friend was NOT removed');
  }
}

testFixedRemoveFriend();
