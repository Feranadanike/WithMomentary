// Comprehensive Mobile Scrolling Test
// Copy and paste this entire script in your phone's browser console

(function testMobileScrolling() {
  console.log('📱 Mobile Scrolling Test');
  console.log('='.repeat(50));

  // Apply comprehensive mobile scrolling fixes
  const applyMobileFixes = () => {
    // Fix HTML and body
    document.documentElement.style.cssText = `
      height: auto !important;
      min-height: 100% !important;
      overflow-x: hidden !important;
      overflow-y: auto !important;
      -webkit-overflow-scrolling: touch !important;
      touch-action: pan-y !important;
    `;
    
    document.body.style.cssText = `
      height: auto !important;
      min-height: 100% !important;
      overflow-x: hidden !important;
      overflow-y: auto !important;
      -webkit-overflow-scrolling: touch !important;
      touch-action: pan-y !important;
    `;
    
    // Fix root element
    const root = document.getElementById('root');
    if (root) {
      root.style.cssText = `
        min-height: 100vh !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch !important;
        touch-action: pan-y !important;
      `;
    }
    
    // Fix all divs and containers
    const allDivs = document.querySelectorAll('div');
    allDivs.forEach(div => {
      const computedStyle = window.getComputedStyle(div);
      if (computedStyle.overflowY === 'auto' || computedStyle.overflowY === 'scroll' || 
          computedStyle.height === '100vh' || computedStyle.minHeight === '100vh') {
        div.style.webkitOverflowScrolling = 'touch';
        div.style.touchAction = 'pan-y';
      }
    });
    
    console.log('✅ Applied comprehensive mobile scrolling fixes');
  };

  // Test scrolling functionality
  const testScrolling = () => {
    const body = document.body;
    const root = document.getElementById('root');
    
    console.log('📏 Scrolling Test Results:');
    console.log('   Body scrollHeight:', body.scrollHeight + 'px');
    console.log('   Body clientHeight:', body.clientHeight + 'px');
    console.log('   Window innerHeight:', window.innerHeight + 'px');
    console.log('   Root scrollHeight:', root ? root.scrollHeight + 'px' : 'N/A');
    console.log('   Root clientHeight:', root ? root.clientHeight + 'px' : 'N/A');
    
    const isBodyScrollable = body.scrollHeight > body.clientHeight;
    const isRootScrollable = root ? root.scrollHeight > root.clientHeight : false;
    
    console.log('   Body scrollable:', isBodyScrollable ? '✅ Yes' : '❌ No');
    console.log('   Root scrollable:', isRootScrollable ? '✅ Yes' : '❌ No');
    
    // Test actual scrolling
    console.log('🧪 Testing scroll behavior...');
    
    // Try to scroll programmatically
    const originalScrollTop = window.pageYOffset;
    window.scrollTo(0, 100);
    
    setTimeout(() => {
      const newScrollTop = window.pageYOffset;
      console.log('   Programmatic scroll test:', 
        newScrollTop > originalScrollTop ? '✅ Working' : '❌ Failed');
      
      // Reset scroll position
      window.scrollTo(0, originalScrollTop);
    }, 100);
  };

  // Add touch event listeners for debugging
  const addTouchListeners = () => {
    let touchStartY = 0;
    let touchEndY = 0;
    let touchMoved = false;
    
    document.addEventListener('touchstart', (e) => {
      touchStartY = e.touches[0].clientY;
      touchMoved = false;
      console.log('👆 Touch start at Y:', touchStartY);
    }, { passive: true });
    
    document.addEventListener('touchmove', (e) => {
      touchMoved = true;
      const currentY = e.touches[0].clientY;
      const deltaY = touchStartY - currentY;
      console.log('👆 Touch move - Delta Y:', deltaY);
    }, { passive: true });
    
    document.addEventListener('touchend', (e) => {
      touchEndY = e.changedTouches[0].clientY;
      const deltaY = touchStartY - touchEndY;
      
      console.log('👆 Touch end at Y:', touchEndY);
      console.log('👆 Total delta Y:', deltaY);
      console.log('👆 Touch moved:', touchMoved ? 'Yes' : 'No');
      
      if (Math.abs(deltaY) > 10 && touchMoved) {
        console.log('📱 Touch scroll detected! ✅');
      } else {
        console.log('📱 No significant scroll detected ❌');
      }
    }, { passive: true });
    
    console.log('✅ Touch event listeners added');
  };

  // Create visual scroll indicator
  const createScrollIndicator = () => {
    const indicator = document.createElement('div');
    indicator.id = 'scroll-indicator';
    indicator.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      background: linear-gradient(45deg, #4CAF50, #45a049);
      color: white;
      padding: 8px 12px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: bold;
      z-index: 9999;
      pointer-events: none;
      box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      transition: all 0.3s ease;
    `;
    indicator.textContent = '📱 Touch Scroll Active';
    document.body.appendChild(indicator);
    
    // Update indicator based on scroll position
    let lastScrollY = window.pageYOffset;
    const updateIndicator = () => {
      const currentScrollY = window.pageYOffset;
      if (currentScrollY !== lastScrollY) {
        indicator.style.background = 'linear-gradient(45deg, #2196F3, #1976D2)';
        indicator.textContent = `📱 Scrolling: ${Math.round(currentScrollY)}px`;
        lastScrollY = currentScrollY;
      }
      requestAnimationFrame(updateIndicator);
    };
    updateIndicator();
    
    // Remove indicator after 10 seconds
    setTimeout(() => {
      if (indicator.parentNode) {
        indicator.style.opacity = '0';
        setTimeout(() => {
          if (indicator.parentNode) {
            indicator.parentNode.removeChild(indicator);
          }
        }, 300);
      }
    }, 10000);
  };

  // Run all tests
  console.log('🚀 Starting mobile scrolling test...');
  
  applyMobileFixes();
  testScrolling();
  addTouchListeners();
  createScrollIndicator();
  
  console.log('');
  console.log('📱 Mobile Scrolling Test Complete!');
  console.log('');
  console.log('🧪 Test Instructions:');
  console.log('   1. Try swiping up and down on the screen');
  console.log('   2. Check if the scroll indicator changes color');
  console.log('   3. Try scrolling in different areas of the app');
  console.log('   4. Test both the feed and timeline sections');
  console.log('');
  console.log('💡 If scrolling still doesn\'t work:');
  console.log('   - Try refreshing the page');
  console.log('   - Check if you have any browser extensions blocking touch');
  console.log('   - Try in a different browser (Chrome, Safari)');
  console.log('   - Make sure you\'re not in a modal or overlay');
  
  console.log('');
  console.log('='.repeat(50));
  console.log('✅ Test complete! Try scrolling now!');
})();
