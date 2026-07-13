// Fix the user ID mismatch issue
// Copy and paste this into browser console

console.log('🔧 Fixing user ID mismatch...');

// The correct user ID from the logs
const correctUserId = '362b2492-4a12-4a99-8b75-db1fb9912783';
const oldUserId = 'ea2a4706-3a2e-4c12-8e41-63d04cc774a9';

console.log('Correct user ID (from useFriends):', correctUserId);
console.log('Old user ID (from localStorage):', oldUserId);

// Update localStorage user_id to match
localStorage.setItem('user_id', correctUserId);

// Create notification for the correct user ID
const correctNotification = [{
    id: 'correct_friend_request_' + Date.now(),
    type: 'friend_request',
    fromUserId: 'dd905ec7-106b-4a17-a453-5dec9142af30', // Bob
    toUserId: correctUserId,
    message: 'Bob wants to be your friend (used your invite code)',
    timestamp: new Date().toISOString(),
    read: false
}];

localStorage.setItem(`notifications_${correctUserId}`, JSON.stringify(correctNotification));

// Also setup friends data for the correct user ID
const friends = {};
friends[correctUserId] = []; // Empty for now, will be filled when request is accepted
localStorage.setItem('local_friends', JSON.stringify(friends));

// Setup invite codes for the correct user ID
const inviteCodes = {
    'ABC12345': correctUserId,
    'XYZ67890': 'dd905ec7-106b-4a17-a453-5dec9142af30'
};
localStorage.setItem('local_invite_codes', JSON.stringify(inviteCodes));
localStorage.setItem(`invite_code_${correctUserId}`, 'ABC12345');

// Clean up old data
localStorage.removeItem(`notifications_${oldUserId}`);
localStorage.removeItem(`invite_code_${oldUserId}`);

// Trigger refresh
window.dispatchEvent(new CustomEvent('localNotificationAdded'));
window.dispatchEvent(new CustomEvent('friendUpdated'));

console.log('✅ Fixed user ID mismatch!');
console.log('📋 Created notification for correct user ID:', correctUserId);
console.log('🔔 Check the UserMenu for a red notification badge');
console.log('🔔 Check the notification dropdown for the friend request');

// Verify the fix
setTimeout(() => {
    const notifications = JSON.parse(localStorage.getItem(`notifications_${correctUserId}`) || '[]');
    console.log('Verification - notifications for correct user:', notifications);
}, 1000);
