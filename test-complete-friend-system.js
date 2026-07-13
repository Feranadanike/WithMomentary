// Complete Friend System Test
// Run this in browser console to test the entire friend workflow

console.log('🧪 Testing Complete Friend System...');

// Test Users
const alice = { id: 'alice-123', name: 'Alice', email: 'alice@test.com' };
const bob = { id: 'bob-456', name: 'Bob', email: 'bob@test.com' };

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

// Step 2: Bob uses Alice's invite code
console.log('\n🤝 Step 2: Bob uses Alice\'s invite code');
const useInviteCode = (code, userId, userName) => {
  const localCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
  const codeOwner = localCodes[code];
  
  if (codeOwner && codeOwner !== userId) {
    // Add friends
    const friends = JSON.parse(localStorage.getItem('local_friends') || '{}');
    if (!friends[userId]) friends[userId] = [];
    if (!friends[codeOwner]) friends[codeOwner] = [];
    
    friends[userId].push(codeOwner);
    friends[codeOwner].push(userId);
    
    localStorage.setItem('local_friends', JSON.stringify(friends));
    
    // Create friend connection notifications
    const createNotification = (fromId, toId, message, type = 'friend_request_accepted') => {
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
    
    createNotification(userId, codeOwner, `${userName} joined using your invite code!`);
    createNotification(codeOwner, userId, `You're now connected with Alice!`);
    
    return { success: true, message: 'Connected successfully!' };
  }
  
  return { success: false, message: 'Invalid code' };
};

const result = useInviteCode(aliceCode, bob.id, bob.name);
console.log('Connection result:', result);

// Step 3: Test like notification
console.log('\n❤️ Step 3: Bob likes Alice\'s memory');
const createLikeNotification = (fromUserId, fromName, toUserId, memoryTitle) => {
  const notification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: 'like',
    fromUserId: fromUserId,
    toUserId: toUserId,
    memoryId: 'memory-123',
    message: `${fromName} liked your memory "${memoryTitle}"`,
    timestamp: new Date(),
    read: false
  };
  
  const notifications = JSON.parse(localStorage.getItem(`notifications_${toUserId}`) || '[]');
  notifications.unshift(notification);
  localStorage.setItem(`notifications_${toUserId}`, JSON.stringify(notifications));
  
  return notification;
};

createLikeNotification(bob.id, bob.name, alice.id, 'Beautiful Sunset');
console.log('Like notification created for Alice');

// Step 4: Test comment notification
console.log('\n💬 Step 4: Bob comments on Alice\'s memory');
const createCommentNotification = (fromUserId, fromName, toUserId, memoryTitle) => {
  const notification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    type: 'comment',
    fromUserId: fromUserId,
    toUserId: toUserId,
    memoryId: 'memory-123',
    message: `${fromName} commented on your memory "${memoryTitle}"`,
    timestamp: new Date(),
    read: false
  };
  
  const notifications = JSON.parse(localStorage.getItem(`notifications_${toUserId}`) || '[]');
  notifications.unshift(notification);
  localStorage.setItem(`notifications_${toUserId}`, JSON.stringify(notifications));
  
  return notification;
};

createCommentNotification(bob.id, bob.name, alice.id, 'Beautiful Sunset');
console.log('Comment notification created for Alice');

// Step 5: Check final state
console.log('\n📊 Final State:');
const friends = JSON.parse(localStorage.getItem('local_friends') || '{}');
const aliceNotifications = JSON.parse(localStorage.getItem(`notifications_${alice.id}`) || '[]');
const bobNotifications = JSON.parse(localStorage.getItem(`notifications_${bob.id}`) || '[]');

console.log('👥 Friends:');
console.log(`  Alice's friends: ${friends[alice.id] || []}`);
console.log(`  Bob's friends: ${friends[bob.id] || []}`);

console.log('\n🔔 Alice\'s Notifications:');
aliceNotifications.forEach((n, i) => {
  console.log(`  ${i + 1}. [${n.type}] ${n.message}`);
});

console.log('\n🔔 Bob\'s Notifications:');
bobNotifications.forEach((n, i) => {
  console.log(`  ${i + 1}. [${n.type}] ${n.message}`);
});

console.log('\n🎉 Complete Friend System Test Finished!');
console.log('✅ If you see friend connections and notifications above, everything is working!');

// Instructions for manual testing
console.log('\n📋 Manual Testing Instructions:');
console.log('1. 🔄 Refresh the page to load test data');
console.log('2. 🔔 Check notification dropdown - Alice should have 3 notifications');
console.log('3. 👥 Check friends list - Both users should see each other as friends');
console.log('4. ❤️ Test like/comment buttons on memories');
console.log('5. 🏷️ Test tagging friends when creating memories');
console.log('6. ✅ Test accept/decline buttons in notifications (for friend requests)');
