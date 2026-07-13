// Manual 48-Hour Cleanup Test
// Copy and paste this entire script in your browser console
// WARNING: This will actually delete memories older than 48 hours!

(async function manualCleanupTest() {
  console.log('⚠️ MANUAL 48-HOUR CLEANUP TEST');
  console.log('⚠️ WARNING: This will actually delete memories older than 48 hours!');
  console.log('='.repeat(60));

  // Ask for confirmation
  const confirmed = confirm(
    'This will delete ALL memories older than 48 hours from the database.\n\n' +
    'Are you sure you want to continue?\n\n' +
    'Click OK to proceed or Cancel to abort.'
  );

  if (!confirmed) {
    console.log('❌ Cleanup cancelled by user');
    return;
  }

  try {
    // Get current user
    const { data: { user } } = await window.supabase.auth.getUser();
    if (!user) {
      console.error('❌ No user logged in');
      return;
    }

    console.log('👤 Current user:', user.id);
    console.log('');

    // Calculate 48 hours ago
    const fortyEightHoursAgo = new Date();
    fortyEightHoursAgo.setHours(fortyEightHoursAgo.getHours() - 48);

    console.log('⏰ Deleting memories older than:', fortyEightHoursAgo.toISOString());
    console.log('');

    // First, show what will be deleted
    console.log('🔍 Checking memories to delete...');
    const { data: memoriesToDelete, error: checkError } = await window.supabase
      .from('memories')
      .select('id, title, created_at')
      .lt('created_at', fortyEightHoursAgo.toISOString());

    if (checkError) {
      console.error('❌ Error checking memories:', checkError);
      return;
    }

    console.log(`📚 Found ${memoriesToDelete.length} memories to delete:`);
    if (memoriesToDelete.length > 0) {
      memoriesToDelete.forEach((memory, index) => {
        const createdDate = new Date(memory.created_at);
        const hoursAgo = (Date.now() - createdDate.getTime()) / (1000 * 60 * 60);
        console.log(`   ${index + 1}. "${memory.title || 'Untitled'}" - ${hoursAgo.toFixed(1)} hours ago`);
      });
    } else {
      console.log('   (No memories to delete)');
      console.log('✅ Cleanup complete - no old memories found');
      return;
    }

    console.log('');

    // Perform the deletion
    console.log('🗑️ Deleting old memories...');
    const { error: deleteError } = await window.supabase
      .from('memories')
      .delete()
      .lt('created_at', fortyEightHoursAgo.toISOString());

    if (deleteError) {
      console.error('❌ Error deleting memories:', deleteError);
      return;
    }

    console.log('✅ Successfully deleted old memories!');
    console.log('');

    // Verify deletion
    console.log('🔍 Verifying deletion...');
    const { data: remainingMemories, error: verifyError } = await window.supabase
      .from('memories')
      .select('id, title, created_at')
      .order('created_at', { ascending: false });

    if (verifyError) {
      console.error('❌ Error verifying deletion:', verifyError);
    } else {
      console.log(`📚 Remaining memories: ${remainingMemories.length}`);
      remainingMemories.forEach((memory, index) => {
        const createdDate = new Date(memory.created_at);
        const hoursAgo = (Date.now() - createdDate.getTime()) / (1000 * 60 * 60);
        console.log(`   ${index + 1}. "${memory.title || 'Untitled'}" - ${hoursAgo.toFixed(1)} hours ago`);
      });
    }

    console.log('');
    console.log('='.repeat(60));
    console.log('✅ Manual cleanup test complete!');
    console.log(`🗑️ Deleted: ${memoriesToDelete.length} memories`);
    console.log(`📚 Remaining: ${remainingMemories?.length || 0} memories`);

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
