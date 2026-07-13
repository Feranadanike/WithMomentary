// Test Memory Tags Columns - Console Script
// Run this in the browser console to check if the columns exist

console.log('🔍 Testing memory_tags table columns...');

// Get current user
const { data: { user } } = await window.supabase.auth.getUser();
if (!user) {
  console.error('❌ No user logged in');
  return;
}

console.log('👤 Current user:', user.id);

// Test if we can query the new columns
try {
  const { data, error } = await window.supabase
    .from('memory_tags')
    .select('memory_id, tagged_user_id, hidden_from_feed, added_to_timeline')
    .limit(1);

  if (error) {
    console.error('❌ Error querying memory_tags:', error);
    
    if (error.message.includes('column "hidden_from_feed" does not exist')) {
      console.log('🔧 Column hidden_from_feed does not exist. Running SQL to add it...');
      
      // Try to add the columns
      const { data: sqlResult, error: sqlError } = await window.supabase.rpc('exec_sql', {
        sql: `
          ALTER TABLE memory_tags 
          ADD COLUMN IF NOT EXISTS hidden_from_feed boolean DEFAULT false,
          ADD COLUMN IF NOT EXISTS added_to_timeline boolean DEFAULT false;
        `
      });
      
      if (sqlError) {
        console.error('❌ Error adding columns:', sqlError);
        console.log('📝 Please run this SQL manually in Supabase SQL Editor:');
        console.log(`
ALTER TABLE memory_tags 
ADD COLUMN IF NOT EXISTS hidden_from_feed boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS added_to_timeline boolean DEFAULT false;
        `);
      } else {
        console.log('✅ Columns added successfully!');
      }
    }
  } else {
    console.log('✅ Columns exist! Sample data:', data);
    console.log('🎉 Memory tags table is ready for timeline controls!');
  }
} catch (err) {
  console.error('❌ Unexpected error:', err);
}

console.log('✅ Test complete!');
