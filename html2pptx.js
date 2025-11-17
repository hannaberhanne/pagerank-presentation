const { chromium } = require('playwright');
const PptxGenJS = require('pptxgenjs');
const fs = require('fs');
const path = require('path');

async function convertHtmlToPptx(htmlFile, outputFile) {
  // Read the HTML file
  const htmlContent = fs.readFileSync(htmlFile, 'utf8');
  
  // Launch browser
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  // Set viewport to match slide dimensions (16:9 aspect ratio)
  await page.setViewportSize({ width: 960, height: 540 });
  
  // Load the HTML content
  await page.setContent(htmlContent, { waitUntil: 'networkidle' });
  
  // Wait for styles to be applied
  await page.waitForTimeout(500);
  
  // Take a screenshot of the rendered HTML
  const screenshot = await page.screenshot({ type: 'png' });
  
  // Close browser
  await browser.close();
  
  // Create PowerPoint presentation
  const pptx = new PptxGenJS();
  
  // Set slide dimensions (16:9 aspect ratio)
  pptx.layout = 'LAYOUT_WIDE';
  pptx.defineLayout({ name: 'CUSTOM', width: 10, height: 5.625 });
  pptx.layout = 'CUSTOM';
  
  // Add slide with the screenshot as background
  const slide = pptx.addSlide();
  
  // Add the screenshot as an image covering the entire slide
  slide.addImage({
    data: screenshot,
    x: 0,
    y: 0,
    w: 10,
    h: 5.625,
  });
  
  // Save the presentation
  await pptx.writeFile({ fileName: outputFile });
  console.log(`✅ Presentation saved to ${outputFile}`);
}

// Get command line arguments
const htmlFile = process.argv[2] || 'slide1.html';
const outputFile = process.argv[3] || 'presentation.pptx';

convertHtmlToPptx(htmlFile, outputFile).catch(console.error);

