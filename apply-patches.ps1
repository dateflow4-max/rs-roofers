# Apply CSS and JS patches to fix all homepage issues

Write-Host "=== Applying Homepage Fixes ===" -ForegroundColor Cyan

# 1. Apply CSS patches
Write-Host "`n[1/3] Applying CSS patches..." -ForegroundColor Yellow
$css = Get-Content "styles.css" -Raw -Encoding UTF8
$patches = Get-Content "css-patches.css" -Raw -Encoding UTF8

# Replace services section
$css = $css -replace '(?s)/\* =+ SERVICES.*?(?=/\* =+\s+HOW IT WORKS)', ($patches -replace '(?s)^.*?(/\* =+ SERVICES.*?(?=/\* =+\s+HOW IT WORKS))', '$1')

# Replace how section  
$css = $css -replace '(?s)/\* =+ HOW IT WORKS.*?(?=/\* =+\s+REVIEWS)', ($patches -replace '(?s).*?(/\* =+ HOW IT WORKS.*?(?=/\* =+\s+REVIEWS)).*?(?=/\* =+\s+FAQ)', '$1')

# Replace reviews section
$css = $css -replace '(?s)/\* =+ REVIEWS.*?(?=/\* =+\s+FAQ)', ($patches -replace '(?s).*?(/\* =+ REVIEWS.*?(?=/\* =+\s+FAQ))', '$1')

# Replace FAQ section
$css = $css -replace '(?s)(\.faq-item\{[^}]+\}.*?\.faq-a p\{[^}]+\})', ($patches -replace '(?s).*(/\* =+ FAQ.*)', '$1' | Select-String -Pattern '\.faq-item\{.*?\.faq-a p\{[^}]+\}' -AllMatches | ForEach-Object { $_.Matches[0].Value })

Set-Content "styles.css" -Value $css -Encoding UTF8 -NoNewline
Write-Host "   ✓ CSS patches applied" -ForegroundColor Green

# 2. Apply JS patches
Write-Host "`n[2/3] Applying JS patches..." -ForegroundColor Yellow
$js = Get-Content "script.js" -Raw -Encoding UTF8

# Remove old services code and replace with new scroll-lock version
$js = $js -replace '(?s)/\* =+ SERVICES.*?(?=\s+/\* =+)', (Get-Content "js-patches.js" -Raw -Encoding UTF8 | Select-String -Pattern '(?s)/\* =+ SERVICES.*?(?=\s+/\* Service card videos)' -AllMatches | ForEach-Object { $_.Matches[0].Value })

# Replace service videos section
$js = $js -replace '(?s)\(function svcVideos\(\).*?\}\)\(\);', (Get-Content "js-patches.js" -Raw | Select-String -Pattern '(?s)/\* Service card videos.*?\}\)\(\);' -AllMatches | ForEach-Object { $_.Matches[0].Value })

# Replace how-steps init
$js = $js -replace '(?s)\(function howStepsInit\(\).*?\}\)\(\);', (Get-Content "js-patches.js" -Raw | Select-String -Pattern '(?s)/\* =+ HOW IT WORKS.*?\}\)\(\);' -AllMatches | ForEach-Object { $_.Matches[0].Value })

# Replace reviews marquee
$js = $js -replace '(?s)\(function reviewMarquee\(\).*?\}\)\(\)', (Get-Content "js-patches.js" -Raw | Select-String -Pattern '(?s)/\* =+ REVIEWS.*?\}\)\(\)' -AllMatches | ForEach-Object { $_.Matches[0].Value })

Set-Content "script.js" -Value $js -Encoding UTF8 -NoNewline
Write-Host "   ✓ JS patches applied" -ForegroundColor Green

# 3. Commit and push
Write-Host "`n[3/3] Committing changes..." -ForegroundColor Yellow
git add styles.css script.js
git commit -m "Fix all homepage: services horizontal scroll-lock, how-section vertical line animation, reviews seamless loop, FAQ hover"
git push
Write-Host "   ✓ Changes committed and pushed" -ForegroundColor Green

Write-Host "`n=== All Fixes Applied Successfully! ===" -ForegroundColor Green
Write-Host "Restart local server and hard-refresh browser (Ctrl+Shift+R)" -ForegroundColor Cyan
