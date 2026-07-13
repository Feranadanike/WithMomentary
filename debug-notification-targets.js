// Debug Notification Targets - Console Script
// This will help us understand who should get notifications

(async function debugNotificationTargets() {
  console.log('🔍 Debug Notification Targets - Starting...');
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

    // 1. Check recent memories and their owners
    console.log('🔍 1. Recent memories and their owners...');
    const { data: memories, error: memoriesError } = await window.supabase
      .from('memories')
      .select('id, title, user_id, created_at')
      .order('created_at', { ascending: false })
      .limit(5);

    if (memoriesError) {
      console.error('❌ Error fetching memories:', memoriesError);
    } else {
      console.log(`📝 Found ${memories.length} recent memories:`);
      for (const memory of memories) {
        console.log(`\n   Memory: "${memory.title}"`);
        console.log(`   ID: ${memory.id}`);
        console.log(`   Owner: ${memory.user_id}`);
        console.log(`   Created: ${memory.created_at}`);
        
        // Check if this memory has tags
        const { data: memoryTags } = await window.supabase
          .from('memory_tags')
          .select('tagged_user_id')
          .eq('memory_id', memory.id);
        
        console.log(`   🏷️  Tagged users: ${memoryTags?.length || 0}`);
        if (memoryTags && memoryTags.length > 0) {
          memoryTags.forEach((tag, index) => {
            console.log(`      ${index + 1}. ${tag.tagged_user_id}`);
          });
        }
      }
    }

    console.log('');

    // 2. Check recent likes
    console.log('🔍 2. Recent likes...');
    const { data: likes, error: likesError } = await window.supabase
      .from('memory_likes')
      .select(`
        *,
        memory:memory_id (id, title, user_id),
        liker:user_id (id, name, username)
      `)
      .order('created_at', { ascending: false })
      .limit(5);

    if (likesError) {
      console.error('❌ Error fetching likes:', likesError);
    } else {
      console.log(`❤️  Found ${likes.length} recent likes:`);
      likes.forEach((like, index) => {
        console.log(`   ${index + 1}. ${like.liker?.name || like.liker?.username || like.user_id} liked "${like.memory?.title || 'Unknown'}"`);
        console.log(`      Memory owner: ${like.memory?.user_id}`);
        console.log(`      Liker: ${like.user_id}`);
        console.log(`      Should notify: ${like.memory?.user_id !== like.user_id ? 'YES' : 'NO'}`);
      });
    }

    console.log('');

    // 3. Check recent comments
    console.log('🔍 3. Recent comments...');
    const { data: comments, error: commentsError } = await window.supabase
      .from('memory_comments')
      .select(`
        *,
        memory:memory_id (id, title, user_id),
        commenter:user_id (id, name, username)
      `)
      .order('created_at', { ascending: false })
      .limit(5);

    if (commentsError) {
      console.error('❌ Error fetching comments:', commentsError);
    } else {
      console.log(`💬 Found ${comments.length} recent comments:`);
      comments.forEach((comment, index) => {
        console.log(`   ${index + 1}. ${comment.commenter?.name || comment.commenter?.username || comment.user_id} commented on "${comment.memory?.title || 'Unknown'}"`);
        console.log(`      Memory owner: ${comment.memory?.user_id}`);
        console.log(`      Commenter: ${comment.user_id}`);
        console.log(`      Should notify: ${comment.memory?.user_id !== comment.user_id ? 'YES' : 'NO'}`);
        console.log(`      Content: "${comment.content}"`);
      });
    }

    console.log('');

    // 4. Check recent notifications
    console.log('🔍 4. Recent notifications...');
    const { data: notifications, error: notifError } = await window.supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    if (notifError) {
      console.error('❌ Error fetching notifications:', notifError);
    } else {
      console.log(`🔔 Found ${notifications.length} recent notifications:`);
      notifications.forEach((notif, index) => {
        console.log(`   ${index + 1}. [${notif.type}] ${notif.message}`);
        console.log(`      From: ${notif.from_user_id} | To: ${notif.to_user_id}`);
        console.log(`      Memory: ${notif.memory_id}`);
        console.log(`      Created: ${notif.created_at}`);
      });
    }

    console.log('');
    console.log('='.repeat(60));
    console.log('✅ Debug complete!');
    console.log('');
    console.log('🎯 Look for:');
    console.log('- Are memory owners correct?');
    console.log('- Are notifications going to the right people?');
    console.log('- Are tagged users getting notifications they shouldn\'t?');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
