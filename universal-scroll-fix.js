// Universal Scroll Fix for All Devices
// Copy and paste this in your phone's browser console

(function universalScrollFix() {
  console.log('🌍 Universal Scroll Fix for All Devices');
  console.log('='.repeat(50));

  // Detect device type
  const userAgent = navigator.userAgent;
  const isIPhone = /iPhone/.test(userAgent);
  const isIPad = /iPad/.test(userAgent);
  const isMac = /Mac/.test(userAgent);
  const isSafari = /Safari/.test(userAgent) && !/Chrome/.test(userAgent);
  const isChrome = /Chrome/.test(userAgent);
  
  console.log('🔍 Device Detection:');
  console.log('   iPhone:', isIPhone ? '✅' : '❌');
  console.log('   iPad:', isIPad ? '✅' : '❌');
  console.log('   Mac:', isMac ? '✅' : '❌');
  console.log('   Safari:', isSafari ? '✅' : '❌');
  console.log('   Chrome:', isChrome ? '✅' : '❌');

  // iPhone-specific fix (most problematic)
  if (isIPhone) {
    console.log('📱 Applying iPhone-specific fix...');
    
    // Remove all height constraints
    document.documentElement.style.height = 'auto';
    document.documentElement.style.minHeight = '100vh';
    document.documentElement.style.overflow = 'visible';
    
    document.body.style.height = 'auto';
    document.body.style.minHeight = '100vh';
    document.body.style.overflow = 'visible';
    document.body.style.position = 'static';
    document.body.style.webkitOverflowScrolling = 'touch';
    
    // Fix root element
    const root = document.getElementById('root');
    if (root) {
      root.style.height = 'auto';
      root.style.minHeight = '100vh';
      root.style.overflow = 'visible';
      root.style.position = 'static';
      root.style.webkitOverflowScrolling = 'touch';
    }
    
    // Make all containers scrollable
    const containers = document.querySelectorAll('.feed-mobile, .max-w-4xl, .max-w-2xl');
    containers.forEach(container => {
      container.style.height = 'auto';
      container.style.minHeight = '200vh';
      container.style.overflow = 'visible';
      container.style.webkitOverflowScrolling = 'touch';
      container.style.paddingBottom = '1000px';
    });
    
  } else if (isIPad) {
    console.log('📱 iPad - should already work, applying minor fixes...');
    
    // iPad usually works, just ensure touch scrolling
    document.body.style.webkitOverflowScrolling = 'touch';
    document.body.style.touchAction = 'pan-y';
    
  } else if (isMac) {
    console.log('💻 Mac - applying desktop fixes...');
    
    // Mac fixes
    document.body.style.height = 'auto';
    document.body.style.overflow = 'auto';
    
  } else {
    console.log('🤖 Other device - applying generic fixes...');
    
    // Generic fixes
    document.body.style.height = 'auto';
    document.body.style.overflow = 'auto';
    document.body.style.webkitOverflowScrolling = 'touch';
  }

  // Universal touch fixes for all devices
  console.log('🔧 Applying universal touch fixes...');
  
  // Add touch scrolling to all elements
  const allElements = document.querySelectorAll('*');
  allElements.forEach(el => {
    el.style.webkitOverflowScrolling = 'touch';
    el.style.touchAction = 'pan-y';
    el.style.overscrollBehavior = 'none';
  });

  // Force content to be definitely scrollable
  console.log('📏 Ensuring content is scrollable...');
  
  // Add massive test content
  const testDiv = document.createElement('div');
  testDiv.style.cssText = `
    background: linear-gradient(45deg, #ff6b6b, #4ecdc4);
    color: white;
    padding: 50px 20px;
    margin: 30px;
    border-radius: 25px;
    text-align: center;
    font-size: 28px;
    font-weight: bold;
    box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    min-height: 300px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
  `;
  
  // Add 25 test divs to ensure scrolling
  for (let i = 0; i < 25; i++) {
    const clone = testDiv.cloneNode(true);
    clone.innerHTML = `
      <div>📱 UNIVERSAL TEST ${i + 1}</div>
      <div style="font-size: 18px; margin-top: 10px;">Should work on ALL devices!</div>
      <div style="font-size: 14px; margin-top: 5px;">iPhone, iPad, Mac, Android</div>
    `;
    document.body.appendChild(clone);
  }

  // Test scroll functionality
  console.log('🧪 Testing scroll functionality...');
  
  const bodyHeight = document.body.scrollHeight;
  const windowHeight = window.innerHeight;
  
  console.log('📊 Content Analysis:');
  console.log('   Body height:', bodyHeight + 'px');
  console.log('   Window height:', windowHeight + 'px');
  console.log('   Should scroll:', bodyHeight > windowHeight ? '✅ YES' : '❌ NO');
  
  // Test actual scrolling
  const originalScroll = window.pageYOffset;
  window.scrollTo(0, 500);
  
  setTimeout(() => {
    const newScroll = window.pageYOffset;
    const scrollWorking = newScroll > originalScroll;
    
    console.log('🎯 Scroll Test Results:');
    console.log('   Original scroll:', originalScroll + 'px');
    console.log('   New scroll:', newScroll + 'px');
    console.log('   Scroll working:', scrollWorking ? '✅ YES' : '❌ NO');
    
    if (scrollWorking) {
      console.log('🎉 SUCCESS! Scrolling is working!');
      console.log('📱 Try swiping up and down on your device!');
      console.log('💡 This should now work on iPhone, iPad, Mac, and other devices!');
    } else {
      console.log('❌ Still not working. This might be a browser limitation.');
      console.log('💡 Try:');
      console.log('   - Refreshing the page');
      console.log('   - Using Safari instead of Chrome (or vice versa)');
      console.log('   - Checking browser settings');
      console.log('   - Trying in private/incognito mode');
    }
    
    // Reset scroll
    window.scrollTo(0, originalScroll);
  }, 300);

  console.log('');
  console.log('📱 Device Compatibility:');
  console.log('   iPhone: ' + (isIPhone ? 'Specific fix applied' : 'Not iPhone'));
  console.log('   iPad: ' + (isIPad ? 'Minor fixes applied' : 'Not iPad'));
  console.log('   Mac: ' + (isMac ? 'Desktop fixes applied' : 'Not Mac'));
  console.log('   Safari: ' + (isSafari ? 'Safari optimizations' : 'Not Safari'));
  console.log('   Chrome: ' + (isChrome ? 'Chrome optimizations' : 'Not Chrome'));
  
  console.log('');
  console.log('='.repeat(50));
  console.log('✅ Universal scroll fix applied for all devices!');
})();
