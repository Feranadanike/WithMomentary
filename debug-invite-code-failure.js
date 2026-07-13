// Debug "Failed to process invite code" error
// Copy and paste this into browser console

console.log('🔍 Debugging "Failed to process invite code" error...');

const currentUserId = '362b2492-4a12-4a99-8b75-db1fb9912783';

// Step 1: Check what invite codes exist
console.log('1️⃣ Checking existing invite codes...');
const localCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
console.log('Local invite codes:', localCodes);

// Step 2: Create a working test code if none exist
if (Object.keys(localCodes).length === 0) {
    console.log('🔧 No local codes found, creating test codes...');
    
    const testCodes = {
        'TEST1234': 'test-friend-1',
        'WORK5678': 'test-friend-2',
        'DEMO9999': currentUserId // Your own code (should fail when used)
    };
    
    localStorage.setItem('local_invite_codes', JSON.stringify(testCodes));
    console.log('✅ Created test codes:', testCodes);
}

// Step 3: Test the InviteService.useInviteCode logic manually
console.log('\n2️⃣ Testing invite code logic manually...');

function debugUseInviteCode(code, userId) {
    console.log(`\n🧪 Testing code: "${code}" for user: ${userId}`);
    
    try {
        // Step 1: Get local codes
        const localCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
        console.log('Available codes:', Object.keys(localCodes));
        
        const codeOwner = localCodes[code];
        console.log(`Code "${code}" belongs to:`, codeOwner);
        
        // Step 2: Validate code
        if (!codeOwner) {
            console.log('❌ FAIL: Code not found');
            return { success: false, message: 'Invalid invite code', error: 'Code not found' };
        }
        
        if (codeOwner === userId) {
            console.log('❌ FAIL: Cannot use your own code');
            return { success: false, message: 'Cannot use your own invite code', error: 'Own code' };
        }
        
        console.log('✅ Code validation passed');
        
        // Step 3: Create friend request notification
        const notification = {
            id: `friend_request_${Date.now()}`,
            type: 'friend_request',
            fromUserId: userId,
            toUserId: codeOwner,
            message: `Someone wants to be your friend (used invite code ${code})`,
            timestamp: new Date().toISOString(),
            read: false
        };
        
        // Step 4: Save notification
        const ownerNotifications = JSON.parse(
            localStorage.getItem(`notifications_${codeOwner}`) || '[]'
        );
        ownerNotifications.unshift(notification);
        localStorage.setItem(`notifications_${codeOwner}`, JSON.stringify(ownerNotifications));
        
        console.log('📬 Created notification for code owner:', notification);
        
        // Step 5: Dispatch events
        window.dispatchEvent(new CustomEvent('localNotificationAdded', { detail: notification }));
        window.dispatchEvent(new CustomEvent('friendUpdated'));
        
        console.log('✅ SUCCESS: Friend request created');
        return { success: true, message: 'Friend request sent successfully' };
        
    } catch (error) {
        console.error('💥 ERROR in useInviteCode:', error);
        return { success: false, message: 'Failed to process invite code', error: error.message };
    }
}

// Step 4: Test with different codes
console.log('\n3️⃣ Testing different invite codes...');

// Test valid codes
debugUseInviteCode('TEST1234', currentUserId);
debugUseInviteCode('WORK5678', currentUserId);

// Test invalid code
debugUseInviteCode('INVALID', currentUserId);

// Test own code (should fail)
debugUseInviteCode('DEMO9999', currentUserId);

// Step 5: Check what the actual InviteService is doing
console.log('\n4️⃣ Checking actual InviteService behavior...');

// Let's see if there are any errors in the service
console.log('💡 Next steps:');
console.log('1. Try using code "TEST1234" in the Add Friend modal');
console.log('2. Check browser console for any errors when clicking "Add Friend"');
console.log('3. Check if the error comes from Supabase or localStorage');

// Step 6: Create a direct test of the service
console.log('\n5️⃣ Testing direct service call...');

// If InviteService is available, test it directly
if (window.InviteService) {
    console.log('InviteService found, testing...');
    window.InviteService.useInviteCode('TEST1234', currentUserId)
        .then(result => {
            console.log('Direct service result:', result);
        })
        .catch(error => {
            console.error('Direct service error:', error);
        });
} else {
    console.log('InviteService not available in window object');
}

console.log('\n✅ Debug complete! Check the results above.');
console.log('💡 Try using "TEST1234" in the Add Friend modal now.');
