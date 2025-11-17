# Push to GitHub Instructions

## After creating the repository on GitHub:

1. Add the remote repository:
```bash
git remote add origin https://github.com/YOUR_USERNAME/pagerank-presentation.git
```

2. Rename branch to main (if needed):
```bash
git branch -M main
```

3. Push to GitHub:
```bash
git push -u origin main
```

## Alternative: Using SSH (if you have SSH keys set up)

```bash
git remote add origin git@github.com:YOUR_USERNAME/pagerank-presentation.git
git branch -M main
git push -u origin main
```

## What's included in this repository:

- All 12 HTML slide files
- `generate-presentation.js` - Main conversion script
- `package.json` - Dependencies (pptxgenjs, playwright)
- `README.md` - Project documentation
- `.gitignore` - Excludes node_modules and generated .pptx files

