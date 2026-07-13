// Test the actual InviteService.useInviteCode function
// Copy and paste this into browser console

console.log('🧪 Testing actual InviteService.useInviteCode...');

const currentUserId = '362b2492-4a12-4a99-8b75-db1fb9912783';
const testCode = 'XYZ67890';

// Import the InviteService (this might not work in console, but let's try)
// If this doesn't work, we'll test the logic manually

console.log('Testing with:', { code: testCode, userId: currentUserId });

// Simulate the exact InviteService logic
class TestInviteService {
    static getLocalInviteCodes() {
        try {
            const stored = localStorage.getItem('local_invite_codes');
            return stored ? JSON.parse(stored) : {};
        } catch {
            return {};
        }
    }
    
    static createLocalNotification(notification) {
        try {
            const localNotification = {
                id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                ...notification,
                timestamp: new Date(),
            };

            // Save to the target user's localStorage
            const targetNotifications = JSON.parse(
                localStorage.getItem(`notifications_${notification.toUserId}`) || '[]'
            );
            targetNotifications.unshift(localNotification);
            localStorage.setItem(
                `notifications_${notification.toUserId}`,
                JSON.stringify(targetNotifications)
            );

            // Dispatch event for real-time updates
            window.dispatchEvent(new CustomEvent('localNotificationAdded', { 
                detail: localNotification 
            }));
            
            console.log('✅ Local notification created:', localNotification);
        } catch (err) {
            console.error('Error creating local notification:', err);
        }
    }
    
    static async addLocalFriend(userId, friendId) {
        try {
            console.log(`📝 Creating friend request from ${userId} to ${friendId}`);
            
            // Create a friend request notification for the code owner
            this.createLocalNotification({
                type: 'friend_request',
                fromUserId: userId,
                toUserId: friendId,
                message: 'Someone wants to be your friend (used your invite code)'
            });

            // Dispatch event to refresh friends list
            window.dispatchEvent(new CustomEvent('friendUpdated'));
            
            console.log('✅ Friend request created successfully');
        } catch (err) {
            console.error('Error adding local friend:', err);
            throw err;
        }
    }
    
    static async useInviteCode(code, userId) {
        console.log(`🔍 Using invite code: ${code} for user: ${userId}`);
        
        try {
            // Check local storage first for fallback codes
            const localCodes = this.getLocalInviteCodes();
            const codeOwner = localCodes[code];
            console.log('Local codes:', localCodes);
            console.log('Code owner:', codeOwner);

            if (codeOwner && codeOwner !== userId) {
                console.log('✅ Valid code, creating friend request...');
                await this.addLocalFriend(userId, codeOwner);
                return {
                    success: true,
                    message: 'Successfully connected with friend (local fallback)'
                };
            }

            if (!codeOwner) {
                console.log('❌ Invalid invite code - not found');
                return {
                    success: false,
                    message: 'Invalid invite code',
                    error: 'Code not found'
                };
            }

            if (codeOwner === userId) {
                console.log('❌ Cannot use own invite code');
                return {
                    success: false,
                    message: 'Cannot use your own invite code',
                    error: 'Own code'
                };
            }
        } catch (err) {
            console.error('❌ Error in useInviteCode:', err);
            return {
                success: false,
                message: 'Failed to process invite code',
                error: err.message
            };
        }
    }
}

// Test the service
TestInviteService.useInviteCode(testCode, currentUserId)
    .then(result => {
        console.log('📊 Final result:', result);
        if (result.success) {
            console.log('🎉 SUCCESS! The invite code should work in the UI now.');
        } else {
            console.log('❌ FAILED:', result.message, result.error);
        }
    })
    .catch(error => {
        console.error('💥 ERROR:', error);
    });

console.log('🎯 Now try using XYZ67890 in the Add Friend modal!');
