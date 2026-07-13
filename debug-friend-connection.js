// Debug why friend connection isn't working
// Copy and paste this into browser console

console.log('🔍 Debugging friend connection issue...');

const currentUserId = '362b2492-4a12-4a99-8b75-db1fb9912783';

console.log('Current user ID:', currentUserId);

// Check what invite code you have
const yourInviteCode = localStorage.getItem(`invite_code_${currentUserId}`);
console.log('Your invite code:', yourInviteCode);

// Check all invite codes in the system
const allInviteCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
console.log('All invite codes in system:', allInviteCodes);

// Check your notifications
const yourNotifications = JSON.parse(localStorage.getItem(`notifications_${currentUserId}`) || '[]');
console.log('Your notifications:', yourNotifications);

// Check your friends
const allFriends = JSON.parse(localStorage.getItem('local_friends') || '{}');
console.log('All friends data:', allFriends);
console.log('Your friends:', allFriends[currentUserId] || []);

console.log('\n🎯 FRIEND CONNECTION TESTING GUIDE:');
console.log('=====================================');

console.log('\n📋 The Problem:');
console.log('- You can\'t test friend connections with just ONE user');
console.log('- You need TWO different users to test the system');
console.log('- Using your own invite code will always fail (by design)');

console.log('\n✅ How to Test Friend Connections:');
console.log('1. Open a SECOND browser (Chrome + Firefox) or incognito window');
console.log('2. Sign up/login as a DIFFERENT user in the second browser');
console.log('3. In Browser 1: Get your invite code from user menu');
console.log('4. In Browser 2: Use that invite code to send friend request');
console.log('5. In Browser 1: Accept the friend request');
console.log('6. Now you\'ll be connected as friends!');

console.log('\n🧪 Alternative: Create Test Friend Locally');
console.log('Would you like me to create a simulated second user for testing?');

// Create a simulated second user for testing
function createTestFriend() {
    console.log('\n🤖 Creating simulated test friend...');
    
    const testFriendId = 'test-friend-' + Date.now();
    const testFriendCode = 'FRIEND' + Math.random().toString(36).substr(2, 4).toUpperCase();
    
    // Add test friend's invite code
    const inviteCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
    inviteCodes[testFriendCode] = testFriendId;
    localStorage.setItem('local_invite_codes', JSON.stringify(inviteCodes));
    
    console.log(`✅ Created test friend with ID: ${testFriendId}`);
    console.log(`📋 Test friend's invite code: ${testFriendCode}`);
    console.log(`🎯 Try using code "${testFriendCode}" in Add Friend modal`);
    
    return { friendId: testFriendId, inviteCode: testFriendCode };
}

// Ask if user wants to create test friend
console.log('\n❓ Type createTestFriend() to create a simulated friend for testing');

// Make function available globally
window.createTestFriend = createTestFriend;
