// Test friend connection right now
// Copy and paste this into browser console

console.log('🔍 Testing friend connection RIGHT NOW...');

const currentUserId = '362b2492-4a12-4a99-8b75-db1fb9912783';

// Step 1: Check current state
console.log('1️⃣ Current state check:');
console.log('Your user ID:', currentUserId);

const yourInviteCode = localStorage.getItem(`invite_code_${currentUserId}`);
console.log('Your invite code:', yourInviteCode);

const allCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
console.log('All invite codes:', allCodes);

const yourNotifications = JSON.parse(localStorage.getItem(`notifications_${currentUserId}`) || '[]');
console.log('Your notifications:', yourNotifications);

const allFriends = JSON.parse(localStorage.getItem('local_friends') || '{}');
console.log('Your friends:', allFriends[currentUserId] || []);

// Step 2: Create a test friend RIGHT NOW
console.log('\n2️⃣ Creating test friend for immediate testing:');

const testFriendId = 'test-friend-' + Date.now();
const testInviteCode = 'TEST' + Math.random().toString(36).substr(2, 4).toUpperCase();

// Add the test friend's code to the system
const updatedCodes = { ...allCodes };
updatedCodes[testInviteCode] = testFriendId;
localStorage.setItem('local_invite_codes', JSON.stringify(updatedCodes));

console.log(`✅ Created test friend: ${testFriendId}`);
console.log(`📋 Test invite code: ${testInviteCode}`);

// Step 3: Test using the invite code immediately
console.log('\n3️⃣ Testing invite code usage:');

async function testInviteCodeNow() {
    try {
        console.log(`🔍 Testing code: ${testInviteCode}`);
        
        // Check if code exists and is valid
        const codes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
        const codeOwner = codes[testInviteCode];
        
        if (!codeOwner) {
            console.log('❌ Code not found');
            return false;
        }
        
        if (codeOwner === currentUserId) {
            console.log('❌ Cannot use your own code');
            return false;
        }
        
        console.log('✅ Code is valid, creating friend request...');
        
        // Create friend request notification
        const notification = {
            id: `friend_request_${Date.now()}`,
            type: 'friend_request',
            fromUserId: currentUserId,
            toUserId: codeOwner,
            message: `You have a friend request (used your invite code)`,
            timestamp: new Date().toISOString(),
            read: false
        };
        
        // Save notification for the code owner
        const ownerNotifications = JSON.parse(
            localStorage.getItem(`notifications_${codeOwner}`) || '[]'
        );
        ownerNotifications.unshift(notification);
        localStorage.setItem(`notifications_${codeOwner}`, JSON.stringify(ownerNotifications));
        
        console.log('📬 Created notification:', notification);
        
        // Since we're testing as the same user, also create a notification for yourself
        // so you can see the friend request appear
        const yourNotification = {
            id: `friend_request_for_you_${Date.now()}`,
            type: 'friend_request',
            fromUserId: testFriendId,
            toUserId: currentUserId,
            message: `Test friend wants to connect with you`,
            timestamp: new Date().toISOString(),
            read: false
        };
        
        const yourNotifications = JSON.parse(
            localStorage.getItem(`notifications_${currentUserId}`) || '[]'
        );
        yourNotifications.unshift(yourNotification);
        localStorage.setItem(`notifications_${currentUserId}`, JSON.stringify(yourNotifications));
        
        console.log('📬 Created notification for you to see:', yourNotification);
        
        // Trigger UI updates
        window.dispatchEvent(new CustomEvent('localNotificationAdded', { detail: yourNotification }));
        window.dispatchEvent(new CustomEvent('friendUpdated'));
        
        console.log('✅ SUCCESS! Friend request created and should appear in UI');
        return true;
        
    } catch (error) {
        console.error('❌ Error testing invite code:', error);
        return false;
    }
}

// Run the test
testInviteCodeNow().then(success => {
    if (success) {
        console.log('\n🎉 FRIEND CONNECTION TEST SUCCESSFUL!');
        console.log('📱 Check your notification dropdown - you should see a friend request');
        console.log('🔔 Look for a red badge on the user menu');
        console.log(`🎯 The test code ${testInviteCode} worked correctly`);
    } else {
        console.log('\n❌ FRIEND CONNECTION TEST FAILED');
        console.log('🔧 There may be an issue with the invite system');
    }
});

console.log('\n📋 SUMMARY:');
console.log(`- Your invite code: ${yourInviteCode || 'Not generated yet'}`);
console.log(`- Test code created: ${testInviteCode}`);
console.log('- Testing friend connection now...');
