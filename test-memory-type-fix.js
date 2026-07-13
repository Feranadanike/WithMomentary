// Test Memory Type Fix - Console Script
// Copy and paste this entire script in your browser console

(async function testMemoryTypeFix() {
  console.log('🧪 Testing Memory Type Fix');
  console.log('Testing that images only upload when type is "pictures"');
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

    // 1. Check recent memories and their types
    console.log('🔍 1. Checking recent memories and their types...');
    const { data: memories, error } = await window.supabase
      .from('memories')
      .select('id, title, type, image_url, video_url, created_at')
      .order('created_at', { ascending: false })
      .limit(10);

    if (error) {
      console.error('❌ Error fetching memories:', error);
      return;
    }

    console.log(`📚 Found ${memories.length} recent memories:`);
    memories.forEach((memory, index) => {
      const hasImage = !!memory.image_url;
      const hasVideo = !!memory.video_url;
      const createdDate = new Date(memory.created_at);
      const timeAgo = Math.floor((Date.now() - createdDate.getTime()) / (1000 * 60));

      console.log(`   ${index + 1}. "${memory.title || 'Untitled'}"`);
      console.log(`      Type: ${memory.type}`);
      console.log(`      Has image: ${hasImage ? '✅' : '❌'}`);
      console.log(`      Has video: ${hasVideo ? '✅' : '❌'}`);
      console.log(`      Created: ${timeAgo} minutes ago`);
      
      // Check for type mismatches
      if (memory.type === 'text' && (hasImage || hasVideo)) {
        console.log(`      ⚠️  ISSUE: Text memory has media!`);
      } else if (memory.type === 'pictures' && !hasImage) {
        console.log(`      ⚠️  ISSUE: Picture memory has no image!`);
      } else if (memory.type === 'audio' && !hasVideo) {
        console.log(`      ⚠️  ISSUE: Audio memory has no audio!`);
      } else {
        console.log(`      ✅ Type matches content`);
      }
      console.log('');
    });

    // 2. Count type distribution
    console.log('🔍 2. Memory type distribution...');
    const typeCounts = memories.reduce((acc, memory) => {
      acc[memory.type] = (acc[memory.type] || 0) + 1;
      return acc;
    }, {});

    console.log('   Type distribution:');
    Object.entries(typeCounts).forEach(([type, count]) => {
      console.log(`   - ${type}: ${count} memories`);
    });
    console.log('');

    // 3. Check for problematic memories
    console.log('🔍 3. Checking for problematic memories...');
    const problematicMemories = memories.filter(memory => {
      if (memory.type === 'text' && (memory.image_url || memory.video_url)) {
        return true; // Text with media
      }
      if (memory.type === 'pictures' && !memory.image_url) {
        return true; // Pictures without image
      }
      if (memory.type === 'audio' && !memory.video_url) {
        return true; // Audio without audio
      }
      return false;
    });

    if (problematicMemories.length > 0) {
      console.log(`⚠️  Found ${problematicMemories.length} problematic memories:`);
      problematicMemories.forEach((memory, index) => {
        console.log(`   ${index + 1}. "${memory.title || 'Untitled'}" (${memory.type})`);
        console.log(`      Image: ${memory.image_url ? 'Yes' : 'No'}`);
        console.log(`      Video: ${memory.video_url ? 'Yes' : 'No'}`);
      });
    } else {
      console.log('✅ No problematic memories found!');
    }

    console.log('');
    console.log('='.repeat(60));
    console.log('✅ Memory type fix test complete!');
    console.log('');
    console.log('📋 Summary:');
    console.log(`- Total memories checked: ${memories.length}`);
    console.log(`- Problematic memories: ${problematicMemories.length}`);
    console.log('');
    console.log('🎯 Expected behavior:');
    console.log('- Text memories: No media files');
    console.log('- Picture memories: Must have image_url');
    console.log('- Audio memories: Must have video_url (audio is stored as video)');
    console.log('');
    console.log('💡 If you see problematic memories:');
    console.log('   - They were created before the fix');
    console.log('   - The fix should prevent new ones from being created');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
