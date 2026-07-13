// Test Timeline Functionality - Console Script
// Run this in the browser console to test timeline features

console.log('🧪 Testing timeline functionality...');

// Get current user
const { data: { user } } = await window.supabase.auth.getUser();
if (!user) {
  console.error('❌ No user logged in');
  return;
}

console.log('👤 Current user:', user.id);

// Test 1: Check if memory_tags table has the new columns
console.log('🔍 Test 1: Checking memory_tags table structure...');
try {
  const { data, error } = await window.supabase
    .from('memory_tags')
    .select('memory_id, tagged_user_id, hidden_from_feed, added_to_timeline')
    .limit(1);

  if (error) {
    console.error('❌ Error querying memory_tags:', error);
  } else {
    console.log('✅ memory_tags table structure is correct!');
    console.log('📊 Sample data:', data);
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

// Test 2: Check if we can create a memory tag with the new columns
console.log('🔍 Test 2: Testing memory tag creation with new columns...');
try {
  // First, get a memory ID to test with
  const { data: memories } = await window.supabase
    .from('memories')
    .select('id')
    .eq('user_id', user.id)
    .limit(1);

  if (memories && memories.length > 0) {
    const testMemoryId = memories[0].id;
    console.log('📝 Using memory ID for test:', testMemoryId);

    // Try to insert a test memory tag
    const { data: insertData, error: insertError } = await window.supabase
      .from('memory_tags')
      .insert({
        memory_id: testMemoryId,
        tagged_user_id: user.id,
        hidden_from_feed: false,
        added_to_timeline: true
      })
      .select();

    if (insertError) {
      console.error('❌ Error inserting test memory tag:', insertError);
    } else {
      console.log('✅ Successfully created test memory tag!');
      console.log('📊 Inserted data:', insertData);

      // Clean up the test data
      await window.supabase
        .from('memory_tags')
        .delete()
        .eq('memory_id', testMemoryId)
        .eq('tagged_user_id', user.id);
      
      console.log('🧹 Cleaned up test data');
    }
  } else {
    console.log('⚠️ No memories found to test with. Create a memory first.');
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

// Test 3: Check notifications
console.log('🔍 Test 3: Checking notifications...');
try {
  const { data: notifications, error: notifError } = await window.supabase
    .from('notifications')
    .select('*')
    .eq('to_user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(5);

  if (notifError) {
    console.error('❌ Error fetching notifications:', notifError);
  } else {
    console.log('📬 Recent notifications:', notifications.length);
    notifications.forEach(notif => {
      console.log(`- ${notif.type}: ${notif.message}`);
    });
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

console.log('✅ Timeline functionality test complete!');
console.log('🎯 Next steps:');
console.log('1. Create a memory and tag a friend');
console.log('2. Check if the tagged friend gets a notification');
console.log('3. Test the timeline buttons on the memory card');
