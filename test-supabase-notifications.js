// Test script to verify Supabase notifications are working
// Run this in browser console AFTER running the SQL in Supabase

console.log('🧪 Testing Supabase Notifications System...');

// Clear localStorage to force Supabase usage
console.log('🧹 Step 1: Clearing localStorage...');
localStorage.removeItem('local_invite_codes');
Object.keys(localStorage).forEach(key => {
    if (key.startsWith('invite_code_') || key.startsWith('notifications_')) {
        localStorage.removeItem(key);
        console.log('Cleared:', key);
    }
});

// Test function to simulate friend request
async function testFriendRequest() {
    console.log('🤝 Step 2: Testing friend request flow...');
    
    try {
        // Get current user ID
        const currentUserId = localStorage.getItem('user_id');
        console.log('Current user ID:', currentUserId);
        
        if (!currentUserId) {
            console.error('❌ No user_id found in localStorage');
            return;
        }
        
        // Import InviteService
        const { InviteService } = await import('./src/services/inviteService.js');
        
        // Get current invite code
        console.log('📋 Step 3: Getting invite code...');
        const inviteCode = await InviteService.getOrCreateInviteCode();
        console.log('Your invite code:', inviteCode);
        
        // Simulate someone else using the code
        console.log('🔄 Step 4: Simulating friend using your code...');
        const testFriendId = '12345678-1234-1234-1234-123456789012';
        
        const result = await InviteService.useInviteCode(inviteCode, testFriendId);
        console.log('Use invite code result:', result);
        
        if (result.success) {
            console.log('✅ Friend request should be created!');
            
            // Wait a moment for notifications to sync
            setTimeout(() => {
                console.log('🔔 Step 5: Checking for notifications...');
                // Force refresh of friend requests
                window.dispatchEvent(new CustomEvent('localNotificationAdded'));
                console.log('📱 Check your notifications panel - you should see a friend request!');
            }, 1000);
        } else {
            console.error('❌ Failed to process invite code:', result.message);
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error);
    }
}

// Run the test
console.log('⏳ Starting test in 2 seconds...');
setTimeout(testFriendRequest, 2000);

console.log('📋 Instructions:');
console.log('1. First run the SQL script in Supabase SQL Editor');
console.log('2. Then refresh this page');
console.log('3. Then run this script');
console.log('4. Check your notifications panel for friend requests');
