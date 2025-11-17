# PageRank Presentation Generator

This project converts HTML slides into a PowerPoint presentation using Playwright and PptxGenJS.

## Setup

The required packages are already installed locally:
- `pptxgenjs` - For creating PowerPoint presentations
- `playwright` - For rendering HTML and taking screenshots

## Usage

To generate the PowerPoint presentation from your HTML slides:

```bash
node generate-presentation.js
```

This will:
1. Render each HTML slide using Playwright
2. Take screenshots of the rendered slides
3. Create a PowerPoint presentation with all slides
4. Add presenter notes to each slide
5. Generate a convergence chart for slide 10

The output file will be: `PageRank-Presentation.pptx`

## Slide Files

The script processes the following HTML slide files:
- `slide1-title.html` - Title slide
- `slide2-history.html` - Background & History
- `slide3-what-is.html` - What is PageRank
- `slide4-markov.html` - The Mathematics: Markov Chains
- `slide5-algorithm.html` - The PageRank Formula
- `slide6-example-setup.html` - Worked Example: Network Setup
- `slide7-transition-matrix.html` - Building the Transition Matrix
- `slide8-google-matrix.html` - Creating the Google Matrix
- `slide9-iteration.html` - Iterative Solution
- `slide10-results.html` - Computation Results (with chart)
- `slide11-interpretation.html` - Interpreting the Results
- `slide12-references.html` - References

## Notes

- The script uses a single browser instance for efficiency
- Each slide is rendered at 960x540 pixels (16:9 aspect ratio)
- Slide 10 includes a custom chart showing convergence over iterations
- All slides include presenter notes

