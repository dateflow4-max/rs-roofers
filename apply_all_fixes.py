#!/usr/bin/env python3
"""
Apply all homepage fixes: services horizontal scroll-lock, 
how-section vertical line animation, reviews seamless loop, FAQ hover
"""
import re

def apply_css_fixes():
    """Apply all CSS patches"""
    with open('styles.css', 'r', encoding='utf-8') as f:
        css = f.read()
    
    # 1. Services section - add scroll-lock styles
    services_css = '''/* ==========================================================================
   SERVICES — Horizontal scroll-lock (page stops, only sideways scroll)
   ========================================================================== */
.services{position:relative;min-height:100vh}
.services-sticky{padding:clamp(60px,10vh,88px) clamp(20px,6vw,88px) clamp(52px,8vh,72px)}
.services-head{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:24px}
.services h2{font-size:clamp(28px,3.4vw,48px);line-height:1.03}
.svc-arrows{display:none !important}
.track{display:flex;gap:16px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scroll-behavior:smooth;-webkit-overflow-scrolling:touch;scrollbar-width:none;padding-bottom:12px}
.track::-webkit-scrollbar{display:none}
.card{flex:0 0 clamp(300px,34vw,440px);scroll-snap-align:start;background:#fff;border:1px solid var(--rule);border-radius:20px;overflow:hidden;position:relative;height:clamp(400px,44vh,540px);display:flex;flex-direction:column;transition:transform .4s var(--out),box-shadow .4s}
.card:hover{transform:translateY(-6px);box-shadow:0 18px 50px rgba(29,26,28,.15)}
.card video,.card img{width:100%;height:62%;object-fit:cover;flex:none}
.card video{position:absolute;top:0;left:0;opacity:0;transition:opacity .6s}
.card video.ready{opacity:1}
.card .meta{padding:20px 22px 24px;flex:1;display:flex;flex-direction:column}
.card h3{font-size:22px;line-height:1.08;margin-bottom:8px}
.card p{font-size:13.5px;line-height:1.52;color:rgba(29,26,28,.66);flex:1}
.services-bar{height:3px;background:rgba(29,26,28,.09);border-radius:3px;margin-top:18px;overflow:hidden}
.services-bar span{display:block;height:100%;background:var(--fire);border-radius:3px;width:14%;transition:width .2s}'''
    
    css = re.sub(r'/\* =+ SERVICES.*?(?=/\* =+\s+HOW)', services_css + '\n\n', css, flags=re.DOTALL)
    
    # 2. How-section - vertical line animation
    how_css = '''/* ==========================================================================
   HOW IT WORKS — Vertical animated line, fade-in text, numbers appear
   ========================================================================== */
.how{background:#151214;color:#fff;border-top:1px solid rgba(255,255,255,.07);position:relative;padding:clamp(52px,9vh,96px) 0}
.how-sticky{max-width:1240px;margin:0 auto;padding:0 clamp(20px,6vw,88px)}
.how-head{max-width:70ch;margin-bottom:clamp(48px,8vh,80px)}
.how h2{font-size:clamp(30px,3.8vw,50px);line-height:1.02;margin-bottom:16px}
.how-lead{max-width:64ch;color:rgba(255,255,255,.64);font-size:14.5px;line-height:1.68;font-weight:500}
.how-track{position:relative;display:flex;flex-direction:column;gap:clamp(48px,7vh,72px);padding-left:52px}
.how-line{position:absolute;left:19px;top:20px;width:4px;height:calc(100% - 40px);pointer-events:none;z-index:1}
.how-step{position:relative;display:flex;gap:32px;align-items:flex-start}
.how-step .dot{position:absolute;left:-52px;top:0;width:40px;height:40px;border-radius:50%;background:#151214;border:2px solid rgba(255,178,122,.35);display:grid;place-items:center;font-family:var(--serif);font-size:19px;color:rgba(255,178,122,.35);font-weight:600;z-index:2;opacity:0;transform:scale(0.6);transition:all .5s var(--out)}
.how-step.lit .dot,.how-step.done .dot{opacity:1;transform:scale(1);border-color:#ffb27a;color:#ffb27a;box-shadow:0 0 0 9px rgba(255,178,122,.14)}
.how-step.done .dot{background:rgba(255,178,122,.22)}
.how-content{flex:1}
.how-content h3{font-size:clamp(21px,2.3vw,28px);line-height:1.1;margin-bottom:10px;color:rgba(255,255,255,.38);opacity:0;transform:translateY(14px);transition:all .6s var(--out) .08s}
.how-content p{font-size:14.5px;line-height:1.68;color:rgba(255,255,255,.33);max-width:54ch;font-weight:500;opacity:0;transform:translateY(14px);transition:all .6s var(--out) .18s}
.how-step.lit .how-content h3,.how-step.done .how-content h3{color:#fff;opacity:1;transform:none}
.how-step.lit .how-content p,.how-step.done .how-content p{color:rgba(255,255,255,.7);opacity:1;transform:none}
.emergency{margin-top:56px;background:#ffb27a;color:var(--ink);border-radius:19px;padding:22px 24px;display:flex;align-items:center;justify-content:space-between;gap:26px;flex-wrap:wrap}
.emergency h3{font-size:23px;line-height:1.1;margin-bottom:7px}
.emergency p{font-size:13.5px;line-height:1.62;max-width:70ch;font-weight:600;color:rgba(29,26,28,.79)}'''
    
    css = re.sub(r'/\* =+ HOW IT WORKS.*?(?=/\* =+\s+REVIEWS)', how_css + '\n\n', css, flags=re.DOTALL)
    
    # 3. Reviews - narrower cards + seamless loop
    reviews_css = '''/* ==========================================================================
   REVIEWS — Narrower rectangular cards, seamless infinite marquee
   ========================================================================== */
.reviews{padding:76px 0 68px;background:var(--paper);overflow:hidden}
.reviews-head{display:flex;justify-content:space-between;align-items:flex-end;gap:30px;margin-bottom:24px;padding:0 clamp(20px,6vw,88px)}
.reviews h2{font-size:clamp(27px,3.2vw,44px);line-height:1.04}
.review-marquee{position:relative;width:100%;overflow:hidden}
.review-track{display:flex;gap:16px;animation:marqueeScroll 40s linear infinite;will-change:transform}
.review-track:hover{animation-play-state:paused}
@keyframes marqueeScroll{0%{transform:translateX(0)}100%{transform:translateX(calc(-25% - 4px))}}
.review-card{flex:0 0 260px;background:#fff;border:1px solid var(--rule);border-radius:14px;padding:17px 18px;transition:transform .36s var(--out),box-shadow .36s}
.review-card:hover{transform:translateY(-5px);box-shadow:0 14px 36px rgba(29,26,28,.12)}
.review-card header{display:flex;align-items:center;gap:11px;margin-bottom:11px}
.review-card img{width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none}
.review-card header b{font-size:14px;line-height:1.2}
.review-card header small{font-size:11.5px;color:rgba(29,26,28,.53);font-weight:600;margin-top:2px}
.review-card .stars{color:#FFC107;font-size:16px;line-height:1;margin-bottom:10px}
.review-card .quote{font-size:13px;line-height:1.56;color:rgba(29,26,28,.73)}'''
    
    css = re.sub(r'/\* =+ REVIEWS.*?(?=/\* =+\s+FAQ)', reviews_css + '\n\n', css, flags=re.DOTALL)
    
    # 4. FAQ - hover zoom + lift
    faq_css = '''.faq-item{background:#fff;border:1px solid var(--rule);border-radius:16px;overflow:hidden;transition:transform .36s var(--out),box-shadow .36s var(--out),border-color .36s}
.faq-item:hover{transform:translateY(-5px) scale(1.01);box-shadow:0 15px 38px rgba(29,26,28,.12);border-color:rgba(233,78,27,.22)}'''
    
    css = re.sub(r'\.faq-item\{[^}]+\}', faq_css, css, count=1)
    
    with open('styles.css', 'w', encoding='utf-8') as f:
        f.write(css)
    print("✓ CSS fixes applied")

def apply_js_fixes():
    """Apply all JavaScript patches"""
    with open('script.js', 'r', encoding='utf-8') as f:
        js = f.read()
    
    # 1. Services horizontal scroll-lock
    services_js = '''  /* ==========================================================================
     SERVICES — Horizontal scroll-lock: page stops, only sideways scroll
     ========================================================================== */
  const svcSec = $("#services"), track = $("#serviceTrack"), svcFill = $("#servicesBarFill");
  let svcLocked = false;
  
  function updateServices() {
    if (!svcSec || !track) return;
    const rect = svcSec.getBoundingClientRect();
    const shouldLock = rect.top <= 0 && rect.bottom > window.innerHeight;
    
    if (shouldLock && !svcLocked) {
      svcLocked = true;
      document.body.style.overflow = "hidden";
    } else if (!shouldLock && svcLocked) {
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft >= maxScroll - 10) {
        svcLocked = false;
        document.body.style.overflow = "";
      }
    }
    
    // Update progress bar
    if (track && svcFill) {
      const max = track.scrollWidth - track.clientWidth;
      const p = max > 0 ? Math.min(1, Math.max(0, track.scrollLeft / max)) : 0;
      svcFill.style.width = (14 + p * 86) + "%";
    }
  }
  
  function onWheel(e) {
    if (!svcLocked || !track) return;
    e.preventDefault();
    track.scrollLeft += e.deltaY;
    updateServices();
  }
  
  window.addEventListener("scroll", updateServices, { passive: true });
  window.addEventListener("wheel", onWheel, { passive: false });
  if (track) track.addEventListener("scroll", updateServices, { passive: true });
  updateServices();'''
    
    # Remove old services section and replace
    js = re.sub(r'/\* =+ SERVICES.*?(?=\s+/\* -+ service card videos)', services_js + '\n\n', js, flags=re.DOTALL)
    
    # 2. How-section vertical line animation
    how_js = '''  /* ---------- how-it-works: vertical animated line, fade-in text, numbers appear ---------- */
  (function howLineAnimation() {
    const howSec = $("#how"), lineEl = $("#howLineEl"), steps = $$(".how-step");
    if (!howSec || !lineEl || !steps.length) return;
    
    function update() {
      const rect = howSec.getBoundingClientRect();
      const viewH = window.innerHeight;
      const progress = Math.max(0, Math.min(1, (-rect.top + viewH * 0.3) / (rect.height - viewH * 0.5)));
      
      const stepIndex = Math.floor(progress * (steps.length + 0.3));
      const current = Math.min(stepIndex, steps.length - 1);
      
      steps.forEach((step, i) => {
        if (i < current) {
          step.classList.add("done");
          step.classList.remove("lit");
        } else if (i === current) {
          step.classList.add("lit");
          step.classList.remove("done");
        } else {
          step.classList.remove("lit", "done");
        }
      });
      
      const trackH = $(".how-track").offsetHeight;
      lineEl.setAttribute("y2", progress * trackH);
    }
    
    window.addEventListener("scroll", update, { passive: true });
    update();
  })();'''
    
    js = re.sub(r'\(function howStepsInit\(\).*?\}\)\(\);', how_js, js, flags=re.DOTALL)
    
    # 3. Reviews marquee - 3x clones
    reviews_js = '''  (function reviewMarquee() {
    var track = document.getElementById('reviewTrack');
    if (!track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cards = Array.from(track.querySelectorAll('.review-card'));
    for (var i = 0; i < 3; i++) {
      cards.forEach(function(c) { var clone = c.cloneNode(true); clone.setAttribute('aria-hidden','true'); track.appendChild(clone); });
    }
  })()'''
    
    js = re.sub(r'\(function reviewMarquee\(\).*?\}\)\(\)', reviews_js, js, flags=re.DOTALL)
    
    with open('script.js', 'w', encoding='utf-8') as f:
        f.write(js)
    print("✓ JS fixes applied")

def main():
    print("=== Applying All Homepage Fixes ===\n")
    try:
        apply_css_fixes()
        apply_js_fixes()
        print("\n✓✓✓ All fixes applied successfully!")
        print("\nNext: Restart server and hard-refresh browser (Ctrl+Shift+R)")
    except Exception as e:
        print(f"\n✗ Error: {e}")
        print("Restore from backups: styles.css.backup, script.js.backup")

if __name__ == "__main__":
    main()
