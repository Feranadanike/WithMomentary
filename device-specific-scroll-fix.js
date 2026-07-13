// Device-Specific Mobile Scroll Fix
// Copy and paste this in your phone's browser console

(function deviceSpecificScrollFix() {
  console.log('📱 Device-Specific Scroll Fix');
  console.log('='.repeat(50));

  // Detect device and browser
  const userAgent = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(userAgent);
  const isAndroid = /Android/.test(userAgent);
  const isSafari = /Safari/.test(userAgent) && !/Chrome/.test(userAgent);
  const isChrome = /Chrome/.test(userAgent);
  
  console.log('🔍 Device Detection:');
  console.log('   User Agent:', userAgent);
  console.log('   iOS:', isIOS ? '✅' : '❌');
  console.log('   Android:', isAndroid ? '✅' : '❌');
  console.log('   Safari:', isSafari ? '✅' : '❌');
  console.log('   Chrome:', isChrome ? '✅' : '❌');

  // Apply device-specific fixes
  if (isIOS) {
    console.log('🍎 Applying iOS-specific fixes...');
    
    // iOS Safari specific fixes
    document.documentElement.style.height = '100%';
    document.documentElement.style.overflow = 'hidden';
    document.body.style.height = '100%';
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.width = '100%';
    
    const root = document.getElementById('root');
    if (root) {
      root.style.height = '100vh';
      root.style.overflow = 'auto';
      root.style.webkitOverflowScrolling = 'touch';
      root.style.position = 'relative';
    }
    
  } else if (isAndroid) {
    console.log('🤖 Applying Android-specific fixes...');
    
    // Android Chrome specific fixes
    document.documentElement.style.height = 'auto';
    document.documentElement.style.minHeight = '100vh';
    document.body.style.height = 'auto';
    document.body.style.minHeight = '100vh';
    document.body.style.overflow = 'auto';
    document.body.style.webkitOverflowScrolling = 'touch';
    
    const root = document.getElementById('root');
    if (root) {
      root.style.height = 'auto';
      root.style.minHeight = '100vh';
      root.style.overflow = 'auto';
    }
    
  } else {
    console.log('💻 Applying desktop/other fixes...');
    
    // Generic fixes
    document.documentElement.style.height = 'auto';
    document.body.style.height = 'auto';
    document.body.style.overflow = 'auto';
  }

  // Universal touch fixes
  console.log('🔧 Applying universal touch fixes...');
  
  const allElements = document.querySelectorAll('*');
  allElements.forEach(el => {
    el.style.webkitOverflowScrolling = 'touch';
    el.style.touchAction = 'pan-y';
    el.style.overscrollBehavior = 'none';
  });

  // Force content to be scrollable
  console.log('📏 Ensuring content is scrollable...');
  
  const feed = document.querySelector('.feed-mobile');
  const timeline = document.querySelector('.max-w-4xl');
  
  if (feed) {
    feed.style.minHeight = '300vh';
    feed.style.paddingBottom = '1000px';
    feed.style.webkitOverflowScrolling = 'touch';
  }
  
  if (timeline) {
    timeline.style.minHeight = '300vh';
    timeline.style.paddingBottom = '1000px';
    timeline.style.webkitOverflowScrolling = 'touch';
  }

  // Add test content
  const bodyHeight = document.body.scrollHeight;
  const windowHeight = window.innerHeight;
  
  if (bodyHeight <= windowHeight * 1.5) {
    console.log('📝 Adding test content...');
    
    const testDiv = document.createElement('div');
    testDiv.style.cssText = `
      background: linear-gradient(45deg, #ff6b6b, #4ecdc4);
      color: white;
      padding: 40px 20px;
      margin: 20px;
      border-radius: 20px;
      text-align: center;
      font-size: 24px;
      font-weight: bold;
      box-shadow: 0 8px 25px rgba(0,0,0,0.3);
      min-height: 200px;
    `;
    
    for (let i = 0; i < 20; i++) {
      const clone = testDiv.cloneNode(true);
      clone.innerHTML = `📱 DEVICE TEST ${i + 1}<br>Scroll Test Content<br>Should work on all devices!`;
      document.body.appendChild(clone);
    }
  }

  // Test scroll functionality
  console.log('🧪 Testing scroll functionality...');
  
  const originalScroll = window.pageYOffset;
  window.scrollTo(0, 200);
  
  setTimeout(() => {
    const newScroll = window.pageYOffset;
    const scrollWorking = newScroll > originalScroll;
    
    console.log('📊 Test Results:');
    console.log('   Original scroll:', originalScroll + 'px');
    console.log('   New scroll:', newScroll + 'px');
    console.log('   Scroll working:', scrollWorking ? '✅ YES' : '❌ NO');
    console.log('   Body height:', document.body.scrollHeight + 'px');
    console.log('   Window height:', window.innerHeight + 'px');
    
    if (scrollWorking) {
      console.log('🎉 SUCCESS! Scrolling is working!');
      console.log('📱 Try swiping up and down on your phone!');
    } else {
      console.log('❌ Still not working. This might be a browser limitation.');
      console.log('💡 Try:');
      console.log('   - Refreshing the page');
      console.log('   - Using a different browser (Chrome, Safari, Firefox)');
      console.log('   - Checking if you have any browser extensions blocking touch');
    }
    
    // Reset scroll
    window.scrollTo(0, originalScroll);
  }, 200);

  console.log('');
  console.log('='.repeat(50));
  console.log('✅ Device-specific scroll fix applied!');
})();
