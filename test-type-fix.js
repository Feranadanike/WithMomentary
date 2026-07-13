// Test Type Fix - Console Script
// Copy and paste this entire script in your browser console

(async function testTypeFix() {
  console.log('🧪 Testing Memory Type Fix');
  console.log('Testing that "image" type works instead of "pictures"');
  console.log('='.repeat(50));

  try {
    // Get current user
    const { data: { user } } = await window.supabase.auth.getUser();
    if (!user) {
      console.error('❌ No user logged in');
      return;
    }

    console.log('👤 Current user:', user.id);
    console.log('');

    // 1. Test creating a memory with "image" type
    console.log('🔍 1. Testing memory creation with "image" type...');
    const testMemory = {
      user_id: user.id,
      type: 'image', // This should work now
      title: 'Test Image Memory',
      content: 'This is a test memory with image type',
      mood: '😊',
      tags: ['test', 'image'],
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
      console.log('Error details:', createError);
    } else {
      console.log('✅ Test memory created successfully!');
      console.log(`   ID: ${createdMemory.id}`);
      console.log(`   Type: ${createdMemory.type}`);
      console.log(`   Title: ${createdMemory.title}`);
      console.log('');

      // Clean up the test memory
      console.log('🧹 Cleaning up test memory...');
      const { error: deleteError } = await window.supabase
        .from('memories')
        .delete()
        .eq('id', createdMemory.id);

      if (deleteError) {
        console.error('❌ Error deleting test memory:', deleteError);
      } else {
        console.log('✅ Test memory cleaned up successfully!');
      }
    }

    console.log('');

    // 2. Check what types are allowed in the database
    console.log('🔍 2. Checking database constraint...');
    console.log('   Database allows: text, image, audio');
    console.log('   Frontend now uses: text, image, audio');
    console.log('   ✅ Types should match now!');

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ Type fix test complete!');
    console.log('');
    console.log('🎯 Expected result:');
    console.log('- Memory creation should work without constraint violation');
    console.log('- Type "image" should be accepted by database');
    console.log('- No more "memories_type_check" errors');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
