// Debug Feed Filtering
// Run this in your browser console

(async function() {
  console.log('🔍 Debugging Feed Filtering...');
  
  // Get current user
  const { data: { user } } = await window.supabase.auth.getUser();
  console.log('👤 Current user:', user?.id);
  
  // Get all memories
  const { data: memories, error: memoriesError } = await window.supabase
    .from('memories')
    .select('*')
    .order('created_at', { ascending: false });
    
  if (memoriesError) {
    console.error('❌ Error fetching memories:', memoriesError);
    return;
  }
  
  console.log('📝 All memories:', memories.length);
  memories.forEach((memory, index) => {
    console.log(`Memory ${index + 1}:`, {
      id: memory.id,
      type: memory.type,
      privacy: memory.privacy,
      user_id: memory.user_id,
      content: memory.content.substring(0, 50) + '...',
      created_at: memory.created_at
    });
  });
  
  // Get friends
  const { data: friends, error: friendsError } = await window.supabase
    .from('friends')
    .select('*')
    .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`)
    .eq('status', 'accepted');
    
  if (friendsError) {
    console.error('❌ Error fetching friends:', friendsError);
    return;
  }
  
  console.log('👥 Friends:', friends.length);
  friends.forEach((friend, index) => {
    console.log(`Friend ${index + 1}:`, {
      user_id: friend.user_id,
      friend_id: friend.friend_id,
      status: friend.status
    });
  });
  
  // Check which memories should appear in feed
  const currentUserId = user.id;
  
  memories.forEach((memory, index) => {
    const memoryUserId = memory.user_id;
    const isOwner = memoryUserId === currentUserId;
    const isAuthorFriend = friends.some(friend => 
      friend.user_id === currentUserId ? friend.friend_id === memoryUserId : friend.user_id === memoryUserId
    );
    
    console.log(`\n🔍 Memory ${index + 1} Analysis:`);
    console.log(`  - ID: ${memory.id}`);
    console.log(`  - Type: ${memory.type}`);
    console.log(`  - Privacy: ${memory.privacy}`);
    console.log(`  - Is Owner: ${isOwner}`);
    console.log(`  - Is Author Friend: ${isAuthorFriend}`);
    
    if (isOwner) {
      const shouldShow = memory.privacy !== 'private';
      console.log(`  - Should show in feed: ${shouldShow} (owner, privacy: ${memory.privacy})`);
    } else {
      const shouldShow = memory.privacy === 'friends' && isAuthorFriend;
      console.log(`  - Should show in feed: ${shouldShow} (not owner, privacy: ${memory.privacy}, is friend: ${isAuthorFriend})`);
    }
  });
  
  console.log('\n✅ Debug complete!');
})();
