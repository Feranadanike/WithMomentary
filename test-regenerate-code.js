// Test regenerate invite code functionality
// Copy and paste this into browser console

console.log('🔄 Testing regenerate invite code functionality...');

const currentUserId = '362b2492-4a12-4a99-8b75-db1fb9912783';

// Check current state
console.log('1️⃣ Current state:');
const oldCode = localStorage.getItem(`invite_code_${currentUserId}`);
console.log('Current invite code:', oldCode);

const localCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
console.log('All invite codes before:', localCodes);

// Test the regenerate logic step by step
console.log('\n2️⃣ Testing regenerate logic:');

function testRegenerateInviteCode(userId) {
    console.log(`🔄 Regenerating invite code for user: ${userId}`);
    
    try {
        // Step 1: Get old code
        const oldCode = localStorage.getItem(`invite_code_${userId}`);
        console.log('Old code:', oldCode);
        
        // Step 2: Remove old code from local_invite_codes
        if (oldCode) {
            const localCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
            console.log('Before deletion:', localCodes);
            
            delete localCodes[oldCode];
            localStorage.setItem('local_invite_codes', JSON.stringify(localCodes));
            console.log('After deletion:', localCodes);
            
            // Step 3: Remove user's cached code
            localStorage.removeItem(`invite_code_${userId}`);
            console.log('✅ Removed old code');
        }
        
        // Step 4: Generate new code
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let newCode = '';
        for (let i = 0; i < 8; i++) {
            newCode += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        
        console.log('Generated new code:', newCode);
        
        // Step 5: Save new code
        localStorage.setItem(`invite_code_${userId}`, newCode);
        
        const updatedLocalCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
        updatedLocalCodes[newCode] = userId;
        localStorage.setItem('local_invite_codes', JSON.stringify(updatedLocalCodes));
        
        console.log('✅ Saved new code');
        console.log('Updated invite codes:', updatedLocalCodes);
        
        return newCode;
        
    } catch (error) {
        console.error('❌ Error regenerating code:', error);
        return null;
    }
}

// Test the regeneration
const newCode = testRegenerateInviteCode(currentUserId);

console.log('\n3️⃣ Final result:');
console.log('New invite code:', newCode);
console.log('Stored code:', localStorage.getItem(`invite_code_${currentUserId}`));
console.log('All codes after:', JSON.parse(localStorage.getItem('local_invite_codes') || '{}'));

// Test that the new code works
console.log('\n4️⃣ Testing new code validity:');
const allCodesAfter = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
const codeOwner = allCodesAfter[newCode];
console.log(`New code ${newCode} belongs to:`, codeOwner);
console.log('Is valid:', codeOwner === currentUserId);

// Force UI refresh to show new code
console.log('\n5️⃣ Triggering UI refresh...');
window.dispatchEvent(new CustomEvent('inviteCodeRegenerated', { detail: { newCode } }));

console.log('🎉 Regenerate test complete!');
console.log(`📋 Your new invite code should be: ${newCode}`);
console.log('💡 Check the Invite Friends modal to see if it updated');
