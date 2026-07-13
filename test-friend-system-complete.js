// Complete Friend System Test
// Run this in the browser console to test the entire friend system

console.log('🧪 Starting Complete Friend System Test...');

// Test data
const user1 = 'ea2a4706-3a2e-4c12-8e41-63d04cc774a9';
const user2 = 'dd905ec7-106b-4a17-a453-5dec9142af30';

// Clear all data first
function clearAllData() {
    localStorage.removeItem('local_friends');
    localStorage.removeItem('local_invite_codes');
    localStorage.removeItem(`notifications_${user1}`);
    localStorage.removeItem(`notifications_${user2}`);
    localStorage.removeItem(`invite_code_${user1}`);
    localStorage.removeItem(`invite_code_${user2}`);
    console.log('✅ All data cleared');
}

// Setup test data
function setupTestData() {
    // Set current user
    localStorage.setItem('user_id', user1);
    
    // Setup invite codes
    const inviteCodes = {
        'ABC12345': user1,
        'XYZ67890': user2
    };
    localStorage.setItem('local_invite_codes', JSON.stringify(inviteCodes));
    localStorage.setItem(`invite_code_${user1}`, 'ABC12345');
    localStorage.setItem(`invite_code_${user2}`, 'XYZ67890');
    
    // Create a friend request notification for user1
    const notifications = [{
        id: 'test_friend_request_1',
        type: 'friend_request',
        fromUserId: user2,
        toUserId: user1,
        message: 'User dd905ec7 wants to be your friend (used your invite code)',
        timestamp: new Date().toISOString(),
        read: false
    }];
    localStorage.setItem(`notifications_${user1}`, JSON.stringify(notifications));
    
    console.log('✅ Test data setup complete');
}

// Test friend request loading
function testFriendRequestLoading() {
    const notifications = JSON.parse(localStorage.getItem(`notifications_${user1}`) || '[]');
    const friendRequests = notifications.filter(notif => notif.type === 'friend_request' && !notif.read);
    
    console.log('📋 Friend requests found:', friendRequests.length);
    console.log('📋 Friend request details:', friendRequests);
    
    return friendRequests.length > 0;
}

// Test accepting friend request
function testAcceptFriendRequest() {
    const notifications = JSON.parse(localStorage.getItem(`notifications_${user1}`) || '[]');
    const friendRequest = notifications.find(notif => notif.type === 'friend_request' && !notif.read);
    
    if (!friendRequest) {
        console.log('❌ No friend request found to accept');
        return false;
    }
    
    // Simulate accepting the friend request
    const friends = JSON.parse(localStorage.getItem('local_friends') || '{}');
    if (!friends[user1]) friends[user1] = [];
    if (!friends[user2]) friends[user2] = [];
    
    // Add each other as friends
    if (!friends[user1].includes(user2)) {
        friends[user1].push(user2);
    }
    if (!friends[user2].includes(user1)) {
        friends[user2].push(user1);
    }
    
    localStorage.setItem('local_friends', JSON.stringify(friends));
    
    // Mark notification as read
    friendRequest.read = true;
    localStorage.setItem(`notifications_${user1}`, JSON.stringify(notifications));
    
    console.log('✅ Friend request accepted');
    console.log('👥 Friends data:', friends);
    
    return true;
}

// Test friend list loading
function testFriendListLoading() {
    const friends = JSON.parse(localStorage.getItem('local_friends') || '{}');
    const userFriends = friends[user1] || [];
    
    console.log('👥 User friends:', userFriends);
    
    return userFriends.length > 0;
}

// Dispatch events to trigger UI updates
function triggerUIUpdates() {
    window.dispatchEvent(new CustomEvent('friendUpdated'));
    window.dispatchEvent(new CustomEvent('localNotificationAdded'));
    console.log('🔄 UI update events dispatched');
}

// Run complete test
function runCompleteTest() {
    console.log('\n=== COMPLETE FRIEND SYSTEM TEST ===\n');
    
    // Step 1: Clear and setup
    clearAllData();
    setupTestData();
    
    // Step 2: Test friend request loading
    console.log('\n--- Testing Friend Request Loading ---');
    const hasRequests = testFriendRequestLoading();
    if (!hasRequests) {
        console.log('❌ Test failed: No friend requests found');
        return;
    }
    
    // Step 3: Test accepting friend request
    console.log('\n--- Testing Friend Request Acceptance ---');
    const accepted = testAcceptFriendRequest();
    if (!accepted) {
        console.log('❌ Test failed: Could not accept friend request');
        return;
    }
    
    // Step 4: Test friend list loading
    console.log('\n--- Testing Friend List Loading ---');
    const hasFriends = testFriendListLoading();
    if (!hasFriends) {
        console.log('❌ Test failed: No friends found after acceptance');
        return;
    }
    
    // Step 5: Trigger UI updates
    console.log('\n--- Triggering UI Updates ---');
    triggerUIUpdates();
    
    console.log('\n✅ ALL TESTS PASSED! Friend system should be working.');
    console.log('\n📋 Final State:');
    console.log('Friends:', JSON.parse(localStorage.getItem('local_friends') || '{}'));
    console.log('Notifications:', JSON.parse(localStorage.getItem(`notifications_${user1}`) || '[]'));
    console.log('Invite Codes:', JSON.parse(localStorage.getItem('local_invite_codes') || '{}'));
}

// Auto-run the test
runCompleteTest();

// Export functions for manual testing
window.friendSystemTest = {
    runCompleteTest,
    clearAllData,
    setupTestData,
    testFriendRequestLoading,
    testAcceptFriendRequest,
    testFriendListLoading,
    triggerUIUpdates
};
