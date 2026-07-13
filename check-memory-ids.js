// Check Memory IDs - Console Script
// This will show us the actual memory IDs in the database

(async function checkMemoryIds() {
  console.log('🔍 Checking Memory IDs in Database...');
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

    // 1. Check all memories in database
    console.log('🔍 1. All memories in database...');
    const { data: memories, error: memoriesError } = await window.supabase
      .from('memories')
      .select('id, title, user_id, created_at')
      .order('created_at', { ascending: false });

    if (memoriesError) {
      console.error('❌ Error fetching memories:', memoriesError);
    } else {
      console.log(`📝 Found ${memories.length} memories in database:`);
      memories.forEach((memory, index) => {
        console.log(`   ${index + 1}. ID: ${memory.id}`);
        console.log(`      Title: "${memory.title}"`);
        console.log(`      Owner: ${memory.user_id}`);
        console.log(`      Created: ${memory.created_at}`);
        console.log('');
      });
    }

    // 2. Check recent comments and their memory IDs
    console.log('🔍 2. Recent comments and their memory IDs...');
    const { data: comments, error: commentsError } = await window.supabase
      .from('memory_comments')
      .select('memory_id, content, created_at')
      .order('created_at', { ascending: false })
      .limit(5);

    if (commentsError) {
      console.error('❌ Error fetching comments:', commentsError);
    } else {
      console.log(`💬 Found ${comments.length} recent comments:`);
      comments.forEach((comment, index) => {
        console.log(`   ${index + 1}. Memory ID: ${comment.memory_id}`);
        console.log(`      Content: "${comment.content}"`);
        console.log(`      Created: ${comment.created_at}`);
        
        // Check if this memory ID exists in memories table
        const memoryExists = memories?.some(m => m.id === comment.memory_id);
        console.log(`      Memory exists in DB: ${memoryExists ? '✅ YES' : '❌ NO'}`);
        console.log('');
      });
    }

    // 3. Check if there are any local memory IDs being used
    console.log('🔍 3. Checking for local memory IDs...');
    const localMemoryIds = comments?.filter(c => c.memory_id.startsWith('local_'));
    if (localMemoryIds && localMemoryIds.length > 0) {
      console.log(`⚠️  Found ${localMemoryIds.length} comments with local memory IDs:`);
      localMemoryIds.forEach((comment, index) => {
        console.log(`   ${index + 1}. ${comment.memory_id}`);
      });
    } else {
      console.log('✅ No local memory IDs found in comments');
    }

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ Memory ID check complete!');
    console.log('');
    console.log('🎯 Key findings:');
    console.log('- Comments are using memory IDs that exist in DB:', comments?.every(c => memories?.some(m => m.id === c.memory_id)) ? '✅' : '❌');
    console.log('- Any local memory IDs in comments:', localMemoryIds?.length > 0 ? '⚠️  YES' : '✅ NO');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
