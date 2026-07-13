// Test Friend Request Flow
// Run this in browser console to test the new friend request system

console.log('🧪 Testing Friend Request Flow...');

// Test Users
const alice = { id: 'alice-test-123', name: 'Alice', email: 'alice@test.com' };
const bob = { id: 'bob-test-456', name: 'Bob', email: 'bob@test.com' };

// Clear all data
['local_invite_codes', 'local_friends', 
 `invite_code_${alice.id}`, `invite_code_${bob.id}`,
 `notifications_${alice.id}`, `notifications_${bob.id}`].forEach(key => {
  localStorage.removeItem(key);
});

console.log('✅ Cleared test data');

// Step 1: Alice generates invite code
console.log('\n📝 Step 1: Alice generates invite code');
const generateInviteCode = (userId) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  localStorage.setItem(`invite_code_${userId}`, code);
  
  const localCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
  localCodes[code] = userId;
  localStorage.setItem('local_invite_codes', JSON.stringify(localCodes));
  
  return code;
};

const aliceCode = generateInviteCode(alice.id);
console.log(`Alice's invite code: ${aliceCode}`);

// Step 2: Bob uses Alice's invite code (creates friend request)
console.log('\n🤝 Step 2: Bob uses Alice\'s invite code (creates friend request)');
const useInviteCodeNewFlow = (code, userId, userName) => {
  const localCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
  const codeOwner = localCodes[code];
  
  if (codeOwner && codeOwner !== userId) {
    // Create friend request notification (instead of auto-adding)
    const createNotification = (fromId, toId, message, type = 'friend_request') => {
      const notification = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: type,
        fromUserId: fromId,
        toUserId: toId,
        message: message,
        timestamp: new Date(),
        read: false
      };
      
      const notifications = JSON.parse(localStorage.getItem(`notifications_${toId}`) || '[]');
      notifications.unshift(notification);
      localStorage.setItem(`notifications_${toId}`, JSON.stringify(notifications));
      
      return notification;
    };
    
    // Create friend request notification for code owner
    createNotification(userId, codeOwner, `${userName} wants to be your friend (used your invite code)`);
    
    return { success: true, message: 'Friend request sent!' };
  }
  
  return { success: false, message: 'Invalid code' };
};

const result = useInviteCodeNewFlow(aliceCode, bob.id, bob.name);
console.log('Friend request result:', result);

// Step 3: Check Alice's notifications (should have friend request)
console.log('\n🔔 Step 3: Alice checks notifications (should have friend request)');
const aliceNotifications = JSON.parse(localStorage.getItem(`notifications_${alice.id}`) || '[]');
console.log('Alice\'s Notifications:', aliceNotifications);

// Step 4: Simulate Alice accepting the friend request
console.log('\n✅ Step 4: Alice accepts the friend request');
const acceptFriendRequest = (fromUserId, toUserId) => {
  const friends = JSON.parse(localStorage.getItem('local_friends') || '{}');
  if (!friends[toUserId]) friends[toUserId] = [];
  if (!friends[fromUserId]) friends[fromUserId] = [];

  // Add each other as friends
  if (!friends[toUserId].includes(fromUserId)) {
    friends[toUserId].push(fromUserId);
  }
  if (!friends[fromUserId].includes(toUserId)) {
    friends[fromUserId].push(toUserId);
  }

  localStorage.setItem('local_friends', JSON.stringify(friends));
  
  // Clear the friend request notification
  const notifications = JSON.parse(localStorage.getItem(`notifications_${toUserId}`) || '[]');
  const updatedNotifications = notifications.filter(n => 
    !(n.type === 'friend_request' && n.fromUserId === fromUserId)
  );
  localStorage.setItem(`notifications_${toUserId}`, JSON.stringify(updatedNotifications));
  
  console.log(`✅ ${toUserId} accepted friend request from ${fromUserId}`);
  return { success: true };
};

acceptFriendRequest(bob.id, alice.id);

// Step 5: Check final state
console.log('\n📊 Final State:');
const friends = JSON.parse(localStorage.getItem('local_friends') || '{}');
const aliceNotificationsAfter = JSON.parse(localStorage.getItem(`notifications_${alice.id}`) || '[]');
const bobNotifications = JSON.parse(localStorage.getItem(`notifications_${bob.id}`) || '[]');

console.log('👥 Friends:');
console.log(`  Alice's friends: ${friends[alice.id] || []}`);
console.log(`  Bob's friends: ${friends[bob.id] || []}`);

console.log('\n🔔 Alice\'s Notifications (after accepting):');
aliceNotificationsAfter.forEach((n, i) => {
  console.log(`  ${i + 1}. [${n.type}] ${n.message}`);
});

console.log('\n🔔 Bob\'s Notifications:');
bobNotifications.forEach((n, i) => {
  console.log(`  ${i + 1}. [${n.type}] ${n.message}`);
});

console.log('\n🎉 Friend Request Flow Test Complete!');
console.log('✅ Expected behavior:');
console.log('1. Bob uses Alice\'s invite code → Creates friend request notification');
console.log('2. Alice gets notification with Accept/Decline buttons');
console.log('3. Alice accepts → Both become friends');
console.log('4. Friends list shows both users can delete each other');

// Instructions for manual testing
console.log('\n📋 Manual Testing Instructions:');
console.log('1. 🔄 Refresh the page to load test data');
console.log('2. 🔔 Check Alice\'s notifications - should see friend request from Bob');
console.log('3. ✅ Click Accept button in notification');
console.log('4. 👥 Check friends list - both should see each other');
console.log('5. 🗑️ Test delete friend functionality in friends list');
