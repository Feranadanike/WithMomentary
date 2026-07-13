// Debug MemoryService.getMemories()
// Run this in your browser console

(async function() {
  console.log('🔍 Debugging MemoryService.getMemories()...');
  
  // Get current user
  const { data: { user } } = await window.supabase.auth.getUser();
  console.log('👤 Current user:', user?.id);
  
  // Test 1: Direct database query
  console.log('\n📝 Test 1: Direct database query...');
  const { data: directMemories, error: directError } = await window.supabase
    .from('memories')
    .select('*')
    .order('created_at', { ascending: false });
    
  if (directError) {
    console.error('❌ Direct database query failed:', directError);
  } else {
    console.log('✅ Direct database query succeeded:', directMemories.length, 'memories');
    directMemories.forEach((memory, index) => {
      console.log(`  ${index + 1}. ${memory.type} - ${memory.content.substring(0, 30)}...`);
    });
  }
  
  // Test 2: MemoryService.getMemories()
  console.log('\n💾 Test 2: MemoryService.getMemories()...');
  try {
    // Import MemoryService
    const { MemoryService } = await import('/src/services/memoryService.ts');
    console.log('✅ MemoryService imported successfully');
    
    const serviceMemories = await MemoryService.getMemories();
    console.log('✅ MemoryService.getMemories() succeeded:', serviceMemories.length, 'memories');
    serviceMemories.forEach((memory, index) => {
      console.log(`  ${index + 1}. ${memory.type} - ${memory.content.substring(0, 30)}...`);
    });
    
    // Compare with direct query
    console.log('\n🔍 Comparison:');
    console.log(`  - Direct query: ${directMemories.length} memories`);
    console.log(`  - MemoryService: ${serviceMemories.length} memories`);
    console.log(`  - Match: ${directMemories.length === serviceMemories.length}`);
    
    // Check if audio memory is in both
    const directAudio = directMemories.filter(m => m.type === 'audio');
    const serviceAudio = serviceMemories.filter(m => m.type === 'audio');
    console.log(`  - Direct audio: ${directAudio.length}`);
    console.log(`  - Service audio: ${serviceAudio.length}`);
    
  } catch (error) {
    console.error('❌ MemoryService.getMemories() failed:', error);
  }
  
  // Test 3: Check if there are any RLS issues
  console.log('\n🔒 Test 3: Checking RLS policies...');
  try {
    const { data: rlsTest, error: rlsError } = await window.supabase
      .from('memories')
      .select('id, type, privacy, user_id')
      .eq('type', 'audio');
      
    if (rlsError) {
      console.error('❌ RLS test failed:', rlsError);
    } else {
      console.log('✅ RLS test succeeded:', rlsTest.length, 'audio memories');
      rlsTest.forEach(memory => {
        console.log(`  - ${memory.id}: ${memory.privacy} (user: ${memory.user_id})`);
      });
    }
  } catch (error) {
    console.error('❌ RLS test error:', error);
  }
  
  console.log('\n✅ Debug complete!');
})();
