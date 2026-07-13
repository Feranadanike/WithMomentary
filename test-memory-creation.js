// Test Memory Creation with Accurate Timestamps
// Copy and paste this entire script in your browser console

(async function testMemoryCreation() {
  console.log('🧪 Testing Memory Creation with Accurate Timestamps');
  console.log('='.repeat(60));

  try {
    // Get current user
    const { data: { user } } = await window.supabase.auth.getUser();
    if (!user) {
      console.error('❌ No user logged in');
      return;
    }

    console.log('👤 Current user:', user.id);
    console.log('');

    // 1. Create a test memory
    console.log('🔍 1. Creating a test memory...');
    const testMemory = {
      user_id: user.id,
      type: 'text',
      title: 'Test Memory for Timestamp',
      content: 'This is a test memory to check timestamp accuracy',
      mood: '😊',
      tags: ['test', 'timestamp'],
      friends: [],
      location: 'Test Location',
      privacy: 'friends'
    };

    const { data: createdMemory, error: createError } = await window.supabase
      .from('memories')
      .insert(testMemory)
      .select()
      .single();

    if (createError) {
      console.error('❌ Error creating test memory:', createError);
      return;
    }

    console.log('✅ Test memory created successfully!');
    console.log(`   ID: ${createdMemory.id}`);
    console.log(`   Title: ${createdMemory.title}`);
    console.log(`   Created at: ${createdMemory.created_at}`);
    console.log('');

    // 2. Check the timestamp accuracy
    console.log('🔍 2. Checking timestamp accuracy...');
    const dbTimestamp = new Date(createdMemory.created_at);
    const now = new Date();
    const diffMs = now.getTime() - dbTimestamp.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    console.log(`   Database timestamp: ${createdMemory.created_at}`);
    console.log(`   Parsed date: ${dbTimestamp.toISOString()}`);
    console.log(`   Current time: ${now.toISOString()}`);
    console.log(`   Difference: ${diffSeconds} seconds (${diffMinutes} minutes)`);
    console.log('');

    // 3. Test the formatDate function on this memory
    console.log('🔍 3. Testing formatDate function...');
    const formattedTime = formatDate(dbTimestamp);
    console.log(`   formatDate result: "${formattedTime}"`);
    
    if (diffSeconds < 60) {
      console.log('   Expected: "Just now" (if < 1 minute)');
    } else if (diffMinutes < 60) {
      console.log(`   Expected: "${diffMinutes} minutes ago" (if < 1 hour)`);
    } else {
      const hours = Math.floor(diffMinutes / 60);
      console.log(`   Expected: "${hours} hours ago" (if < 24 hours)`);
    }
    console.log('');

    // 4. Clean up the test memory
    console.log('🔍 4. Cleaning up test memory...');
    const { error: deleteError } = await window.supabase
      .from('memories')
      .delete()
      .eq('id', createdMemory.id);

    if (deleteError) {
      console.error('❌ Error deleting test memory:', deleteError);
    } else {
      console.log('✅ Test memory cleaned up successfully!');
    }

    console.log('');
    console.log('='.repeat(60));
    console.log('✅ Memory creation test complete!');
    console.log('');
    console.log('🎯 Results:');
    console.log(`- Memory created: ${createdMemory.id}`);
    console.log(`- Timestamp accuracy: ${diffSeconds} seconds difference`);
    console.log(`- formatDate result: "${formattedTime}"`);
    console.log('');
    console.log('💡 If the timestamp shows "Just now" for old memories:');
    console.log('   - Check if the MemoryService is using created_at from database');
    console.log('   - Verify the date field is being set correctly in useMemories');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();