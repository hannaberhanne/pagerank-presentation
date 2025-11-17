const { chromium } = require('playwright');
const fs = require('fs');

async function testSlide() {
  const browser = await chromium.launch({ headless: false }); // Show browser for debugging
  const page = await browser.newPage();
  
  await page.setViewportSize({ width: 960, height: 540 });
  
  const htmlContent = fs.readFileSync('slide1-title.html', 'utf8');
  await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });
  
  await page.waitForSelector('body', { state: 'visible' });
  await page.waitForTimeout(2000); // Wait longer
  
  // Check if content is visible
  const bodyText = await page.textContent('body');
  console.log('Body text:', bodyText);
  
  // Take screenshot
  const screenshot = await page.screenshot({ 
    type: 'png',
    path: 'test-slide1.png'
  });
  
  console.log('Screenshot saved to test-slide1.png');
  console.log('Screenshot size:', screenshot.length, 'bytes');
  
  await browser.close();
}

testSlide().catch(console.error);

