// DETAILED DEBUG - Find out why delete isn't working
async function debugDeleteDetailed() {
  const { data: { user } } = await window.supabase.auth.getUser();
  if (!user) { 
    console.log('❌ Not logged in'); 
    return; 
  }
  
  console.log('🔍 Current user:', user.id);
  
  // Get the exact friendship record
  const { data: friendsBefore, error: beforeError } = await window.supabase
    .from('friends')
    .select('*')
    .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`)
    .eq('status', 'accepted');
  
  if (beforeError || !friendsBefore.length) {
    console.log('❌ No friends found');
    return;
  }
  
  const friendship = friendsBefore[0];
  console.log('🔍 Exact friendship record:', friendship);
  
  // Let's try to delete by ID first (most reliable)
  console.log('🗑️ Attempting to delete by ID:', friendship.id);
  const { data: deleteById, error: deleteByIdError } = await window.supabase
    .from('friends')
    .delete()
    .eq('id', friendship.id);
  
  if (deleteByIdError) {
    console.error('❌ Error deleting by ID:', deleteByIdError);
  } else {
    console.log('✅ Delete by ID result:', deleteById);
  }
  
  // Check if it was deleted
  const { data: afterDelete } = await window.supabase
    .from('friends')
    .select('*')
    .eq('id', friendship.id);
  
  console.log('📊 Record after delete by ID:', afterDelete);
  
  if (!afterDelete || afterDelete.length === 0) {
    console.log('🎉 SUCCESS! Record deleted by ID');
  } else {
    console.log('❌ FAILED! Record still exists');
    
    // Let's check if there are any RLS policies blocking this
    console.log('🔍 Checking if we can select the record...');
    const { data: canSelect, error: selectError } = await window.supabase
      .from('friends')
      .select('*')
      .eq('id', friendship.id);
    
    console.log('📋 Can select result:', canSelect, 'Error:', selectError);
    
    // Let's also check what RLS policies exist
    console.log('🔍 Let me check if there are RLS issues...');
    
    // Try to check the table permissions
    const { data: tableInfo, error: tableError } = await window.supabase.rpc('version');
    if (tableError) {
      console.log('🔍 Cannot check RLS policies, but this might be an RLS issue');
    }
  }
  
  // Final count
  const { data: finalFriends } = await window.supabase
    .from('friends')
    .select('*')
    .or(`user_id.eq.${user.id},friend_id.eq.${user.id}`)
    .eq('status', 'accepted');
  
  console.log('📈 Final friend count:', finalFriends?.length || 0);
  
  // Let's also try a different approach - update the status instead of delete
  console.log('🔄 Trying to UPDATE status instead of DELETE...');
  const { data: updateResult, error: updateError } = await window.supabase
    .from('friends')
    .update({ status: 'removed' })
    .eq('id', friendship.id);
  
  if (updateError) {
    console.error('❌ Update failed:', updateError);
  } else {
    console.log('✅ Update succeeded:', updateResult);
    
    // Check if update worked
    const { data: afterUpdate } = await window.supabase
      .from('friends')
      .select('*')
      .eq('id', friendship.id);
    
    console.log('📊 Record after update:', afterUpdate);
  }
}

debugDeleteDetailed();
