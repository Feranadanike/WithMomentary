// Test Mobile Responsiveness - Console Script
// Copy and paste this entire script in your browser console

(function testMobileResponsiveness() {
  console.log('📱 Testing Mobile Responsiveness');
  console.log('='.repeat(50));

  // Check viewport meta tag
  const viewport = document.querySelector('meta[name="viewport"]');
  if (viewport) {
    console.log('✅ Viewport meta tag found:', viewport.content);
  } else {
    console.log('❌ Viewport meta tag missing!');
  }

  // Check current screen size
  console.log('📏 Current screen dimensions:');
  console.log('   Width:', window.innerWidth + 'px');
  console.log('   Height:', window.innerHeight + 'px');
  console.log('   Device pixel ratio:', window.devicePixelRatio);

  // Check if mobile breakpoints are working
  const isMobile = window.innerWidth <= 768;
  const isSmallMobile = window.innerWidth <= 480;
  
  console.log('📱 Screen type:');
  console.log('   Mobile (≤768px):', isMobile ? '✅ Yes' : '❌ No');
  console.log('   Small mobile (≤480px):', isSmallMobile ? '✅ Yes' : '❌ No');

  // Test modal responsiveness
  console.log('🔍 Testing modal elements...');
  const modals = document.querySelectorAll('[class*="modal"]');
  console.log('   Modals found:', modals.length);

  // Test button sizes
  console.log('🔍 Testing button sizes...');
  const buttons = document.querySelectorAll('button');
  let smallButtons = 0;
  buttons.forEach(btn => {
    const rect = btn.getBoundingClientRect();
    if (rect.height < 44) {
      smallButtons++;
    }
  });
  console.log('   Total buttons:', buttons.length);
  console.log('   Small buttons (<44px):', smallButtons);
  console.log('   Touch-friendly buttons:', buttons.length - smallButtons);

  // Test input sizes
  console.log('🔍 Testing input sizes...');
  const inputs = document.querySelectorAll('input, textarea, select');
  let smallInputs = 0;
  inputs.forEach(input => {
    const rect = input.getBoundingClientRect();
    if (rect.height < 44) {
      smallInputs++;
    }
  });
  console.log('   Total inputs:', inputs.length);
  console.log('   Small inputs (<44px):', smallInputs);
  console.log('   Touch-friendly inputs:', inputs.length - smallInputs);

  // Test text sizes
  console.log('🔍 Testing text sizes...');
  const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
  let smallHeadings = 0;
  headings.forEach(heading => {
    const fontSize = window.getComputedStyle(heading).fontSize;
    const size = parseFloat(fontSize);
    if (size < 16) {
      smallHeadings++;
    }
  });
  console.log('   Total headings:', headings.length);
  console.log('   Small headings (<16px):', smallHeadings);

  // Test for horizontal scroll
  console.log('🔍 Testing for horizontal scroll...');
  const hasHorizontalScroll = document.body.scrollWidth > window.innerWidth;
  console.log('   Body scroll width:', document.body.scrollWidth + 'px');
  console.log('   Window width:', window.innerWidth + 'px');
  console.log('   Horizontal scroll:', hasHorizontalScroll ? '❌ Yes (problem!)' : '✅ No');

  // Recommendations
  console.log('');
  console.log('💡 Mobile Responsiveness Recommendations:');
  
  if (!viewport) {
    console.log('   ❌ Add viewport meta tag to index.html');
  }
  
  if (smallButtons > 0) {
    console.log('   ⚠️  Some buttons are too small for mobile touch');
  }
  
  if (smallInputs > 0) {
    console.log('   ⚠️  Some inputs are too small for mobile touch');
  }
  
  if (smallHeadings > 0) {
    console.log('   ⚠️  Some headings might be too small on mobile');
  }
  
  if (hasHorizontalScroll) {
    console.log('   ❌ Fix horizontal scroll issues');
  }

  console.log('');
  console.log('🎯 To test mobile responsiveness:');
  console.log('   1. Open Chrome DevTools (F12)');
  console.log('   2. Click the device toggle icon');
  console.log('   3. Select a mobile device (iPhone, etc.)');
  console.log('   4. Refresh the page and test functionality');

  console.log('');
  console.log('='.repeat(50));
  console.log('✅ Mobile responsiveness test complete!');
})();
