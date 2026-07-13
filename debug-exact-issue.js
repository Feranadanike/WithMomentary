// Debug the exact filtering issue
// Copy and paste this into browser console

console.log('🔍 Debugging exact filtering issue...');

const userId = 'ea2a4706-3a2e-4c12-8e41-63d04cc774a9';

// Get the exact notification data
const notifications = JSON.parse(localStorage.getItem(`notifications_${userId}`) || '[]');
console.log('Raw notifications:', notifications);
console.log('Number of notifications:', notifications.length);

// Test each notification individually
notifications.forEach((notif, index) => {
    console.log(`\n--- Notification ${index} ---`);
    console.log('Full notification:', notif);
    console.log('Type:', notif.type, '(type check:', typeof notif.type, ')');
    console.log('Type equals "friend_request":', notif.type === 'friend_request');
    console.log('Read:', notif.read, '(type check:', typeof notif.read, ')');
    console.log('Read equals false:', notif.read === false);
    console.log('NOT read:', !notif.read);
    console.log('Both conditions:', notif.type === 'friend_request' && !notif.read);
});

// Test the exact filtering logic from useFriends
console.log('\n🔍 Testing exact useFriends filtering logic...');
const friendRequestNotifications = notifications.filter(
    (notif) => {
        console.log('Filtering notification:', notif);
        const typeMatch = notif.type === 'friend_request';
        const readMatch = !notif.read;
        console.log('Type match:', typeMatch, 'Read match:', readMatch);
        return typeMatch && readMatch;
    }
);

console.log('Filtered result:', friendRequestNotifications);
console.log('Filtered count:', friendRequestNotifications.length);

// Let's also check if there are any hidden characters or encoding issues
console.log('\n🔍 Checking for encoding issues...');
notifications.forEach((notif, index) => {
    if (notif.type) {
        console.log(`Notification ${index} type bytes:`, Array.from(notif.type).map(c => c.charCodeAt(0)));
        console.log(`Expected "friend_request" bytes:`, Array.from('friend_request').map(c => c.charCodeAt(0)));
    }
});

// Test creating a clean notification
console.log('\n🧪 Creating a clean test notification...');
const cleanNotification = {
    id: 'clean_test_' + Date.now(),
    type: 'friend_request',
    fromUserId: 'test_sender',
    toUserId: userId,
    message: 'Clean test notification',
    timestamp: new Date().toISOString(),
    read: false
};

const cleanNotifications = [cleanNotification];
localStorage.setItem(`notifications_${userId}`, JSON.stringify(cleanNotifications));

console.log('Clean notification created:', cleanNotification);
console.log('Testing clean notification filter...');

const cleanFiltered = cleanNotifications.filter(
    (notif) => notif.type === 'friend_request' && !notif.read
);
console.log('Clean filtered result:', cleanFiltered);

// Trigger refresh
window.dispatchEvent(new CustomEvent('localNotificationAdded'));

console.log('✅ Clean notification test complete');
