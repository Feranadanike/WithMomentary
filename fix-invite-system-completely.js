// Complete fix for invite system issues
// Copy and paste this into browser console

console.log('🔧 Fixing invite system completely...');

const currentUserId = '362b2492-4a12-4a99-8b75-db1fb9912783';

console.log('1️⃣ Clearing all test data...');

// Clear ALL test data
localStorage.removeItem('local_invite_codes');
localStorage.removeItem(`invite_code_${currentUserId}`);
localStorage.removeItem(`notifications_${currentUserId}`);
localStorage.removeItem('local_friends');

// Clear any old test user data
const oldTestUserId = 'ea2a4706-3a2e-4c12-8e41-63d04cc774a9';
localStorage.removeItem(`invite_code_${oldTestUserId}`);
localStorage.removeItem(`notifications_${oldTestUserId}`);

// Clear any other test notifications
['dd905ec7-106b-4a17-a453-5dec9142af30', 'test_sender', 'test-friend-user-id'].forEach(testId => {
    localStorage.removeItem(`notifications_${testId}`);
    localStorage.removeItem(`invite_code_${testId}`);
});

console.log('✅ Cleared all test data');

console.log('2️⃣ Resetting invite code generation...');

// Force the app to generate a fresh invite code
// Remove any cached code so it generates a new one
Object.keys(localStorage).forEach(key => {
    if (key.startsWith('invite_code_')) {
        localStorage.removeItem(key);
    }
});

// Clear local invite codes completely
localStorage.removeItem('local_invite_codes');

console.log('✅ Reset invite code generation');

console.log('3️⃣ Triggering fresh app state...');

// Dispatch events to refresh everything
window.dispatchEvent(new CustomEvent('friendUpdated'));
window.dispatchEvent(new CustomEvent('localNotificationAdded'));

// Force page refresh to get clean state
console.log('🔄 Forcing app refresh in 2 seconds...');

setTimeout(() => {
    console.log('🔄 Refreshing page to get clean state...');
    window.location.reload();
}, 2000);

console.log('✅ Complete fix applied!');
console.log('📋 After page refresh:');
console.log('   - Your invite code should be freshly generated');
console.log('   - No ghost notifications should appear');
console.log('   - Invite system should work normally');
console.log('   - You can share your new invite code with friends');
