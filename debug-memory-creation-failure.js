// Debug Memory Creation Failure - Console Script
// Copy and paste this entire script in your browser console

(async function debugMemoryCreationFailure() {
  console.log('🔍 Debugging Memory Creation Failure');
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

    // 1. Check if Supabase is configured
    console.log('🔍 1. Checking Supabase configuration...');
    if (typeof window.supabase === 'undefined') {
      console.error('❌ Supabase not available');
      return;
    }
    console.log('✅ Supabase is available');

    // 2. Test basic database connection
    console.log('🔍 2. Testing database connection...');
    const { data: testData, error: testError } = await window.supabase
      .from('memories')
      .select('id')
      .limit(1);

    if (testError) {
      console.error('❌ Database connection failed:', testError);
      return;
    }
    console.log('✅ Database connection working');

    // 3. Check memories table structure
    console.log('🔍 3. Checking memories table structure...');
    const { data: tableInfo, error: tableError } = await window.supabase
      .rpc('get_table_info', { table_name: 'memories' });

    if (tableError) {
      console.log('⚠️  Could not get table info (this is normal):', tableError.message);
    } else {
      console.log('✅ Table info retrieved');
    }

    // 4. Check user permissions
    console.log('🔍 4. Checking user permissions...');
    const { data: profileData, error: profileError } = await window.supabase
      .from('profiles')
      .select('id, name, email')
      .eq('id', user.id)
      .single();

    if (profileError) {
      console.error('❌ User profile not found:', profileError);
      return;
    }
    console.log('✅ User profile found:', profileData.name || profileData.email);

    // 5. Test creating a simple memory
    console.log('🔍 5. Testing memory creation...');
    const testMemory = {
      user_id: user.id,
      type: 'text',
      title: 'Debug Test Memory',
      content: 'This is a test memory to debug creation issues',
      mood: '😊',
      tags: ['debug', 'test'],
      friends: [],
      location: 'Debug Location',
      privacy: 'private'
    };

    console.log('📝 Test memory data:', testMemory);

    const { data: createdMemory, error: createError } = await window.supabase
      .from('memories')
      .insert(testMemory)
      .select()
      .single();

    if (createError) {
      console.error('❌ Memory creation failed:', createError);
      console.log('');
      console.log('🔍 Error details:');
      console.log('   Code:', createError.code);
      console.log('   Message:', createError.message);
      console.log('   Details:', createError.details);
      console.log('   Hint:', createError.hint);
      
      // Common error solutions
      console.log('');
      console.log('💡 Possible solutions:');
      if (createError.code === '42501') {
        console.log('   - RLS (Row Level Security) policy issue');
        console.log('   - User may not have INSERT permission on memories table');
      } else if (createError.code === '23503') {
        console.log('   - Foreign key constraint violation');
        console.log('   - user_id may not exist in profiles table');
      } else if (createError.code === '23514') {
        console.log('   - Check constraint violation');
        console.log('   - Check privacy, type, or other field constraints');
      } else if (createError.code === '22P02') {
        console.log('   - Invalid data type');
        console.log('   - Check if arrays are properly formatted');
      }
      
      return;
    }

    console.log('✅ Test memory created successfully!');
    console.log('   ID:', createdMemory.id);
    console.log('   Title:', createdMemory.title);

    // 6. Clean up test memory
    console.log('🔍 6. Cleaning up test memory...');
    const { error: deleteError } = await window.supabase
      .from('memories')
      .delete()
      .eq('id', createdMemory.id);

    if (deleteError) {
      console.error('❌ Failed to clean up test memory:', deleteError);
    } else {
      console.log('✅ Test memory cleaned up');
    }

    console.log('');
    console.log('='.repeat(60));
    console.log('✅ Debug complete - memory creation should work!');
    console.log('');
    console.log('📋 Summary:');
    console.log('- Supabase: ✅ Working');
    console.log('- Database: ✅ Connected');
    console.log('- User profile: ✅ Found');
    console.log('- Memory creation: ✅ Working');
    console.log('');
    console.log('💡 If memory creation still fails in the app:');
    console.log('   - Check browser console for specific error messages');
    console.log('   - Verify the memory data being sent');
    console.log('   - Check if image/audio upload is causing issues');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
    console.log('');
    console.log('🔍 Error details:');
    console.log('   Name:', err.name);
    console.log('   Message:', err.message);
    console.log('   Stack:', err.stack);
  }
})();
