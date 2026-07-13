// Debug invite code system
// Copy and paste this into browser console

console.log('🔍 Debugging invite code system...');

// Check what invite codes exist
const inviteCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
console.log('Available invite codes:', inviteCodes);

// Check your current user ID
const currentUserId = '362b2492-4a12-4a99-8b75-db1fb9912783'; // Your real Supabase user ID
console.log('Current user ID:', currentUserId);

// Check if you have an invite code
const yourInviteCode = localStorage.getItem(`invite_code_${currentUserId}`);
console.log('Your invite code:', yourInviteCode);

// Create working invite codes for testing
console.log('🔧 Creating working invite codes...');

// Create invite codes for your real user ID and a test friend
const workingInviteCodes = {
    'ABC12345': currentUserId, // Your invite code
    'XYZ67890': 'dd905ec7-106b-4a17-a453-5dec9142af30', // Test friend's code
    'TESTCODE': 'test-friend-user-id' // Another test code
};

localStorage.setItem('local_invite_codes', JSON.stringify(workingInviteCodes));
localStorage.setItem(`invite_code_${currentUserId}`, 'ABC12345');

console.log('✅ Created working invite codes:', workingInviteCodes);
console.log('📋 Your invite code is: ABC12345');
console.log('📋 Test codes you can use: XYZ67890, TESTCODE');

// Test the invite code logic
console.log('🧪 Testing invite code logic...');

function testInviteCode(code) {
    console.log(`Testing code: ${code}`);
    
    const localCodes = JSON.parse(localStorage.getItem('local_invite_codes') || '{}');
    const codeOwner = localCodes[code];
    
    console.log(`Code owner: ${codeOwner}`);
    console.log(`Is valid: ${!!codeOwner}`);
    console.log(`Is not your own code: ${codeOwner !== currentUserId}`);
    console.log(`Can use code: ${!!(codeOwner && codeOwner !== currentUserId)}`);
    
    return codeOwner && codeOwner !== currentUserId;
}

// Test the available codes
testInviteCode('XYZ67890');
testInviteCode('TESTCODE');
testInviteCode('ABC12345'); // Should fail - your own code
testInviteCode('INVALID'); // Should fail - doesn't exist

console.log('✅ Invite code system debug complete');
console.log('🎯 Try using code: XYZ67890 or TESTCODE');
