// Force Mobile Scrolling - Copy and paste this in your phone's console

(function forceMobileScroll() {
  console.log('🔧 Forcing Mobile Scroll to Work');
  console.log('='.repeat(50));

  // Remove all height constraints
  document.documentElement.style.height = 'auto';
  document.documentElement.style.minHeight = '100vh';
  document.documentElement.style.overflowY = 'auto';
  
  document.body.style.height = 'auto';
  document.body.style.minHeight = '100vh';
  document.body.style.overflowY = 'auto';
  document.body.style.position = 'static';
  
  const root = document.getElementById('root');
  if (root) {
    root.style.height = 'auto';
    root.style.minHeight = '100vh';
    root.style.overflowY = 'auto';
    root.style.position = 'static';
  }

  // Add touch scrolling to all elements
  const allElements = document.querySelectorAll('*');
  allElements.forEach(el => {
    el.style.webkitOverflowScrolling = 'touch';
    el.style.touchAction = 'pan-y';
    el.style.overscrollBehavior = 'none';
  });

  // Force content to be scrollable
  const feed = document.querySelector('.feed-mobile');
  const timeline = document.querySelector('.max-w-4xl');
  
  if (feed) {
    feed.style.minHeight = '200vh';
    feed.style.paddingBottom = '500px';
  }
  
  if (timeline) {
    timeline.style.minHeight = '200vh';
    timeline.style.paddingBottom = '500px';
  }

  // Add test content if needed
  const bodyHeight = document.body.scrollHeight;
  const windowHeight = window.innerHeight;
  
  if (bodyHeight <= windowHeight) {
    console.log('❌ Still not enough content. Adding more...');
    
    const testDiv = document.createElement('div');
    testDiv.style.cssText = `
      background: linear-gradient(45deg, #ff6b6b, #4ecdc4);
      color: white;
      padding: 30px;
      margin: 20px;
      border-radius: 15px;
      text-align: center;
      font-size: 20px;
      font-weight: bold;
      box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    `;
    
    for (let i = 0; i < 15; i++) {
      const clone = testDiv.cloneNode(true);
      clone.innerHTML = `📱 FORCE SCROLL TEST ${i + 1}<br>This should make scrolling work!`;
      document.body.appendChild(clone);
    }
  }

  // Test scroll functionality
  console.log('🧪 Testing scroll...');
  
  const originalScroll = window.pageYOffset;
  window.scrollTo(0, 100);
  
  setTimeout(() => {
    const newScroll = window.pageYOffset;
    console.log('Scroll test:', newScroll > originalScroll ? '✅ Working' : '❌ Failed');
    
    if (newScroll > originalScroll) {
      console.log('🎉 SUCCESS! Scrolling is now working!');
      console.log('📱 Try swiping up and down on your phone!');
    } else {
      console.log('❌ Still not working. This might be a browser issue.');
      console.log('💡 Try refreshing the page or using a different browser.');
    }
    
    // Reset scroll
    window.scrollTo(0, originalScroll);
  }, 100);

  console.log('');
  console.log('📊 Final Status:');
  console.log('   Body height:', document.body.scrollHeight + 'px');
  console.log('   Window height:', window.innerHeight + 'px');
  console.log('   Scrollable:', document.body.scrollHeight > window.innerHeight ? '✅ Yes' : '❌ No');
  
  console.log('');
  console.log('='.repeat(50));
  console.log('✅ Force scroll fix applied!');
})();
