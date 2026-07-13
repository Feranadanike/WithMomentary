// Debug Audio Memory in Feed
// Run this in your browser console

(async function() {
  console.log('🔍 Debugging Audio Memory in Feed...');
  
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
  
  // Find audio memories
  const audioMemories = memories.filter(m => m.type === 'audio');
  console.log('🎵 Audio memories found:', audioMemories.length);
  
  audioMemories.forEach((memory, index) => {
    console.log(`Audio Memory ${index + 1}:`, {
      id: memory.id,
      type: memory.type,
      privacy: memory.privacy,
      user_id: memory.user_id,
      content: memory.content.substring(0, 50) + '...',
      audio_url: memory.audio_url,
      created_at: memory.created_at
    });
  });
  
  // Check if the latest audio memory should appear in feed
  if (audioMemories.length > 0) {
    const latestAudio = audioMemories[0];
    console.log('\n🔍 Latest Audio Memory Analysis:');
    console.log(`  - ID: ${latestAudio.id}`);
    console.log(`  - Type: ${latestAudio.type}`);
    console.log(`  - Privacy: ${latestAudio.privacy}`);
    console.log(`  - User ID: ${latestAudio.user_id}`);
    console.log(`  - Current User ID: ${user.id}`);
    console.log(`  - Is Owner: ${latestAudio.user_id === user.id}`);
    console.log(`  - Should show in feed: ${latestAudio.privacy !== 'private' || latestAudio.user_id === user.id}`);
    
    // Check 48-hour rule
    const createdAt = new Date(latestAudio.created_at);
    const now = new Date();
    const hoursDiff = (now - createdAt) / (1000 * 60 * 60);
    console.log(`  - Created: ${createdAt.toLocaleString()}`);
    console.log(`  - Hours ago: ${hoursDiff.toFixed(2)}`);
    console.log(`  - Within 48 hours: ${hoursDiff < 48}`);
  }
  
  // Check friends
  const { data: friends, error: friendsError } = await window.supabase
    .from('friends')
    .select('*')
    .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`)
    .eq('status', 'accepted');
    
  if (friendsError) {
    console.error('❌ Error fetching friends:', friendsError);
    return;
  }
  
  console.log('\n👥 Friends count:', friends.length);
  
  // Check memory tags for tagged memories
  const { data: memoryTags, error: tagsError } = await window.supabase
    .from('memory_tags')
    .select('*');
    
  if (tagsError) {
    console.error('❌ Error fetching memory tags:', tagsError);
  } else {
    console.log('🏷️ Memory tags:', memoryTags.length);
  }
  
  console.log('\n✅ Debug complete!');
})();
