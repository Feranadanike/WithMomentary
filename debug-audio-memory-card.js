// Debug Audio Memory Card
// Run this in your browser console

(async function() {
  console.log('🔍 Debugging Audio Memory Card...');
  
  // Get current user
  const { data: { user } } = await window.supabase.auth.getUser();
  console.log('👤 Current user:', user?.id);
  
  // Get memories from local storage (what the feed uses)
  const localMemories = localStorage.getItem('momentary_memories');
  if (!localMemories) {
    console.log('❌ No local storage memories found');
    return;
  }
  
  const parsed = JSON.parse(localMemories);
  console.log('💾 Total local storage memories:', parsed.length);
  
  // Find audio memories
  const audioMemories = parsed.filter(m => m.type === 'audio');
  console.log('🎵 Audio memories found:', audioMemories.length);
  
  if (audioMemories.length > 0) {
    const audioMemory = audioMemories[0];
    console.log('\n🔍 Audio Memory Details:');
    console.log('  - ID:', audioMemory.id);
    console.log('  - Type:', audioMemory.type);
    console.log('  - Privacy:', audioMemory.privacy);
    console.log('  - User ID:', audioMemory.userId);
    console.log('  - Content:', audioMemory.content);
    console.log('  - Audio URL:', audioMemory.audioUrl);
    console.log('  - Date:', audioMemory.date);
    console.log('  - Has Audio URL:', !!audioMemory.audioUrl);
    console.log('  - Audio URL Type:', typeof audioMemory.audioUrl);
    console.log('  - Audio URL Length:', audioMemory.audioUrl?.length || 0);
    
    // Test if audio URL is accessible
    if (audioMemory.audioUrl) {
      console.log('\n🔗 Testing Audio URL:');
      try {
        const response = await fetch(audioMemory.audioUrl, { method: 'HEAD' });
        console.log('  - URL accessible:', response.ok);
        console.log('  - Status:', response.status);
        console.log('  - Content-Type:', response.headers.get('content-type'));
      } catch (error) {
        console.log('  - URL error:', error.message);
      }
    }
  }
  
  // Check all memories to see which ones should appear in feed
  console.log('\n📝 All Memories Analysis:');
  parsed.forEach((memory, index) => {
    const isOwner = memory.userId === user.id;
    const shouldShow = isOwner && memory.privacy !== 'private';
    
    console.log(`Memory ${index + 1}:`, {
      type: memory.type,
      privacy: memory.privacy,
      userId: memory.userId,
      isOwner: isOwner,
      shouldShow: shouldShow,
      hasAudioUrl: !!memory.audioUrl,
      hasImageUrl: !!memory.imageUrl
    });
  });
  
  // Check if there are any console errors related to audio
  console.log('\n🔍 Check the console above for any audio-related errors');
  console.log('Look for errors like:');
  console.log('  - "Error playing audio"');
  console.log('  - "Not allowed to load local resource"');
  console.log('  - "net::ERR_FILE_NOT_FOUND"');
  
  console.log('\n✅ Debug complete!');
})();
