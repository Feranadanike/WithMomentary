// Debug Timestamps - Console Script
// Copy and paste this entire script in your browser console

(async function debugTimestamps() {
  console.log('🕐 Debugging Timestamp Issues');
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

    // 1. Check memories from database
    console.log('🔍 1. Checking memories from database...');
    const { data: memories, error } = await window.supabase
      .from('memories')
      .select('id, title, created_at')
      .order('created_at', { ascending: false })
      .limit(5);

    if (error) {
      console.error('❌ Error fetching memories:', error);
      return;
    }

    console.log(`📚 Found ${memories.length} recent memories:`);
    memories.forEach((memory, index) => {
      const dbTimestamp = new Date(memory.created_at);
      const now = new Date();
      const diffMs = now.getTime() - dbTimestamp.getTime();
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

      console.log(`   ${index + 1}. "${memory.title || 'Untitled'}"`);
      console.log(`      Database timestamp: ${memory.created_at}`);
      console.log(`      Parsed date: ${dbTimestamp.toISOString()}`);
      console.log(`      Time ago: ${diffMinutes} minutes (${diffHours} hours)`);
      console.log(`      Current time: ${now.toISOString()}`);
      console.log('');
    });

    // 2. Test the formatDate function
    console.log('🔍 2. Testing formatDate function...');
    
    // Import the formatDate function (simulate what the app does)
    const testDates = [
      new Date(), // Now
      new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
      new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      new Date(Date.now() - 25 * 60 * 60 * 1000), // 25 hours ago
      new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    ];

    testDates.forEach((date, index) => {
      const diffMs = Date.now() - date.getTime();
      const diffHours = diffMs / (1000 * 60 * 60);
      const diffDays = diffHours / 24;

      let expectedResult;
      if (diffHours < 1) {
        expectedResult = 'Just now';
      } else if (diffHours < 24) {
        expectedResult = `${Math.floor(diffHours)} hours ago`;
      } else if (diffDays < 7) {
        expectedResult = `${Math.floor(diffDays)} days ago`;
      } else {
        expectedResult = date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });
      }

      console.log(`   Test ${index + 1}: ${date.toISOString()}`);
      console.log(`   Expected: ${expectedResult}`);
      console.log(`   Actual: ${formatDate(date)}`);
      console.log('');
    });

    // 3. Check if there's a timezone issue
    console.log('🔍 3. Checking timezone information...');
    console.log(`   Browser timezone: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`);
    console.log(`   Browser time: ${new Date().toString()}`);
    console.log(`   UTC time: ${new Date().toISOString()}`);
    console.log(`   Local timezone offset: ${new Date().getTimezoneOffset()} minutes`);

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ Timestamp debug complete!');
    console.log('');
    console.log('🎯 If all timestamps show "Just now":');
    console.log('   - Check if memories are being created with current time instead of DB time');
    console.log('   - Verify the MemoryService is using created_at from database');
    console.log('   - Check if there are timezone conversion issues');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
