// Debug Memory Creation Process
// Run this in your browser console

(async function() {
  console.log('🔍 Debugging Memory Creation Process...');
  
  // Get current user
  const { data: { user } } = await window.supabase.auth.getUser();
  console.log('👤 Current user:', user?.id);
  
  // Check all memories in detail
  const { data: memories, error: memoriesError } = await window.supabase
    .from('memories')
    .select('*')
    .order('created_at', { ascending: false });
    
  if (memoriesError) {
    console.error('❌ Error fetching memories:', memoriesError);
    return;
  }
  
  console.log('\n📝 All memories in detail:');
  memories.forEach((memory, index) => {
    console.log(`Memory ${index + 1}:`, {
      id: memory.id,
      type: memory.type,
      privacy: memory.privacy,
      user_id: memory.user_id,
      content: memory.content.substring(0, 30) + '...',
      audio_url: memory.audio_url,
      image_url: memory.image_url,
      created_at: memory.created_at
    });
  });
  
  // Check if there are any memories with audio_url but wrong type
  const memoriesWithAudio = memories.filter(m => m.audio_url);
  console.log('\n🎵 Memories with audio_url:', memoriesWithAudio.length);
  memoriesWithAudio.forEach(memory => {
    console.log(`  - ID: ${memory.id}, Type: ${memory.type}, Audio URL: ${memory.audio_url}`);
  });
  
  // Check localStorage for any pending memories
  const localMemories = localStorage.getItem('momentary_memories');
  if (localMemories) {
    try {
      const parsed = JSON.parse(localMemories);
      console.log('\n💾 Local storage memories:', parsed.length);
      parsed.forEach((memory, index) => {
        console.log(`Local Memory ${index + 1}:`, {
          id: memory.id,
          type: memory.type,
          privacy: memory.privacy,
          userId: memory.userId,
          content: memory.content?.substring(0, 30) + '...',
          audioUrl: memory.audioUrl
        });
      });
    } catch (e) {
      console.log('❌ Error parsing local storage memories:', e);
    }
  } else {
    console.log('\n💾 No local storage memories found');
  }
  
  // Check if there are any recent memory creation attempts in console
  console.log('\n🔍 Check the console above for any "Memory created" or "AddMemoryModal" logs');
  console.log('Look for any error messages during memory creation');
  
  console.log('\n✅ Debug complete!');
})();
