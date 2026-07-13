// Test if there's enough content to scroll
// Copy and paste this in your phone's browser console

(function testScrollContent() {
  console.log('📱 Testing Scroll Content');
  console.log('='.repeat(50));

  const body = document.body;
  const root = document.getElementById('root');
  const feed = document.querySelector('.feed-mobile');
  
  console.log('📏 Content Measurements:');
  console.log('   Body height:', body.scrollHeight + 'px');
  console.log('   Body clientHeight:', body.clientHeight + 'px');
  console.log('   Window height:', window.innerHeight + 'px');
  console.log('   Root height:', root ? root.scrollHeight + 'px' : 'N/A');
  console.log('   Feed height:', feed ? feed.scrollHeight + 'px' : 'N/A');
  
  const bodyScrollable = body.scrollHeight > body.clientHeight;
  const rootScrollable = root ? root.scrollHeight > root.clientHeight : false;
  
  console.log('');
  console.log('📊 Scroll Analysis:');
  console.log('   Body scrollable:', bodyScrollable ? '✅ Yes' : '❌ No');
  console.log('   Root scrollable:', rootScrollable ? '✅ Yes' : '❌ No');
  
  if (!bodyScrollable && !rootScrollable) {
    console.log('');
    console.log('❌ PROBLEM: Not enough content to scroll!');
    console.log('   Adding test content...');
    
    // Add test content
    const testDiv = document.createElement('div');
    testDiv.style.cssText = `
      background: linear-gradient(45deg, #ff6b6b, #4ecdc4);
      color: white;
      padding: 20px;
      margin: 10px;
      border-radius: 10px;
      text-align: center;
      font-size: 18px;
      font-weight: bold;
    `;
    testDiv.innerHTML = '📱 TEST CONTENT - This should make the page scrollable!';
    
    // Add multiple test divs
    for (let i = 0; i < 10; i++) {
      const clone = testDiv.cloneNode(true);
      clone.innerHTML = `📱 TEST CONTENT ${i + 1} - Scroll test content!`;
      document.body.appendChild(clone);
    }
    
    console.log('✅ Added test content. Try scrolling now!');
  } else {
    console.log('✅ Content is scrollable!');
  }
  
  console.log('');
  console.log('🧪 Test Instructions:');
  console.log('   1. Try swiping up and down');
  console.log('   2. Check if content moves');
  console.log('   3. Look for scroll indicators');
  
  console.log('');
  console.log('='.repeat(50));
})();
