// Check Notification Policies - Console Script
// This will check what RLS policies are actually active

(async function checkNotificationPolicies() {
  console.log('🔍 Checking Notification Policies...');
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

    // 1. Check what policies exist on the notifications table
    console.log('🔍 1. Checking existing policies...');
    
    const { data: policies, error: policiesError } = await window.supabase
      .rpc('exec_sql', {
        sql: `
          SELECT 
            schemaname,
            tablename,
            policyname,
            permissive,
            roles,
            cmd,
            qual,
            with_check
          FROM pg_policies 
          WHERE tablename = 'notifications'
          ORDER BY policyname;
        `
      });

    if (policiesError) {
      console.error('❌ Error checking policies:', policiesError);
      
      // Try alternative method
      console.log('🔍 Trying alternative method...');
      const { data: altPolicies, error: altError } = await window.supabase
        .from('pg_policies')
        .select('*')
        .eq('tablename', 'notifications');

      if (altError) {
        console.error('❌ Alternative method also failed:', altError);
      } else {
        console.log('✅ Policies found via alternative method:');
        console.log(altPolicies);
      }
    } else {
      console.log('✅ Policies found:');
      console.log(policies);
    }

    // 2. Check if RLS is enabled on the table
    console.log('🔍 2. Checking if RLS is enabled...');
    
    const { data: rlsStatus, error: rlsError } = await window.supabase
      .rpc('exec_sql', {
        sql: `
          SELECT 
            schemaname,
            tablename,
            rowsecurity
          FROM pg_tables 
          WHERE tablename = 'notifications';
        `
      });

    if (rlsError) {
      console.error('❌ Error checking RLS status:', rlsError);
    } else {
      console.log('✅ RLS status:');
      console.log(rlsStatus);
    }

    // 3. Try a simple notification creation test
    console.log('🔍 3. Testing simple notification creation...');
    
    const { data: testNotif, error: testError } = await window.supabase
      .from('notifications')
      .insert({
        type: 'test',
        from_user_id: user.id,
        to_user_id: user.id, // Send to self
        memory_id: null,
        message: 'Test notification',
        read: false,
        action_url: 'test:notification'
      })
      .select()
      .single();

    if (testError) {
      console.error('❌ Simple notification creation failed:', testError);
      console.log('Error details:', {
        code: testError.code,
        message: testError.message,
        details: testError.details,
        hint: testError.hint
      });
    } else {
      console.log('✅ Simple notification creation successful!');
      console.log('   ID:', testNotif.id);
      
      // Clean up
      await window.supabase.from('notifications').delete().eq('id', testNotif.id);
      console.log('🧹 Test notification cleaned up');
    }

    console.log('');
    console.log('='.repeat(50));
    console.log('✅ Policy check complete!');

  } catch (err) {
    console.error('❌ Unexpected error:', err);
  }
})();
