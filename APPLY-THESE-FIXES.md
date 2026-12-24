# Critical Fixes to Apply

## PROBLEM SUMMARY
User reports NOTHING was fixed. Requirements:
1. Services section: SCROLL-LOCK (can't scroll down, only sideways) until all cards revealed
2. How-section: VERTICAL animated line, fade-in text, numbers appear as line reaches each step, NO BLACK SPACE
3. Reviews: NARROWER cards, seamless infinite loop
4. FAQ: hover zoom + lift effect

## FILES CHANGED
- index.html: Added chimney video ✓, hidden arrow buttons ✓, need to add how-section structure
- styles.css: Need comprehensive CSS rewrites
- script.js: Need new scroll-lock logic + line animation

## NEXT STEPS
Due to file encoding issues with automated replacement, I need to:
1. Create complete new CSS for affected sections
2. Create complete new JS for affected sections  
3. Manually apply or use fs_write to replace entire files

Proceeding with comprehensive rewrites now...
