// Fix Wrong Tags - Console Script
// Run this in the browser console to fix incorrectly tagged memories

console.log('🔧 Starting fix for wrong tags...');

// Get current user
const { data: { user } } = await window.supabase.auth.getUser();
if (!user) {
  console.error('❌ No user logged in');
  return;
}

console.log('👤 Current user:', user.id);

// Get all memories where the user is incorrectly tagged
const { data: memories, error: memoriesError } = await window.supabase
  .from('memories')
  .select('*')
  .contains('tagged_users', [user.id]);

if (memoriesError) {
  console.error('❌ Error fetching memories:', memoriesError);
  return;
}

console.log('📝 Found memories where you are tagged:', memories.length);

// Get all memories created by the current user
const { data: userMemories, error: userMemoriesError } = await window.supabase
  .from('memories')
  .select('*')
  .eq('user_id', user.id);

if (userMemoriesError) {
  console.error('❌ Error fetching user memories:', userMemoriesError);
  return;
}

console.log('📝 Found memories created by you:', userMemories.length);

// Find memories where you are tagged but shouldn't be (i.e., you created them)
const incorrectlyTaggedMemories = memories.filter(memory => 
  memory.user_id === user.id && memory.tagged_users?.includes(user.id)
);

console.log('🚨 Incorrectly tagged memories (you tagged yourself):', incorrectlyTaggedMemories.length);

if (incorrectlyTaggedMemories.length > 0) {
  console.log('📋 Incorrectly tagged memories:');
  incorrectlyTaggedMemories.forEach(memory => {
    console.log(`- ${memory.title || 'Untitled'} (ID: ${memory.id})`);
  });

  // Ask for confirmation
  const confirm = window.confirm(`Found ${incorrectlyTaggedMemories.length} memories where you incorrectly tagged yourself. Remove the self-tag from these memories?`);
  
  if (confirm) {
    // Remove self from tagged_users for these memories
    for (const memory of incorrectlyTaggedMemories) {
      const updatedTaggedUsers = memory.tagged_users.filter(id => id !== user.id);
      
      const { error: updateError } = await window.supabase
        .from('memories')
        .update({ tagged_users: updatedTaggedUsers })
        .eq('id', memory.id);
      
      if (updateError) {
        console.error(`❌ Error updating memory ${memory.id}:`, updateError);
      } else {
        console.log(`✅ Fixed memory: ${memory.title || 'Untitled'}`);
      }
    }
    
    console.log('🎉 Fixed all incorrectly tagged memories!');
  }
} else {
  console.log('✅ No incorrectly tagged memories found!');
}

// Also check memory_tags table
console.log('🔍 Checking memory_tags table...');

const { data: memoryTags, error: tagsError } = await window.supabase
  .from('memory_tags')
  .select('*')
  .eq('tagged_user_id', user.id);

if (tagsError) {
  console.error('❌ Error fetching memory tags:', tagsError);
} else {
  console.log('🏷️ Memory tags where you are tagged:', memoryTags.length);
  
  // Find tags where you tagged yourself
  const selfTaggedTags = [];
  for (const tag of memoryTags) {
    const { data: memory } = await window.supabase
      .from('memories')
      .select('user_id')
      .eq('id', tag.memory_id)
      .single();
    
    if (memory && memory.user_id === user.id) {
      selfTaggedTags.push(tag);
    }
  }
  
  console.log('🚨 Self-tagged memory tags:', selfTaggedTags.length);
  
  if (selfTaggedTags.length > 0) {
    const confirm = window.confirm(`Found ${selfTaggedTags.length} memory tags where you tagged yourself. Remove these tags?`);
    
    if (confirm) {
      for (const tag of selfTaggedTags) {
        const { error: deleteError } = await window.supabase
          .from('memory_tags')
          .delete()
          .eq('id', tag.id);
        
        if (deleteError) {
          console.error(`❌ Error deleting tag ${tag.id}:`, deleteError);
        } else {
          console.log(`✅ Deleted self-tag for memory ${tag.memory_id}`);
        }
      }
      
      console.log('🎉 Fixed all self-tagged memory tags!');
    }
  }
}

console.log('✅ Fix complete!');
