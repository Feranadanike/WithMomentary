// Debug Feed Filtering Detailed
// Run this in your browser console

(async function() {
  console.log('🔍 Debugging Feed Filtering in Detail...');
  
  // Get current user
  const { data: { user } } = await window.supabase.auth.getUser();
  console.log('👤 Current user:', user?.id);
  
  // Get all memories from database
  const { data: dbMemories, error: dbError } = await window.supabase
    .from('memories')
    .select('*')
    .order('created_at', { ascending: false });
    
  if (dbError) {
    console.error('❌ Error fetching database memories:', dbError);
    return;
  }
  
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
  
  // Helper function to check if a user is a friend (copied from SocialFeed)
  const isFriend = (userId) => {
    return friends.some((friend) => friend.user_id === userId || friend.friend_id === userId);
  };
  
  // Helper function to check if user is tagged in memory (copied from SocialFeed)
  const isUserTagged = (memory) => {
    if (!user) return false;
    
    const userEmail = user.email?.split('@')[0]?.toLowerCase();
    const userId = user.id.toLowerCase();

    return memory.taggedUsers?.some(taggedUsername => {
      const cleanTaggedUsername = taggedUsername.replace('@', '').toLowerCase();
      return cleanTaggedUsername === userEmail || cleanTaggedUsername === userId;
    }) ?? false;
  };
  
  // Helper function to check if memory should be hidden from feed (copied from SocialFeed)
  const shouldHideFromFeed = (date) => {
    const now = new Date();
    const memoryDate = new Date(date);
    const diffInHours = (now - memoryDate) / (1000 * 60 * 60);
    return diffInHours > 48;
  };
  
  // Test filtering logic on each memory
  console.log('\n🔍 Testing Feed Filtering Logic:');
  
  dbMemories.forEach((memory, index) => {
    console.log(`\n📝 Memory ${index + 1}: ${memory.type} - "${memory.content.substring(0, 30)}..."`);
    
    const memoryUserId = memory.user_id;
    const currentUserId = user.id;
    
    console.log(`  - Memory User ID: ${memoryUserId}`);
    console.log(`  - Current User ID: ${currentUserId}`);
    console.log(`  - Has User ID: ${!!memoryUserId}`);
    
    // Skip memories without a userId
    if (!memoryUserId) {
      console.log(`  ❌ FILTERED OUT: No userId`);
      return;
    }
    
    // Check if memory should be hidden from feed (after 48 hours)
    const memoryDate = new Date(memory.created_at);
    const isExpiredFromFeed = shouldHideFromFeed(memoryDate);
    console.log(`  - Created: ${memoryDate.toLocaleString()}`);
    console.log(`  - Hours ago: ${((new Date() - memoryDate) / (1000 * 60 * 60)).toFixed(2)}`);
    console.log(`  - Is Expired: ${isExpiredFromFeed}`);
    
    if (isExpiredFromFeed) {
      console.log(`  ❌ FILTERED OUT: Expired from feed (>48 hours)`);
      return;
    }
    
    // Show user's own memories only if they're not private
    const isOwner = memoryUserId === currentUserId;
    console.log(`  - Is Owner: ${isOwner}`);
    console.log(`  - Privacy: ${memory.privacy}`);
    
    if (isOwner) {
      const shouldShow = memory.privacy !== 'private';
      console.log(`  - Should show (owner): ${shouldShow}`);
      if (shouldShow) {
        console.log(`  ✅ PASSED FILTER: Owner's non-private memory`);
      } else {
        console.log(`  ❌ FILTERED OUT: Owner's private memory`);
      }
      return;
    }

    // Check if the author is a friend
    const isAuthorFriend = isFriend(memoryUserId);
    console.log(`  - Is Author Friend: ${isAuthorFriend}`);
    
    // Check if user is tagged in this memory
    const isTagged = isUserTagged(memory);
    console.log(`  - Is Tagged: ${isTagged}`);
    console.log(`  - Tagged Users: ${memory.taggedUsers || 'none'}`);
    
    // For friends memories: show if author is friend OR user is tagged
    if (memory.privacy === 'friends') {
      const shouldShow = isAuthorFriend || isTagged;
      console.log(`  - Should show (friends): ${shouldShow} (friend: ${isAuthorFriend}, tagged: ${isTagged})`);
      if (shouldShow) {
        console.log(`  ✅ PASSED FILTER: Friends memory (friend or tagged)`);
      } else {
        console.log(`  ❌ FILTERED OUT: Friends memory (not friend and not tagged)`);
      }
      return;
    }
    
    // Private memories are never shown to others
    console.log(`  ❌ FILTERED OUT: Private memory (not owner)`);
  });
  
  console.log('\n✅ Debug complete!');
})();
