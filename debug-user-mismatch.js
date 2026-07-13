// Debug user ID mismatch issue
// Copy and paste this into browser console

console.log('🔍 Debugging user ID mismatch...');

// Check what user ID is stored in localStorage
const storedUserId = localStorage.getItem('user_id');
console.log('Stored user_id:', storedUserId);

// Check what user ID the app is actually using
console.log('Checking auth context user...');

// Look for the actual user in React DevTools or check the auth state
console.log('localStorage keys:', Object.keys(localStorage).filter(key => key.includes('user') || key.includes('notification')));

// Check all notification keys
Object.keys(localStorage).forEach(key => {
    if (key.startsWith('notifications_')) {
        const userId = key.replace('notifications_', '');
        const notifications = JSON.parse(localStorage.getItem(key) || '[]');
        console.log(`Notifications for user ${userId}:`, notifications);
    }
});

// Let's also check what the current auth user actually is
// This might be different from localStorage user_id
console.log('🔍 Checking current auth state...');

// Try to access the auth context through React DevTools
// or check if there's a different user ID being used
console.log('Checking if there are any auth-related localStorage keys...');
Object.keys(localStorage).forEach(key => {
    if (key.includes('auth') || key.includes('supabase')) {
        console.log(`${key}:`, localStorage.getItem(key));
    }
});

// Let's create notifications for multiple possible user IDs to test
console.log('🧪 Creating test notifications for multiple user IDs...');

const possibleUserIds = [
    storedUserId,
    'ea2a4706-3a2e-4c12-8e41-63d04cc774a9', // From your logs
    'user_123', // Fallback
    'guest' // Another fallback
];

possibleUserIds.forEach(userId => {
    if (userId) {
        const testNotification = [{
            id: `test_${userId}_${Date.now()}`,
            type: 'friend_request',
            fromUserId: 'test_sender',
            toUserId: userId,
            message: `Test notification for ${userId}`,
            timestamp: new Date().toISOString(),
            read: false
        }];
        
        localStorage.setItem(`notifications_${userId}`, JSON.stringify(testNotification));
        console.log(`Created test notification for user: ${userId}`);
    }
});

// Trigger refresh
window.dispatchEvent(new CustomEvent('localNotificationAdded'));

console.log('✅ Test notifications created for all possible user IDs');
console.log('Check the useFriends logs to see which one works!');
