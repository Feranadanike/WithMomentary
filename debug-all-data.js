// Debug All Data - Console Script
// This will check all data across users and tables

(async function debugAllData() {
  console.log('🔍 Debug All Data - Comprehensive Check...');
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

    // 1. Check ALL memories (no user filter)
    console.log('🔍 1. ALL memories in database (no filter)...');
    const { data: allMemories, error: allMemoriesError } = await window.supabase
      .from('memories')
      .select('id, title, user_id, created_at')
      .order('created_at', { ascending: false });

    if (allMemoriesError) {
      console.error('❌ Error fetching all memories:', allMemoriesError);
    } else {
      console.log(`📝 Found ${allMemories.length} total memories in database:`);
      allMemories.forEach((memory, index) => {
        console.log(`   ${index + 1}. ID: ${memory.id}`);
        console.log(`      Title: "${memory.title}"`);
        console.log(`      Owner: ${memory.user_id}`);
        console.log(`      Created: ${memory.created_at}`);
        console.log('');
      });
    }

    // 2. Check ALL comments (no user filter)
    console.log('🔍 2. ALL comments in database (no filter)...');
    const { data: allComments, error: allCommentsError } = await window.supabase
      .from('memory_comments')
      .select('id, memory_id, user_id, content, created_at')
      .order('created_at', { ascending: false });

    if (allCommentsError) {
      console.error('❌ Error fetching all comments:', allCommentsError);
    } else {
      console.log(`💬 Found ${allComments.length} total comments in database:`);
      allComments.forEach((comment, index) => {
        console.log(`   ${index + 1}. ID: ${comment.id}`);
        console.log(`      Memory ID: ${comment.memory_id}`);
        console.log(`      User ID: ${comment.user_id}`);
        console.log(`      Content: "${comment.content}"`);
        console.log(`      Created: ${comment.created_at}`);
        console.log('');
      });
    }

    // 3. Check ALL likes (no user filter)
    console.log('🔍 3. ALL likes in database (no filter)...');
    const { data: allLikes, error: allLikesError } = await window.supabase
      .from('memory_likes')
      .select('id, memory_id, user_id, created_at')
      .order('created_at', { ascending: false });

    if (allLikesError) {
      console.error('❌ Error fetching all likes:', allLikesError);
    } else {
      console.log(`❤️  Found ${allLikes.length} total likes in database:`);
      allLikes.forEach((like, index) => {
        console.log(`   ${index + 1}. ID: ${like.id}`);
        console.log(`      Memory ID: ${like.memory_id}`);
        console.log(`      User ID: ${like.user_id}`);
        console.log(`      Created: ${like.created_at}`);
        console.log('');
      });
    }

    // 4. Check ALL notifications (no user filter)
    console.log('🔍 4. ALL notifications in database (no filter)...');
    const { data: allNotifications, error: allNotificationsError } = await window.supabase
      .from('notifications')
      .select('id, type, from_user_id, to_user_id, memory_id, message, created_at')
      .order('created_at', { ascending: false });

    if (allNotificationsError) {
      console.error('❌ Error fetching all notifications:', allNotificationsError);
    } else {
      console.log(`🔔 Found ${allNotifications.length} total notifications in database:`);
      allNotifications.forEach((notif, index) => {
        console.log(`   ${index + 1}. [${notif.type}] ${notif.message}`);
        console.log(`      From: ${notif.from_user_id} | To: ${notif.to_user_id}`);
        console.log(`      Memory: ${notif.memory_id}`);
        console.log(`      Created: ${notif.created_at}`);
        console.log('');
      });
    }

    // 5. Check if there are any local memory IDs in any table
    console.log('🔍 5. Checking for local memory IDs across all tables...');
    const localMemoryIds = [];
    
    // Check memories
    const localMemories = allMemories?.filter(m => m.id.startsWith('local_'));
    if (localMemories && localMemories.length > 0) {
      localMemoryIds.push(...localMemories.map(m => m.id));
      console.log(`⚠️  Found ${localMemories.length} memories with local IDs:`);
      localMemories.forEach(m => console.log(`   - ${m.id}`));
    }

    // Check comments
    const localComments = allComments?.filter(c => c.memory_id.startsWith('local_'));
    if (localComments && localComments.length > 0) {
      localMemoryIds.push(...localComments.map(c => c.memory_id));
      console.log(`⚠️  Found ${localComments.length} comments with local memory IDs:`);
      localComments.forEach(c => console.log(`   - ${c.memory_id}`));
    }

    // Check likes
    const localLikes = allLikes?.filter(l => l.memory_id.startsWith('local_'));
    if (localLikes && localLikes.length > 0) {
      localMemoryIds.push(...localLikes.map(l => l.memory_id));
      console.log(`⚠️  Found ${localLikes.length} likes with local memory IDs:`);
      localLikes.forEach(l => console.log(`   - ${l.memory_id}`));
    }

    // Check notifications
    const localNotifs = allNotifications?.filter(n => n.memory_id && n.memory_id.startsWith('local_'));
    if (localNotifs && localNotifs.length > 0) {
      localMemoryIds.push(...localNotifs.map(n => n.memory_id));
      console.log(`⚠️  Found ${localNotifs.length} notifications with local memory IDs:`);
      localNotifs.forEach(n => console.log(`   - ${n.memory_id}`));
    }

    if (localMemoryIds.length === 0) {
      console.log('✅ No local memory IDs found in any table');
    }

    console.log('');
    console.log('='.repeat(60));
    console.log('✅ Comprehensive data check complete!');
    console.log('');
    console.log('📊 Summary:');
    console.log(`- Total memories: ${allMemories?.length || 0}`);
    console.log(`- Total comments: ${allComments?.length || 0}`);
    console.log(`- Total likes: ${allLikes?.length || 0}`);
    console.log(`- Total notifications: ${allNotifications?.length || 0}`);
    console.log(`- Local memory IDs found: ${localMemoryIds.length}`);
    console.log('');
    console.log('🎯 This explains why notifications aren\'t working:');
    console.log('- If there are no memories/comments in the database, there\'s nothing to create notifications for');
    console.log('- If there are local memory IDs, they can\'t be used for foreign key constraints');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
