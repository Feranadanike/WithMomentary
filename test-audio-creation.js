// Test Audio Memory Creation
// Run this in your browser console

(async function() {
  console.log('🧪 Testing Audio Memory Creation...');
  
  // Get current user
  const { data: { user } } = await window.supabase.auth.getUser();
  console.log('👤 Current user:', user?.id);
  
  // Test 1: Check if StorageService.uploadAudio works
  console.log('\n📤 Test 1: Testing StorageService.uploadAudio...');
  try {
    // Create a dummy audio blob for testing
    const dummyAudioBlob = new Blob(['dummy audio data'], { type: 'audio/m4a' });
    const dummyFile = new File([dummyAudioBlob], 'test-audio.m4a', { type: 'audio/m4a' });
    
    console.log('Created dummy audio file:', dummyFile.name, dummyFile.size, 'bytes');
    
    // Try to upload it
    const audioUrl = await window.StorageService.uploadAudio(dummyFile, user.id);
    console.log('✅ StorageService.uploadAudio succeeded:', audioUrl);
    
    // Clean up - delete the test file
    await window.StorageService.deleteAudio(audioUrl);
    console.log('✅ Test audio file deleted');
    
  } catch (error) {
    console.error('❌ StorageService.uploadAudio failed:', error);
  }
  
  // Test 2: Check if MemoryService.createMemory works with audio
  console.log('\n💾 Test 2: Testing MemoryService.createMemory with audio...');
  try {
    const testMemory = {
      type: 'audio',
      title: 'Test Audio Memory',
      content: 'This is a test audio memory',
      mood: '😊',
      tags: ['test'],
      friends: [],
      taggedUsers: [],
      location: 'Test Location',
      privacy: 'friends',
      audioUrl: 'https://example.com/test-audio.m4a', // Dummy URL
      userId: user.id
    };
    
    console.log('Creating test memory with data:', testMemory);
    const createdMemory = await window.MemoryService.createMemory(testMemory);
    console.log('✅ MemoryService.createMemory succeeded:', createdMemory);
    
    // Clean up - delete the test memory
    await window.MemoryService.deleteMemory(createdMemory.id);
    console.log('✅ Test memory deleted');
    
  } catch (error) {
    console.error('❌ MemoryService.createMemory failed:', error);
  }
  
  // Test 3: Check database connection
  console.log('\n🔗 Test 3: Testing database connection...');
  try {
    const { data, error } = await window.supabase
      .from('memories')
      .select('count')
      .limit(1);
      
    if (error) {
      console.error('❌ Database connection failed:', error);
    } else {
      console.log('✅ Database connection successful');
    }
  } catch (error) {
    console.error('❌ Database connection error:', error);
  }
  
  console.log('\n✅ All tests complete!');
})();
