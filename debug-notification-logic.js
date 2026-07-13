// Debug Notification Logic - Console Script
// This will check the notification logic and see what's happening

(async function debugNotificationLogic() {
  console.log('🔍 Debugging Notification Logic...');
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
      memories.forEach((memory, index) => {
        console.log(`   ${index + 1}. "${memory.title}"`);
        console.log(`      ID: ${memory.id}`);
        console.log(`      Owner: ${memory.user_id}`);
        console.log(`      Is current user's memory: ${memory.user_id === user.id ? 'YES' : 'NO'}`);
        console.log('');
      });
    }

    // 2. Check recent comments and who made them
    console.log('🔍 2. Recent comments and who made them...');
    
    const { data: comments, error: commentsError } = await window.supabase
      .from('memory_comments')
      .select(`
        id,
        memory_id,
        user_id,
        content,
        created_at,
        memory:memory_id (id, title, user_id)
      `)
      .order('created_at', { ascending: false })
      .limit(5);

    if (commentsError) {
      console.error('❌ Error fetching comments:', commentsError);
    } else {
      console.log(`💬 Found ${comments.length} recent comments:`);
      comments.forEach((comment, index) => {
        console.log(`   ${index + 1}. Comment: "${comment.content}"`);
        console.log(`      Commenter: ${comment.user_id}`);
        console.log(`      Memory: "${comment.memory?.title || 'Unknown'}"`);
        console.log(`      Memory Owner: ${comment.memory?.user_id}`);
        console.log(`      Should notify: ${comment.memory?.user_id !== comment.user_id ? 'YES (memory owner)' : 'NO (own memory)'}`);
        console.log('');
      });
    }

    // 3. Check recent likes and who made them
    console.log('🔍 3. Recent likes and who made them...');
    
    const { data: likes, error: likesError } = await window.supabase
      .from('memory_likes')
      .select(`
        id,
        memory_id,
        user_id,
        created_at,
        memory:memory_id (id, title, user_id)
      `)
      .order('created_at', { ascending: false })
      .limit(5);

    if (likesError) {
      console.error('❌ Error fetching likes:', likesError);
    } else {
      console.log(`❤️  Found ${likes.length} recent likes:`);
      likes.forEach((like, index) => {
        console.log(`   ${index + 1}. Like by: ${like.user_id}`);
        console.log(`      Memory: "${like.memory?.title || 'Unknown'}"`);
        console.log(`      Memory Owner: ${like.memory?.user_id}`);
        console.log(`      Should notify: ${like.memory?.user_id !== like.user_id ? 'YES (memory owner)' : 'NO (own memory)'}`);
        console.log('');
      });
    }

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
        console.log(`      From: ${notif.from_user_id}`);
        console.log(`      To: ${notif.to_user_id}`);
        console.log(`      Memory: ${notif.memory_id}`);
        console.log(`      Created: ${notif.created_at}`);
        console.log('');
      });
    }

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ Notification logic debug complete!');
    console.log('');
    console.log('🎯 Look for:');
    console.log('- Are memory owners correct?');
    console.log('- Are notifications going to the right people?');
    console.log('- Is the logic working as expected?');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
