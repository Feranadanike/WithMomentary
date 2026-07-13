// Test Both Fixes - Console Script
// Copy and paste this entire script in your browser console

(async function testFixes() {
  console.log('🧪 Testing Both Fixes');
  console.log('1. Private memories should only appear in timeline, not feed');
  console.log('2. Timestamps should be accurate (not "just now")');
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

    // 1. Check current memories and their timestamps
    console.log('🔍 1. Checking current memories and timestamps...');
    const { data: memories, error } = await window.supabase
      .from('memories')
      .select('id, title, privacy, created_at')
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) {
      console.error('❌ Error fetching memories:', error);
      return;
    }

    console.log(`📚 Found ${memories.length} recent memories:`);
    memories.forEach((memory, index) => {
      const createdDate = new Date(memory.created_at);
      const now = new Date();
      const diffMs = now.getTime() - createdDate.getTime();
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

      let timeAgo;
      if (diffMinutes < 1) {
        timeAgo = 'Just now';
      } else if (diffMinutes < 60) {
        timeAgo = `${diffMinutes} minutes ago`;
      } else if (diffHours < 24) {
        timeAgo = `${diffHours} hours ago`;
      } else {
        const days = Math.floor(diffHours / 24);
        timeAgo = `${days} days ago`;
      }

      console.log(`   ${index + 1}. "${memory.title || 'Untitled'}"`);
      console.log(`      Privacy: ${memory.privacy}`);
      console.log(`      Created: ${memory.created_at}`);
      console.log(`      Time ago: ${timeAgo} (${diffMinutes} minutes)`);
      console.log('');
    });

    // 2. Test the formatDate function with different times
    console.log('🔍 2. Testing formatDate function...');
    
    const testTimes = [
      { name: 'Now', date: new Date() },
      { name: '5 minutes ago', date: new Date(Date.now() - 5 * 60 * 1000) },
      { name: '1 hour ago', date: new Date(Date.now() - 60 * 60 * 1000) },
      { name: '3 hours ago', date: new Date(Date.now() - 3 * 60 * 60 * 1000) },
      { name: '1 day ago', date: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    ];

    testTimes.forEach(({ name, date }) => {
      const diffMs = Date.now() - date.getTime();
      const diffMinutes = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

      let expectedResult;
      if (diffMinutes < 1) {
        expectedResult = 'Just now';
      } else if (diffHours < 1) {
        expectedResult = `${diffMinutes} minutes ago`;
      } else if (diffHours < 24) {
        expectedResult = `${diffHours} hours ago`;
      } else {
        const days = Math.floor(diffHours / 24);
        expectedResult = `${days} days ago`;
      }

      console.log(`   ${name}: ${date.toISOString()}`);
      console.log(`   Expected: ${expectedResult}`);
      console.log(`   Actual: ${formatDate(date)}`);
      console.log('');
    });

    // 3. Check privacy distribution
    console.log('🔍 3. Checking privacy distribution...');
    const privateMemories = memories.filter(m => m.privacy === 'private');
    const friendsMemories = memories.filter(m => m.privacy === 'friends');
    
    console.log(`   Private memories: ${privateMemories.length}`);
    console.log(`   Friends memories: ${friendsMemories.length}`);
    console.log('');

    // 4. Test private memory visibility
    console.log('🔍 4. Testing private memory visibility...');
    console.log('   Private memories should:');
    console.log('   ✅ Appear in Timeline');
    console.log('   ❌ NOT appear in Feed');
    console.log('   Friends memories should:');
    console.log('   ✅ Appear in both Timeline and Feed');
    console.log('');

    // 5. Show current time for reference
    console.log('🔍 5. Current time information...');
    console.log(`   Current time: ${new Date().toISOString()}`);
    console.log(`   Browser time: ${new Date().toString()}`);
    console.log(`   Timezone: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`);

    console.log('');
    console.log('='.repeat(60));
    console.log('✅ Test complete!');
    console.log('');
    console.log('📋 Summary:');
    console.log(`- Total memories: ${memories.length}`);
    console.log(`- Private memories: ${privateMemories.length}`);
    console.log(`- Friends memories: ${friendsMemories.length}`);
    console.log('');
    console.log('🎯 Expected behavior:');
    console.log('- Private memories: Timeline only');
    console.log('- Friends memories: Both Timeline and Feed');
    console.log('- Timestamps: Accurate time display (not "just now")');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
