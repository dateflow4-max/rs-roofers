/* ==========================================================================
   SERVICES — Horizontal scroll-lock: page stops at services, only sideways scroll
   Replace existing services JS section with this
   ========================================================================== */
(function servicesScrollLock() {
  const svcSec = $("#services");
  if (!svcSec) return;
  
  const track = $("#serviceTrack");
  if (!track) return;
  
  let isLocked = false;
  let scrollProgress = 0; // 0 to 1
  
  function update() {
    const rect = svcSec.getBoundingClientRect();
    const inView = rect.top <= 0 && rect.bottom > window.innerHeight;
    
    if (inView && !isLocked) {
      // Lock vertical scroll
      isLocked = true;
      document.body.style.overflow = "hidden";
      
      // Allow horizontal scroll on track
      track.focus();
    } else if (!inView && isLocked) {
      // Unlock when out of view
      isLocked = false;
      document.body.style.overflow = "";
    }
    
    // Update progress bar based on horizontal scroll
    if (track) {
      const maxScroll = track.scrollWidth - track.clientWidth;
      scrollProgress = maxScroll > 0 ? track.scrollLeft / maxScroll : 0;
      const fill = $("#servicesBarFill");
      if (fill) fill.style.width = (14 + scrollProgress * 86) + "%";
    }
  }
  
  // Handle mouse wheel for horizontal scroll when locked
  function onWheel(e) {
    if (!isLocked || !track) return;
    e.preventDefault();
    track.scrollLeft += e.deltaY;
    update();
  }
  
  // Check if user has scrolled to end of service cards
  function checkUnlock() {
    if (!isLocked || !track) return;
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (track.scrollLeft >= maxScroll - 10 && scrollProgress > 0.95) {
      // User reached the end, unlock
      isLocked = false;
      document.body.style.overflow = "";
    }
  }
  
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("wheel", onWheel, { passive: false });
  if (track) {
    track.addEventListener("scroll", () => { update(); checkUnlock(); }, { passive: true });
  }
  update();
})();

/* Service card videos: autoplay all when in view */
(function svcVideos() {
  const cards = $$(".card");
  const loadVideo = (v) => {
    if (v.dataset.loaded) return;
    v.dataset.loaded = "1";
    v.load();
    v.addEventListener("canplay", () => { v.classList.add("ready"); v.play().catch(() => {}); }, { once: true });
  };
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const v = e.target.querySelector("video"); 
        if (v) { loadVideo(v); v.play().catch(() => {}); }
        io.unobserve(e.target);
      }), { threshold: 0.2 })
    : null;
  cards.forEach((card) => {
    const v = card.querySelector("video"); if (!v) return;
    if (io) io.observe(card);
    else { loadVideo(v); v.play().catch(() => {}); }
  });
})();

/* ==========================================================================
   HOW IT WORKS — Vertical animated line, fade-in text, numbers appear
   Replace existing howStepsInit with this
   ========================================================================== */
(function howLineAnimation() {
  const howSec = $("#how");
  const lineEl = $("#howLineEl");
  const steps = $$(".how-step");
  if (!howSec || !lineEl || !steps.length) return;
  
  let currentStep = -1;
  
  function updateLine() {
    const rect = howSec.getBoundingClientRect();
    const stickyStart = -rect.top;
    const stickyHeight = howSec.offsetHeight - window.innerHeight;
    const progress = Math.max(0, Math.min(1, stickyStart / Math.max(1, stickyHeight)));
    
    // Calculate which step should be lit based on progress
    const stepIndex = Math.floor(progress * (steps.length + 0.5));
    const clampedStep = Math.min(stepIndex, steps.length - 1);
    
    // Light up steps
    steps.forEach((step, i) => {
      if (i < clampedStep) {
        step.classList.add("done");
        step.classList.remove("lit");
      } else if (i === clampedStep) {
        step.classList.add("lit");
        step.classList.remove("done");
      } else {
        step.classList.remove("lit", "done");
      }
    });
    
    // Animate the line
    const trackHeight = $(".how-track").offsetHeight;
    const lineLength = progress * trackHeight;
    lineEl.setAttribute("y2", lineLength);
    
    currentStep = clampedStep;
  }
  
  window.addEventListener("scroll", updateLine, { passive: true });
  window.addEventListener("resize", debounce(updateLine, 100));
  updateLine();
})();

/* ==========================================================================
   REVIEWS — Seamless infinite marquee with 3x clones (16 total cards)
   Replace existing reviewMarquee with this
   ========================================================================== */
(function reviewMarquee() {
  var track = document.getElementById('reviewTrack');
  if (!track) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var cards = Array.from(track.querySelectorAll('.review-card'));
  // Clone cards 3× for seamless infinite loop (4 total sets = 16 cards)
  for (var i = 0; i < 3; i++) {
    cards.forEach(function(c) { var clone = c.cloneNode(true); clone.setAttribute('aria-hidden','true'); track.appendChild(clone); });
  }
})()
