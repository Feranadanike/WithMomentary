// Debug Audio Memory Feed Filtering
// Run this in your browser console

(async function() {
  console.log('🔍 Debugging Audio Memory Feed Filtering...');
  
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
  
  console.log('\n📝 Database memories:', dbMemories.length);
  dbMemories.forEach((memory, index) => {
    console.log(`DB Memory ${index + 1}:`, {
      id: memory.id,
      type: memory.type,
      privacy: memory.privacy,
      user_id: memory.user_id,
      content: memory.content.substring(0, 30) + '...',
      audio_url: memory.audio_url,
      created_at: memory.created_at
    });
  });
  
  // Find audio memories
  const audioMemories = dbMemories.filter(m => m.type === 'audio');
  console.log('\n🎵 Audio memories in database:', audioMemories.length);
  
  if (audioMemories.length > 0) {
    const latestAudio = audioMemories[0];
    console.log('\n🔍 Latest Audio Memory Analysis:');
    console.log(`  - ID: ${latestAudio.id}`);
    console.log(`  - Type: ${latestAudio.type}`);
    console.log(`  - Privacy: ${latestAudio.privacy}`);
    console.log(`  - User ID: ${latestAudio.user_id}`);
    console.log(`  - Current User ID: ${user.id}`);
    console.log(`  - Is Owner: ${latestAudio.user_id === user.id}`);
    
    // Check 48-hour rule
    const createdAt = new Date(latestAudio.created_at);
    const now = new Date();
    const hoursDiff = (now - createdAt) / (1000 * 60 * 60);
    console.log(`  - Created: ${createdAt.toLocaleString()}`);
    console.log(`  - Hours ago: ${hoursDiff.toFixed(2)}`);
    console.log(`  - Within 48 hours: ${hoursDiff < 48}`);
    
    // Check if it should show in feed
    const shouldShow = latestAudio.user_id === user.id && latestAudio.privacy !== 'private' && hoursDiff < 48;
    console.log(`  - Should show in feed: ${shouldShow}`);
  }
  
  // Check local storage memories
  const localMemories = localStorage.getItem('momentary_memories');
  if (localMemories) {
    try {
      const parsed = JSON.parse(localMemories);
      console.log('\n💾 Local storage memories:', parsed.length);
      
      const localAudioMemories = parsed.filter(m => m.type === 'audio');
      console.log('🎵 Audio memories in local storage:', localAudioMemories.length);
      
      if (localAudioMemories.length > 0) {
        localAudioMemories.forEach((memory, index) => {
          console.log(`Local Audio ${index + 1}:`, {
            id: memory.id,
            type: memory.type,
            privacy: memory.privacy,
            userId: memory.userId,
            content: memory.content?.substring(0, 30) + '...',
            audioUrl: memory.audioUrl
          });
        });
      }
    } catch (e) {
      console.log('❌ Error parsing local storage memories:', e);
    }
  }
  
  // Check if there's a mismatch between database and local storage
  console.log('\n🔍 Database vs Local Storage Comparison:');
  console.log(`  - Database memories: ${dbMemories.length}`);
  console.log(`  - Local storage memories: ${localMemories ? JSON.parse(localMemories).length : 0}`);
  console.log(`  - Database audio memories: ${audioMemories.length}`);
  
  console.log('\n✅ Debug complete!');
})();
