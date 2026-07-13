// Force Feed Refresh
// Run this in your browser console

(async function() {
  console.log('🔄 Forcing Feed Refresh...');
  
  // Get current user
  const { data: { user } } = await window.supabase.auth.getUser();
  console.log('👤 Current user:', user?.id);
  
  // Check current memories in localStorage
  const localMemories = localStorage.getItem('momentary_memories');
  if (localMemories) {
    const parsed = JSON.parse(localMemories);
    console.log('💾 Current local storage memories:', parsed.length);
    
    const audioMemories = parsed.filter(m => m.type === 'audio');
    console.log('🎵 Audio memories in local storage:', audioMemories.length);
  }
  
  // Trigger the memoriesUpdated event to force refresh
  console.log('\n🔄 Dispatching memoriesUpdated event...');
  window.dispatchEvent(new CustomEvent('memoriesUpdated'));
  
  // Wait a moment for the refresh to happen
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Check if memories were refreshed
  const updatedMemories = localStorage.getItem('momentary_memories');
  if (updatedMemories) {
    const parsed = JSON.parse(updatedMemories);
    console.log('💾 Updated local storage memories:', parsed.length);
    
    const audioMemories = parsed.filter(m => m.type === 'audio');
    console.log('🎵 Audio memories after refresh:', audioMemories.length);
  }
  
  console.log('\n✅ Refresh complete! Check if the audio memory now appears in the feed.');
})();
