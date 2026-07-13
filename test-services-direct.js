// Test Services Direct Import
// Run this in your browser console

(async function() {
  console.log('🧪 Testing Services Direct Import...');
  
  // Get current user
  const { data: { user } } = await window.supabase.auth.getUser();
  console.log('👤 Current user:', user?.id);
  
  // Test 1: Check if we can access the services through the app
  console.log('\n📦 Test 1: Checking service availability...');
  
  // Check if services are available in the global scope
  console.log('window.StorageService:', typeof window.StorageService);
  console.log('window.MemoryService:', typeof window.MemoryService);
  
  // Try to access services through the app's modules
  try {
    // This should work if the services are properly imported
    const { StorageService } = await import('/src/services/storageService.ts');
    console.log('✅ StorageService imported successfully');
    
    // Test upload
    const dummyAudioBlob = new Blob(['dummy audio data'], { type: 'audio/m4a' });
    const dummyFile = new File([dummyAudioBlob], 'test-audio.m4a', { type: 'audio/m4a' });
    
    const audioUrl = await StorageService.uploadAudio(dummyFile, user.id);
    console.log('✅ StorageService.uploadAudio succeeded:', audioUrl);
    
    // Clean up
    await StorageService.deleteAudio(audioUrl);
    console.log('✅ Test audio file deleted');
    
  } catch (error) {
    console.error('❌ StorageService test failed:', error);
  }
  
  // Test 2: Check MemoryService
  try {
    const { MemoryService } = await import('/src/services/memoryService.ts');
    console.log('✅ MemoryService imported successfully');
    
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
      audioUrl: 'https://example.com/test-audio.m4a',
      userId: user.id
    };
    
    const createdMemory = await MemoryService.createMemory(testMemory);
    console.log('✅ MemoryService.createMemory succeeded:', createdMemory);
    
    // Clean up
    await MemoryService.deleteMemory(createdMemory.id);
    console.log('✅ Test memory deleted');
    
  } catch (error) {
    console.error('❌ MemoryService test failed:', error);
  }
  
  console.log('\n✅ All tests complete!');
})();
