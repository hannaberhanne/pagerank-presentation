const { chromium } = require('playwright');
const PptxGenJS = require('pptxgenjs');
const fs = require('fs');
const path = require('path');

// Keep browser instance open for efficiency
let browser = null;

async function getBrowser() {
  if (!browser) {
    browser = await chromium.launch();
  }
  return browser;
}

async function convertHtmlToSlide(htmlFile, pptx, presenterNotes = null) {
  // Read the HTML file
  const htmlContent = fs.readFileSync(htmlFile, 'utf8');
  
  // Get or create browser
  const browserInstance = await getBrowser();
  const page = await browserInstance.newPage();
  
  // Set viewport to match slide dimensions (16:9 aspect ratio)
  await page.setViewportSize({ width: 960, height: 540 });
  
  // Load the HTML content
  await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });
  
  // Wait for body to be visible and content to render
  await page.waitForSelector('body', { state: 'visible' });
  
  // Wait for any styles/fonts to load
  await page.waitForTimeout(1000);
  
  // Ensure the page is fully rendered
  await page.evaluate(() => {
    return new Promise((resolve) => {
      if (document.readyState === 'complete') {
        resolve();
      } else {
        window.addEventListener('load', resolve);
      }
    });
  });
  
  // Take a screenshot of the rendered HTML
  const screenshot = await page.screenshot({ 
    type: 'png',
    fullPage: false,
    clip: { x: 0, y: 0, width: 960, height: 540 }
  });
  
  // Close page (but keep browser open)
  await page.close();
  
  // Save screenshot to temp file (PptxGenJS works better with file paths)
  const tempFile = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}.png`;
  fs.writeFileSync(tempFile, screenshot);
  
  // Track temp files for cleanup later
  if (!global.tempFiles) global.tempFiles = [];
  global.tempFiles.push(tempFile);
  
  // Add slide with the screenshot as background
  const slide = pptx.addSlide();
  
  // Add the screenshot as an image covering the entire slide
  slide.addImage({
    path: tempFile,
    x: 0,
    y: 0,
    w: 10,
    h: 5.625,
  });
  
  // Add presenter notes if provided
  if (presenterNotes) {
    slide.addNotes(presenterNotes);
  }
  
  return slide;
}

async function closeBrowser() {
  if (browser) {
    await browser.close();
    browser = null;
  }
}

async function createPresentation() {
  const pptx = new PptxGenJS();
  
  // Set slide dimensions (16:9 aspect ratio)
  pptx.layout = 'LAYOUT_WIDE';
  pptx.defineLayout({ name: 'CUSTOM', width: 10, height: 5.625 });
  pptx.layout = 'CUSTOM';
  
  pptx.author = 'Linear Algebra Group';
  pptx.title = 'PageRank Algorithm';
  
  console.log('Creating presentation...');
  
  // Slide 1: Title
  console.log('Processing slide 1: Title...');
  await convertHtmlToSlide('slide1-title.html', pptx, 
    'Welcome to our presentation on PageRank. We\'ll explore how Google uses linear algebra to rank web pages.'
  );
  
  // Slide 2: Background & History
  console.log('Processing slide 2: Background & History...');
  await convertHtmlToSlide('slide2-history.html', pptx,
    'PageRank was developed by Larry Page and Sergey Brin in 1996 as part of their research at Stanford. The key insight was treating links as votes of importance.'
  );
  
  // Slide 3: What is PageRank
  console.log('Processing slide 3: What is PageRank...');
  await convertHtmlToSlide('slide3-what-is.html', pptx,
    'PageRank scores pages based on link structure. Links from important pages carry more weight, and pages linking to many others dilute their voting power.'
  );
  
  // Slide 4: Markov Chains
  console.log('Processing slide 4: Markov Chains...');
  await convertHtmlToSlide('slide4-markov.html', pptx,
    'Mathematically, PageRank uses the random surfer model. A transition matrix M represents link probabilities, and PageRank is the steady-state eigenvector.'
  );
  
  // Slide 5: Algorithm
  console.log('Processing slide 5: Algorithm...');
  await convertHtmlToSlide('slide5-algorithm.html', pptx,
    'The damping factor d (typically 0.85) models a surfer who occasionally jumps to random pages. This ensures the matrix has a unique dominant eigenvector.'
  );
  
  // Slide 6: Example Setup
  console.log('Processing slide 6: Example Setup...');
  await convertHtmlToSlide('slide6-example-setup.html', pptx,
    'Here\'s our example network with 6 pages. Notice page F has no outgoing links - it\'s a sink node that we\'ll handle with the damping factor.'
  );
  
  // Slide 7: Transition Matrix
  console.log('Processing slide 7: Transition Matrix...');
  await convertHtmlToSlide('slide7-transition-matrix.html', pptx,
    'We build the transition matrix by dividing 1 by the number of outgoing links. Column F is all zeros because F has no outlinks.'
  );
  
  // Slide 8: Google Matrix
  console.log('Processing slide 8: Google Matrix...');
  await convertHtmlToSlide('slide8-google-matrix.html', pptx,
    'The Google matrix G combines the transition matrix with the teleportation term. Every entry gets at least 0.025, ensuring the matrix is fully connected.'
  );
  
  // Slide 9: Iteration
  console.log('Processing slide 9: Iteration...');
  await convertHtmlToSlide('slide9-iteration.html', pptx,
    'We use the power method, iterating r(k+1) = G times r(k). Starting with equal probabilities, we multiply by G repeatedly until convergence.'
  );
  
  // Slide 10: Results with Chart
  console.log('Processing slide 10: Results...');
  // For slide 10, we'll create it manually to add the chart
  const slide10 = pptx.addSlide();
  
  // Read and render the HTML for the right side (table)
  const htmlContent = fs.readFileSync('slide10-results.html', 'utf8');
  const browserInstance = await getBrowser();
  const page = await browserInstance.newPage();
  await page.setViewportSize({ width: 960, height: 540 });
  await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('body', { state: 'visible' });
  await page.waitForTimeout(1000);
  await page.evaluate(() => {
    return new Promise((resolve) => {
      if (document.readyState === 'complete') {
        resolve();
      } else {
        window.addEventListener('load', resolve);
      }
    });
  });
  
  // Take screenshot of just the right side (table area)
  // We'll position it on the right side of the slide
  const screenshot = await page.screenshot({ 
    type: 'png',
    fullPage: false,
    clip: { x: 0, y: 0, width: 960, height: 540 }
  });
  await page.close();
  
  // Save screenshot to temp file
  const tempFile10 = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}.png`;
  fs.writeFileSync(tempFile10, screenshot);
  
  // Track temp files for cleanup later
  if (!global.tempFiles) global.tempFiles = [];
  global.tempFiles.push(tempFile10);
  
  // Add the screenshot on the right side
  slide10.addImage({
    path: tempFile10,
    x: 5.5,
    y: 0,
    w: 4.5,
    h: 5.625,
  });
  
  // Add title
  slide10.addText('Computation Results', {
    x: 0.5,
    y: 0.2,
    w: 4,
    h: 0.5,
    fontSize: 36,
    color: '4285F4',
    bold: true,
    fontFace: 'Arial'
  });
  
  // Add convergence chart on the left side
  slide10.addChart('line', [
    {
      name: 'Page A',
      labels: ['0', '5', '10', '15', '20'],
      values: [0.167, 0.053, 0.053, 0.053, 0.053]
    },
    {
      name: 'Page B',
      labels: ['0', '5', '10', '15', '20'],
      values: [0.167, 0.053, 0.053, 0.053, 0.053]
    },
    {
      name: 'Page C',
      labels: ['0', '5', '10', '15', '20'],
      values: [0.167, 0.279, 0.284, 0.285, 0.285]
    },
    {
      name: 'Page D',
      labels: ['0', '5', '10', '15', '20'],
      values: [0.167, 0.112, 0.107, 0.107, 0.107]
    },
    {
      name: 'Page E',
      labels: ['0', '5', '10', '15', '20'],
      values: [0.167, 0.134, 0.134, 0.134, 0.134]
    },
    {
      name: 'Page F',
      labels: ['0', '5', '10', '15', '20'],
      values: [0.167, 0.369, 0.369, 0.369, 0.369]
    }
  ], {
    x: 0.5,
    y: 1,
    w: 4.5,
    h: 3.5,
    showLegend: true,
    legendPos: 'r',
    showTitle: true,
    title: 'Convergence Over Iterations',
    showCatAxisTitle: true,
    catAxisTitle: 'Iteration',
    showValAxisTitle: true,
    valAxisTitle: 'PageRank Score',
    valAxisMinVal: 0,
    valAxisMaxVal: 0.4,
    chartColors: ['EA4335', 'FBBC04', '34A853', '4285F4', '9C27B0', 'FF6D00'],
    lineSize: 3
  });
  
  // Add presenter notes
  slide10.addNotes('After 20 iterations, the values stabilize. Page F ranks highest at 0.369, followed by C at 0.285. This makes sense given the link structure.');
  
  // Slide 11: Interpretation
  console.log('Processing slide 11: Interpretation...');
  await convertHtmlToSlide('slide11-interpretation.html', pptx,
    'Let\'s interpret these results. F ranks highest because it receives links from C, D, and E. The damping factor ensures even unlinked pages get some rank.'
  );
  
  // Slide 12: References
  console.log('Processing slide 12: References...');
  await convertHtmlToSlide('slide12-references.html', pptx,
    'Here are our three scholarly references. The original PageRank paper, a comprehensive book on the algorithm, and a recent SIAM review on modern applications.'
  );
  
  // Close browser
  await closeBrowser();
  
  // Save the presentation
  const outputFile = 'PageRank-Presentation.pptx';
  await pptx.writeFile({ fileName: outputFile });
  console.log(`✅ Presentation created: ${outputFile}`);
  
  // Clean up temp files AFTER the presentation is written
  if (global.tempFiles) {
    global.tempFiles.forEach(f => {
      try {
        if (fs.existsSync(f)) {
          fs.unlinkSync(f);
        }
      } catch (e) {
        // Ignore cleanup errors
      }
    });
    global.tempFiles = [];
  }
}

createPresentation().catch(async (error) => {
  console.error('Error creating presentation:', error);
  await closeBrowser();
  process.exit(1);
});

