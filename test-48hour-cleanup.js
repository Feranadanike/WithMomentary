// Test 48-Hour Feed Cleanup Feature
// Copy and paste this entire script in your browser console

(async function test48HourCleanup() {
  console.log('🧹 Testing 48-Hour Feed Cleanup Feature');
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

    // 1. Check current memories
    console.log('🔍 1. Current memories in database...');
    const { data: allMemories, error: allError } = await window.supabase
      .from('memories')
      .select('id, title, created_at')
      .order('created_at', { ascending: false });

    if (allError) {
      console.error('❌ Error fetching memories:', allError);
      return;
    }

    console.log(`📚 Found ${allMemories.length} total memories:`);
    allMemories.forEach((memory, index) => {
      const createdDate = new Date(memory.created_at);
      const hoursAgo = (Date.now() - createdDate.getTime()) / (1000 * 60 * 60);
      console.log(`   ${index + 1}. "${memory.title || 'Untitled'}" - ${hoursAgo.toFixed(1)} hours ago`);
    });

    console.log('');

    // 2. Check which memories would be deleted (older than 48 hours)
    console.log('🔍 2. Memories older than 48 hours...');
    const fortyEightHoursAgo = new Date();
    fortyEightHoursAgo.setHours(fortyEightHoursAgo.getHours() - 48);

    const oldMemories = allMemories.filter(memory => 
      new Date(memory.created_at) < fortyEightHoursAgo
    );

    console.log(`⏰ Found ${oldMemories.length} memories older than 48 hours:`);
    if (oldMemories.length > 0) {
      oldMemories.forEach((memory, index) => {
        const createdDate = new Date(memory.created_at);
        const hoursAgo = (Date.now() - createdDate.getTime()) / (1000 * 60 * 60);
        console.log(`   ${index + 1}. "${memory.title || 'Untitled'}" - ${hoursAgo.toFixed(1)} hours ago`);
      });
    } else {
      console.log('   (No memories older than 48 hours)');
    }

    console.log('');

    // 3. Test the cleanup function (DRY RUN - don't actually delete)
    console.log('🔍 3. Testing cleanup function (DRY RUN)...');
    
    // Simulate what the cleanup function would do
    const { data: memoriesToDelete, error: deleteError } = await window.supabase
      .from('memories')
      .select('id, title, created_at')
      .lt('created_at', fortyEightHoursAgo.toISOString());

    if (deleteError) {
      console.error('❌ Error checking memories to delete:', deleteError);
    } else {
      console.log(`🗑️ Would delete ${memoriesToDelete.length} memories:`);
      if (memoriesToDelete.length > 0) {
        memoriesToDelete.forEach((memory, index) => {
          const createdDate = new Date(memory.created_at);
          const hoursAgo = (Date.now() - createdDate.getTime()) / (1000 * 60 * 60);
          console.log(`   ${index + 1}. "${memory.title || 'Untitled'}" - ${hoursAgo.toFixed(1)} hours ago`);
        });
      } else {
        console.log('   (No memories to delete)');
      }
    }

    console.log('');

    // 4. Show current time and 48-hour cutoff
    console.log('🔍 4. Time information...');
    console.log('   Current time:', new Date().toISOString());
    console.log('   48 hours ago:', fortyEightHoursAgo.toISOString());
    console.log('   Cutoff time (local):', fortyEightHoursAgo.toLocaleString());

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ 48-hour cleanup test complete!');
    console.log('');
    console.log('📋 Summary:');
    console.log(`- Total memories: ${allMemories.length}`);
    console.log(`- Memories older than 48h: ${oldMemories.length}`);
    console.log(`- Would be deleted: ${memoriesToDelete?.length || 0}`);
    console.log('');
    console.log('🎯 Next steps:');
    console.log('- The cleanup runs automatically every hour');
    console.log('- Only memories older than 48 hours are deleted');
    console.log('- Timeline is not affected, only the feed');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
