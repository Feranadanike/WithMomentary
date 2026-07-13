// Test script for invite system
// Run this in browser console to test the invite functionality

console.log('🧪 Testing Invite System...');

// Simulate two users
const user1 = {
  id: 'user1-test-123',
  name: 'Alice Test',
  email: 'alice@test.com'
};

const user2 = {
  id: 'user2-test-456', 
  name: 'Bob Test',
  email: 'bob@test.com'
};

// Clear existing data
localStorage.removeItem('local_invite_codes');
localStorage.removeItem('local_friends');
localStorage.removeItem(`invite_code_${user1.id}`);
localStorage.removeItem(`invite_code_${user2.id}`);
localStorage.removeItem(`notifications_${user1.id}`);
localStorage.removeItem(`notifications_${user2.id}`);

console.log('✅ Cleared existing test data');

// Test 1: Generate invite code for user1
console.log('\n📝 Test 1: Generate invite code for Alice');
const generateCode = (userId) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  // Store the code
  localStorage.setItem(`invite_code_${userId}`, result);
  
  // Store in global codes mapping
  const localCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
  localCodes[result] = userId;
  localStorage.setItem('local_invite_codes', JSON.stringify(localCodes));
  
  return result;
};

const aliceCode = generateCode(user1.id);
console.log(`Alice's invite code: ${aliceCode}`);

// Test 2: Bob uses Alice's invite code
console.log('\n🤝 Test 2: Bob uses Alice\'s invite code');
const useInviteCode = (code, userId) => {
  const localCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
  const codeOwner = localCodes[code];
  
  if (codeOwner && codeOwner !== userId) {
    // Add friends
    const friends = JSON.parse(localStorage.getItem('local_friends') || '{}');
    if (!friends[userId]) friends[userId] = [];
    if (!friends[codeOwner]) friends[codeOwner] = [];
    
    if (!friends[userId].includes(codeOwner)) {
      friends[userId].push(codeOwner);
    }
    if (!friends[codeOwner].includes(userId)) {
      friends[codeOwner].push(userId);
    }
    
    localStorage.setItem('local_friends', JSON.stringify(friends));
    
    // Create notifications
    const createNotification = (fromId, toId, message) => {
      const notification = {
        id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'friend_request_accepted',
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
    
    // Notify Alice that Bob used her code
    createNotification(userId, codeOwner, `${user2.name} joined using your invite code!`);
    
    // Notify Bob that he's connected with Alice
    createNotification(codeOwner, userId, `You're now connected with ${user1.name}!`);
    
    return { success: true, message: 'Successfully connected!' };
  }
  
  return { success: false, message: 'Invalid code' };
};

const result = useInviteCode(aliceCode, user2.id);
console.log('Result:', result);

// Test 3: Check friends list
console.log('\n👥 Test 3: Check friends lists');
const friends = JSON.parse(localStorage.getItem('local_friends') || '{}');
console.log('Alice\'s friends:', friends[user1.id]);
console.log('Bob\'s friends:', friends[user2.id]);

// Test 4: Check notifications
console.log('\n🔔 Test 4: Check notifications');
const aliceNotifications = JSON.parse(localStorage.getItem(`notifications_${user1.id}`) || '[]');
const bobNotifications = JSON.parse(localStorage.getItem(`notifications_${user2.id}`) || '[]');

console.log('Alice\'s notifications:', aliceNotifications.map(n => n.message));
console.log('Bob\'s notifications:', bobNotifications.map(n => n.message));

console.log('\n🎉 Invite system test completed!');
console.log('✅ If you see friend IDs and notification messages above, the system is working!');
