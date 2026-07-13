// Test invite code usage directly
// Copy and paste this into browser console

console.log('🧪 Testing invite code usage...');

const currentUserId = '362b2492-4a12-4a99-8b75-db1fb9912783';
const testCode = 'XYZ67890';

console.log('Current user:', currentUserId);
console.log('Testing code:', testCode);

// Simulate the InviteService.useInviteCode logic
function testUseInviteCode(code, userId) {
    console.log(`\n🔍 Testing useInviteCode('${code}', '${userId}')`);
    
    try {
        // Check local storage first for fallback codes
        const localCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
        console.log('Local codes:', localCodes);
        
        const codeOwner = localCodes[code];
        console.log('Code owner:', codeOwner);
        
        if (codeOwner && codeOwner !== userId) {
            console.log('✅ Code is valid and not your own');
            
            // Simulate addLocalFriend
            console.log('📝 Would create friend request notification...');
            
            // Create the friend request notification
            const notification = {
                id: `friend_request_${Date.now()}`,
                type: 'friend_request',
                fromUserId: userId,
                toUserId: codeOwner,
                message: `Someone wants to be your friend (used your invite code)`,
                timestamp: new Date().toISOString(),
                read: false
            };
            
            // Save notification for the code owner
            const existingNotifications = JSON.parse(
                localStorage.getItem(`notifications_${codeOwner}`) || '[]'
            );
            existingNotifications.unshift(notification);
            localStorage.setItem(`notifications_${codeOwner}`, JSON.stringify(existingNotifications));
            
            // Dispatch events
            window.dispatchEvent(new CustomEvent('friendUpdated'));
            window.dispatchEvent(new CustomEvent('localNotificationAdded', { 
                detail: notification 
            }));
            
            console.log('✅ Friend request created successfully!');
            console.log('📋 Notification:', notification);
            
            return { success: true, message: 'Friend request sent successfully' };
            
        } else if (!codeOwner) {
            console.log('❌ Invalid invite code - code not found');
            return { success: false, message: 'Invalid invite code' };
            
        } else if (codeOwner === userId) {
            console.log('❌ Cannot use your own invite code');
            return { success: false, message: 'Cannot use your own invite code' };
        }
        
    } catch (error) {
        console.error('❌ Error in useInviteCode:', error);
        return { success: false, message: 'Error processing invite code' };
    }
}

// Test with the working code
const result = testUseInviteCode(testCode, currentUserId);
console.log('\n📊 Final result:', result);

// Check if notification was created
const ownerNotifications = JSON.parse(
    localStorage.getItem(`notifications_dd905ec7-106b-4a17-a453-5dec9142af30`) || '[]'
);
console.log('📬 Notifications for code owner:', ownerNotifications);

console.log('\n🎯 Now try using the invite code XYZ67890 in the UI - it should work!');
