// Force iPhone Scroll - Copy and paste this in your iPhone's console

(function forceIPhoneScroll() {
  console.log('📱 Forcing iPhone Scroll to Work');
  
  // Remove any event listeners that might be blocking touch
  document.addEventListener('touchstart', function(e) {
    e.stopPropagation();
  }, { passive: false });
  
  document.addEventListener('touchmove', function(e) {
    e.stopPropagation();
  }, { passive: false });
  
  // Force scroll on touch
  let startY = 0;
  let currentY = 0;
  
  document.addEventListener('touchstart', function(e) {
    startY = e.touches[0].clientY;
    console.log('👆 Touch start at:', startY);
  }, { passive: true });
  
  document.addEventListener('touchmove', function(e) {
    currentY = e.touches[0].clientY;
    const deltaY = startY - currentY;
    
    console.log('👆 Touch move, delta:', deltaY);
    
    // Force scroll
    if (Math.abs(deltaY) > 5) {
      window.scrollBy(0, deltaY * 0.5);
    }
  }, { passive: true });
  
  // Add test content to ensure scrolling
  const testContent = document.createElement('div');
  testContent.style.cssText = `
    background: linear-gradient(45deg, #ff6b6b, #4ecdc4);
    color: white;
    padding: 50px 20px;
    margin: 20px;
    border-radius: 15px;
    text-align: center;
    font-size: 24px;
    font-weight: bold;
    min-height: 200px;
  `;
  
  for (let i = 0; i < 10; i++) {
    const clone = testContent.cloneNode(true);
    clone.innerHTML = `📱 FORCE SCROLL TEST ${i + 1}<br>This should scroll on iPhone!`;
    document.body.appendChild(clone);
  }
  
  console.log('✅ Force scroll fix applied!');
  console.log('📱 Try swiping up and down now!');
})();
