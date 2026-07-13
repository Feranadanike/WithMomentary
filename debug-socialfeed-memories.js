// Debug SocialFeed Memories
// Run this in your browser console

(async function() {
  console.log('🔍 Debugging SocialFeed Memories...');
  
  // Get current user
  const { data: { user } } = await window.supabase.auth.getUser();
  console.log('👤 Current user:', user?.id);
  
  // Check what memories are in localStorage (what useMemories uses)
  const localMemories = localStorage.getItem('momentary_memories');
  if (localMemories) {
    try {
      const parsed = JSON.parse(localMemories);
      console.log('\n💾 Local storage memories (useMemories source):', parsed.length);
      
      parsed.forEach((memory, index) => {
        console.log(`Local Memory ${index + 1}:`, {
          id: memory.id,
          type: memory.type,
          privacy: memory.privacy,
          userId: memory.userId,
          content: memory.content?.substring(0, 30) + '...',
          audioUrl: memory.audioUrl,
          imageUrl: memory.imageUrl,
          date: memory.date
        });
      });
      
      // Check audio memories in local storage
      const localAudioMemories = parsed.filter(m => m.type === 'audio');
      console.log('\n🎵 Audio memories in local storage:', localAudioMemories.length);
      
      if (localAudioMemories.length > 0) {
        localAudioMemories.forEach((memory, index) => {
          console.log(`Local Audio ${index + 1}:`, {
            id: memory.id,
            type: memory.type,
            privacy: memory.privacy,
            userId: memory.userId,
            content: memory.content?.substring(0, 30) + '...',
            audioUrl: memory.audioUrl,
            date: memory.date
          });
        });
      }
      
    } catch (e) {
      console.log('❌ Error parsing local storage memories:', e);
    }
  } else {
    console.log('\n💾 No local storage memories found');
  }
  
  // Check database memories
  const { data: dbMemories, error: dbError } = await window.supabase
    .from('memories')
    .select('*')
    .order('created_at', { ascending: false });
    
  if (dbError) {
    console.error('❌ Error fetching database memories:', dbError);
    return;
  }
  
  console.log('\n📝 Database memories:', dbMemories.length);
  const dbAudioMemories = dbMemories.filter(m => m.type === 'audio');
  console.log('🎵 Audio memories in database:', dbAudioMemories.length);
  
  // Check if there's a mismatch
  console.log('\n🔍 Comparison:');
  console.log(`  - Local storage total: ${localMemories ? JSON.parse(localMemories).length : 0}`);
  console.log(`  - Database total: ${dbMemories.length}`);
  console.log(`  - Local storage audio: ${localMemories ? JSON.parse(localMemories).filter(m => m.type === 'audio').length : 0}`);
  console.log(`  - Database audio: ${dbAudioMemories.length}`);
  
  // Check if the audio memory IDs match
  if (localMemories && dbAudioMemories.length > 0) {
    const parsed = JSON.parse(localMemories);
    const localAudioMemories = parsed.filter(m => m.type === 'audio');
    
    if (localAudioMemories.length > 0 && dbAudioMemories.length > 0) {
      const localAudioId = localAudioMemories[0].id;
      const dbAudioId = dbAudioMemories[0].id;
      
      console.log(`  - Local audio ID: ${localAudioId}`);
      console.log(`  - Database audio ID: ${dbAudioId}`);
      console.log(`  - IDs match: ${localAudioId === dbAudioId}`);
    }
  }
  
  console.log('\n✅ Debug complete!');
})();
