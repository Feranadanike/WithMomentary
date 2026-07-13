// Test script for notifications - run this in browser console
console.log('🧪 Testing notification system...');

// Test 1: Check if Supabase is connected
console.log('1. Checking Supabase connection...');
if (window.supabase) {
  console.log('✅ Supabase client exists');
} else {
  console.log('❌ Supabase client not found');
}

// Test 2: Check environment variables
console.log('2. Checking environment variables...');
console.log('VITE_SUPABASE_URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('VITE_SUPABASE_ANON_KEY:', import.meta.env.VITE_SUPABASE_ANON_KEY);

// Test 3: Try to create a test notification
console.log('3. Testing notification creation...');
if (window.supabase) {
  // Get current user
  window.supabase.auth.getUser().then(({ data: { user } }) => {
    if (user) {
      console.log('✅ User found:', user.id);
      
      // Try to create a test notification
      window.supabase
        .from('notifications')
        .insert({
          type: 'friend_request',
          from_user_id: user.id,
          to_user_id: user.id, // Send to self for testing
          message: 'Test notification',
          read: false
        })
        .then(({ data, error }) => {
          if (error) {
            console.error('❌ Error creating notification:', error);
          } else {
            console.log('✅ Notification created successfully:', data);
          }
        });
    } else {
      console.log('❌ No user found - please sign in first');
    }
  });
} else {
  console.log('❌ Cannot test - Supabase not available');
}

// Test 4: Try to read notifications
console.log('4. Testing notification reading...');
if (window.supabase) {
  window.supabase.auth.getUser().then(({ data: { user } }) => {
    if (user) {
      window.supabase
        .from('notifications')
        .select('*')
        .eq('to_user_id', user.id)
        .then(({ data, error }) => {
          if (error) {
            console.error('❌ Error reading notifications:', error);
          } else {
            console.log('✅ Notifications read successfully:', data);
          }
        });
    }
  });
}

