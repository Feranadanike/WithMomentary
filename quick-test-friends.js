// === QUICK FRIEND SYSTEM TEST ===
// Copy and paste this into your browser console

const user1 = 'ea2a4706-3a2e-4c12-8e41-63d04cc774a9';
const user2 = 'dd905ec7-106b-4a17-a453-5dec9142af30';

console.log('🧪 Setting up friend request test...');

// Setup test data
localStorage.setItem('user_id', user1);

// Create friend request notification
const notifications = [{
  id: 'test_friend_request_1',
  type: 'friend_request',
  fromUserId: user2,
  toUserId: user1,
  message: 'Test User wants to be your friend',
  timestamp: new Date().toISOString(),
  read: false
}];
localStorage.setItem('notifications_' + user1, JSON.stringify(notifications));

// Setup invite codes so the system knows about both users
const inviteCodes = {
  'ABC12345': user1,
  'XYZ67890': user2
};
localStorage.setItem('local_invite_codes', JSON.stringify(inviteCodes));
localStorage.setItem('invite_code_' + user1, 'ABC12345');
localStorage.setItem('invite_code_' + user2, 'XYZ67890');

// Trigger refresh
window.dispatchEvent(new CustomEvent('localNotificationAdded'));
window.dispatchEvent(new CustomEvent('friendUpdated'));

console.log('✅ Test friend request created!');
console.log('📋 Check the UserMenu for a red notification badge');
console.log('🔔 Check the notification dropdown for the friend request');

// Debug info
console.log('Current notifications:', JSON.parse(localStorage.getItem('notifications_' + user1) || '[]'));
console.log('Current friends:', JSON.parse(localStorage.getItem('local_friends') || '{}'));
console.log('Invite codes:', JSON.parse(localStorage.getItem('local_invite_codes') || '{}'));
