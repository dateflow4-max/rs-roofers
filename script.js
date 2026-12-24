/* RS Roofing Contractors Uganda — site behaviour. No build step, no dependencies. */
(function () {
  "use strict";
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ramp = (p, a, b) => clamp01((p - a) / (b - a));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const body = document.body;
  const root = document.documentElement;
  const pageW = () => root.clientWidth || window.innerWidth;

  const WA_NUMBER = (body.dataset.whatsapp || "").replace(/\D/g, "");
  const EMAIL = body.dataset.email || "";
  const REVIEW_URL = body.dataset.review || "#";
  const MAP_QUERY = body.dataset.mapQuery || "RS Roofing Contractors Uganda";

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const debounce = (fn, ms) => { let t = null; return function () { clearTimeout(t); const a = arguments; t = setTimeout(() => fn.apply(null, a), ms); }; };
  const session = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };
  const CONVERTED_KEY = "rs_converted", DISMISSED_KEY = "rs_lead_dismissed";
  const converted = () => session.get(CONVERTED_KEY) === "1";
  const leadDismissed = () => session.get(DISMISSED_KEY) === "1";

  /* ---------- business links (edit in <body data-...> on index.html) ---------- */
  const waHref = (text) => "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  const WA_PLACEHOLDER_TEXT = "Hi RS Roofing Contractors Uganda, I'd like to ask about my roof.";
  $$("[data-wa-link]").forEach((a) => { a.href = waHref(WA_PLACEHOLDER_TEXT); });
  if (EMAIL) $$("[data-email-link]").forEach((a) => { a.href = "mailto:" + EMAIL; if (a.textContent.indexOf("@") > -1) a.textContent = EMAIL; });
  $$("[data-map-dir]").forEach((a) => { a.href = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(MAP_QUERY); });
  $$("[data-map-search]").forEach((a) => { a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(MAP_QUERY); });
  $$("[data-open-review]").forEach((b) => b.addEventListener("click", () => openExternal(REVIEW_URL)));

  function openExternal(url) {
    const a = document.createElement("a");
    a.href = url; a.target = "_blank"; a.rel = "noopener"; a.style.display = "none";
    document.body.appendChild(a); a.click();
    setTimeout(() => a.remove(), 1000);
  }

  /* ---------- reveal on scroll (progressive enhancement) ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
    reveals.forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight * 0.95) el.classList.add("in"); else io.observe(el); });
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  /* ==========================================================================
     HERO — ported from the supplied reference file (slides, wipe, mist, rail,
     caption, intro, ken burns, parallax). Only slide / thumb content is ours.
     ========================================================================== */
  (function heroShow() {
    const SL = [
      { img: "assets/hero.svg", vid: "assets/videos/1.mp4", title: ["ROOFS DONE RIGHT"], thumb: 2, h: "Free roof inspections", p: "Roof repairs, replacements & flat roofs across Kampala and Uganda — inspected free and quoted in writing.", pos: "center 38%", mpos: "92% 12%" },
      { img: "assets/service-replacement.svg", vid: "assets/videos/2.mp4", title: ["BUILT TO LAST"], thumb: 1, h: "Roof replacements", p: "Slate & tile re-roofs: new battens, breathable membrane, ridge tiles and leadwork.", pos: "center 32%", mpos: "64% 20%" },
      { img: "assets/service-repair.svg", vid: "assets/videos/3.mp4", title: ["LEAKS", "SORTED"], thumb: 0, h: "Repairs, fast", p: "Broken tiles, slipped slates and storm damage — made watertight properly across Uganda.", pos: "center 42%", mpos: "55% 22%" }
    ];
    const TH = [
      { src: "assets/service-repair.svg", pos: "center 42%" },
      { src: "assets/service-replacement.svg", pos: "center 32%" },
      { src: "assets/hero.svg", pos: "74% 44%" }
    ];
    const slidesEl = $("#slides"), rail = $("#rail");
    if (!slidesEl || !rail) return;

    SL.forEach((s, i) => {
      const d = document.createElement("div"); d.className = "slide"; d.dataset.i = i;
      const words = s.title.map((line) => line.split(" ").map((w) => `<span class="w"><span>${w}</span></span>`).join(" ")).join("<br>");
      d.innerHTML = `<div class="ph"></div><div class="tint"></div><div class="ttl">${words}</div>`;
      const ph = d.querySelector(".ph");
      ph.style.backgroundImage = `url('${s.img}')`;
      ph.style.setProperty("--pos", s.pos);
      ph.style.setProperty("--mpos", s.mpos || s.pos);
      if (s.vid) {
        const v = document.createElement("video");
        v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none";
        v.setAttribute("aria-hidden", "true"); v.tabIndex = -1;
        const src = document.createElement("source"); src.src = s.vid; src.type = "video/mp4";
        v.appendChild(src);
        v.addEventListener("canplay", () => v.classList.add("ready"), { once: true });
        ph.appendChild(v);
      }
      d.style.zIndex = i === 0 ? 2 : 0; d.style.visibility = i === 0 ? "visible" : "hidden";
      slidesEl.appendChild(d);
    });
    // cloud layers from the reference (background images set here)
    $$("#clouds div").forEach((d) => { d.style.backgroundImage = "url('assets/clouds.svg')"; });
    if ($("#topcloud")) $("#topcloud").style.backgroundImage = "url('assets/clouds.svg')";

    const thumbs = TH.map((th, i) => {
      const t = document.createElement("button"); t.className = "thumb"; t.type = "button";
      t.style.backgroundImage = `url('${th.src}')`; t.style.backgroundPosition = th.pos; t.dataset.i = i;
      t.setAttribute("aria-label", SL[i].h); rail.appendChild(t); return t;
    });
    const slideEls = $$(".slide");
    let cur = 0, busy = false, timer = null, px = 0, py = 0;

    function layoutRail(active, instant) {
      const W = pageW(), H = Math.max(window.innerHeight, 680);
      const B = Math.max(96, Math.min(W * 0.113, 190)), S = Math.max(46, Math.min(W * 0.054, 92)), gap = Math.max(8, W * 0.009);
      const cx = W * 0.855, top = 74 + H * 0.085;
      let y = top; const ti = SL[active].thumb;
      thumbs.forEach((t, i) => {
        const d = i === ti ? B : S;
        if (instant) t.style.transition = "none";
        t.style.width = t.style.height = d + "px"; t.style.left = (cx - d / 2) + "px"; t.style.top = y + "px";
        t.classList.toggle("on", i === ti);
        if (i === ti) t._c = y + d / 2;
        y += d + gap;
        if (instant) { t.offsetWidth; t.style.transition = ""; }
      });
      const cy = thumbs[ti]._c;
      [["#r1", B * 0.5 + W * 0.05], ["#r2", B * 0.5 + W * 0.108]].forEach(([sel, r]) => {
        const e = $(sel); if (!e) return;
        e.style.width = e.style.height = 2 * r + "px"; e.style.left = (cx - r) + "px"; e.style.top = (cy - r) + "px";
      });
      const cn = $("#conn"), Lc = Math.max(40, W * 0.047);
      if (cn) { cn.style.width = Lc + "px"; cn.style.left = (cx - B / 2 - Lc - W * 0.008) + "px"; cn.style.top = (cy - 1.5) + "px"; }
      const cap = $("#cap"), bh = Math.max(84, W * 0.065);
      if (cap) {
        cap.querySelector(".bar").style.height = bh + "px";
        cap.style.left = "auto";
        cap.style.right = (W - (cx - B / 2 - Lc - W * 0.008) + Math.max(16, W * 0.014)) + "px";
        cap.style.top = (cy - bh * 0.42) + "px";
      }
    }
    function setCap(i, show) {
      const cap = $("#cap"); if (!cap) return;
      cap.classList.remove("show");
      cap.querySelector(".bar").style.transform = "scaleY(0)";
      const cn = $("#conn"); if (cn) cn.style.transform = "scaleX(0)";
      setTimeout(() => {
        cap.querySelector("h3").textContent = SL[i].h;
        cap.querySelector("p").textContent = SL[i].p;
        if (cn) cn.style.transform = "scaleX(1)";
        cap.querySelector(".bar").style.transform = "scaleY(1)";
        setTimeout(() => cap.classList.add("show"), 180);
      }, show || 650);
    }
    const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    function mask(el, p) {
      const a = (p * 135 - 35).toFixed(2), b = (p * 135).toFixed(2);
      const m = `linear-gradient(to left,#000 ${a}%,rgba(0,0,0,.6) ${((+a + +b) / 2).toFixed(2)}%,transparent ${b}%)`;
      el.style.webkitMaskImage = m; el.style.maskImage = m;
    }
    function go(n) {
      if (busy || n === cur) return; busy = true; clearTimeout(timer);
      const A = slideEls[cur], B = slideEls[n];
      B.style.visibility = "visible"; B.style.zIndex = 3; A.style.zIndex = 2; mask(B, 0);
      slideEls.forEach((s, i) => { if (i !== cur && i !== n) { s.style.visibility = "hidden"; s.style.zIndex = 0; } });
      const pa = A.querySelector(".ph"), pb = B.querySelector(".ph"), mist = $("#mist");
      B.querySelectorAll(".w>span").forEach((s) => { s.style.transition = "none"; s.style.transform = "none"; });
      layoutRail(n); setCap(n);
      const t0 = performance.now(), D = 1250;
      (function f() {
        const t = Math.min(1, (performance.now() - t0) / D), e = ease(t);
        mask(B, e);
        pb.style.transform = `scale(${1.12 - 0.08 * e}) translateX(${(1 - e) * 2}%)`;
        pa.style.transform = `scale(${1.04 + 0.05 * e}) translateX(${-e * 2}%)`;
        if (mist) {
          const edge = 100 - (e * 135 - 17.5);
          mist.style.left = edge + "%"; mist.style.opacity = (Math.sin(Math.PI * t) * 0.95).toFixed(3);
        }
        if (t < 1) requestAnimationFrame(f);
        else {
          B.style.webkitMaskImage = ""; B.style.maskImage = ""; A.style.visibility = "hidden"; A.style.zIndex = 0; B.style.zIndex = 2;
          if (mist) mist.style.opacity = 0;
          cur = n; busy = false; kb(); sched();
        }
      })();
    }
    function kb() {
      const ph = slideEls[cur].querySelector(".ph"), t0 = performance.now(), me = cur;
      // play active slide video, pause others
      slideEls.forEach((s, i) => {
        const v = s.querySelector("video");
        if (!v) return;
        if (i === cur) { v.load(); v.play().catch(() => {}); }
        else { v.pause(); }
      });
      (function f() {
        if (cur !== me || busy) return;
        const t = (performance.now() - t0) / 1000;
        ph.style.transform = `scale(${1.04 + Math.min(t, 12) * 0.0035}) translate(${px * -0.6}%,${py * -0.5}%)`;
        requestAnimationFrame(f);
      })();
    }
    function sched() { clearTimeout(timer); timer = setTimeout(() => go((cur + 1) % SL.length), 5200); }
    thumbs.forEach((t) => t.addEventListener("click", () => { const n = SL.findIndex((s) => s.thumb === +t.dataset.i); if (n > -1) go(n); }));

    window.addEventListener("pointermove", (e) => { px = (e.clientX / window.innerWidth - 0.5) * 2; py = (e.clientY / window.innerHeight - 0.5) * 2; }, { passive: true });

    layoutRail(0, true);
    setTimeout(() => {
      const hero = $("#hero");
      if (hero) {
        slideEls[0].querySelectorAll(".w>span").forEach((s, i) => { s.style.transition = `transform 1.15s var(--out) ${i * 0.09}s`; });
        thumbs.forEach((t, i) => { t.style.transition += `, transform .9s var(--out) ${0.35 + i * 0.14}s`; });
        hero.classList.remove("intro");
        setTimeout(() => thumbs.forEach((t) => { t.style.transition = ""; }), 1600);
      }
      setCap(0, 900); kb(); sched();
    }, 250);

    /* scroll parallax + nav state */
    const nav = $("#nav"), mistEl = $("#mist"), topcloud = $("#topcloud");
    function onScroll() {
      const y = window.scrollY || window.pageYOffset || 0, H = Math.max(1, window.innerHeight);
      slidesEl.style.transform = `translateY(${y * 0.42}px)`;
      const clouds = $("#clouds");
      if (clouds) clouds.style.transform = `translateY(${-y * 0.38}px) scale(${1 + y / H * 0.35})`;
      if (topcloud) { topcloud.style.opacity = Math.min(1, y / (H * 0.45)).toFixed(3); topcloud.style.transform = `scaleY(-1) translateY(${-y * 0.25}px)`; }
      rail.style.transform = `translateY(${y * 0.2}px)`;
      rail.style.opacity = Math.max(0, 1 - y / (H * 0.5));
      if (nav) nav.classList.toggle("solid", y > H * 0.3);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", debounce(() => { layoutRail(cur, true); onScroll(); }, 100));
    onScroll();

    /* quick-booking bar: feeds the full booking flow with the chosen values */
    const quick = { service: "Roof replacement", property: "Semi-detached", slot: "Call me first" };
    const popFor = { svc: "#pSvc", prop: "#pProp", when: "#pWhen" };
    function closePops() { $$("#search .pop").forEach((p) => p.classList.remove("open")); }
    const search = $("#search");
    if (search) {
      search.addEventListener("click", (e) => {
        const item = e.target.closest(".pop button");
        if (item) {
          const pop = item.closest(".pop"), val = item.dataset.val, short = item.dataset.short || item.textContent.trim();
          if (pop.id === "pSvc") { quick.service = val; $("#hSvc").textContent = short; }
          if (pop.id === "pProp") { quick.property = val; $("#hProp").textContent = short; }
          if (pop.id === "pWhen") { quick.slot = val; $("#hWhen").textContent = short; }
          closePops();
          const f = search.querySelector(".fld.act"); if (f) f.classList.remove("act");
          return;
        }
        if (e.target.closest(".fld-pc")) { closePops(); $$("#search .fld").forEach((x) => x.classList.remove("act")); return; }
        const f = e.target.closest(".fld[data-p]"); if (!f) return;
        const id = popFor[f.dataset.p]; if (!id) return;
        const was = $(id).classList.contains("open");
        closePops();
        $$("#search .fld").forEach((x) => x.classList.toggle("act", x === f));
        if (!was) $(id).classList.add("open");
      });
      document.addEventListener("click", (e) => { if (!e.target.closest("#search")) closePops(); });
    }
    const heroSend = $("#heroSend"), loc = $("#hLocation");
    function sendQuick() {
      closePops();
      const location = loc ? loc.value.trim() : "";
      // if service, property and slot are all chosen, jump straight to the details step (step 3)
      const stepStart = (quick.service && quick.property && quick.slot) ? 3 : 0;
      openBooking(quick.service, { property: quick.property, slot: quick.slot, location: location, step: stepStart });
    }
    if (heroSend) heroSend.addEventListener("click", sendQuick);
    if (loc) loc.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); sendQuick(); } });
  })();

  /* ==========================================================================
     SCROLL ROOF BUILD — SVG layers by default; scrubs assets/roof-build.mp4
     automatically when the Flow video exists.
     ========================================================================== */
  const buildSec = $("#build"), buildFrame = $(".build-frame"), buildSvg = $("#buildSvg");
  const buildVideo = $("#buildVideo"), bText = $("#buildText"), bFill = $("#buildBarFill");
  const buildStage = $("#buildStage");
  let videoOn = false;
  const B_STAGES = ["Bare timber frame", "Battens & membrane", "Slates & tiles", "Ridge & leadwork", "Fascias & guttering"];
  const B_COPY = [
    "Trusses and rafters form the skeleton. Everything above hangs off these timbers, so they're checked for straightness and securely fixed.",
    "Counter-battens and tile battens carry the covering. The breathable membrane beneath lets the roof breathe while draining wind-driven rain.",
    "Slates or tiles are laid from the eaves up, each row overlapping the one below so water sheds down and out — never into the loft.",
    "Ridge tiles cap the peak. Lead flashing seals the chimney and any valleys — the details most leaks trace back to.",
    "The finish: uPVC fascias and soffits protect the timber, while gutters and downpipes carry rainwater clear of your walls."
  ];
  const L = {
    truss: $("#layerTruss"), membrane: $("#layerMembrane"), batten: $("#layerBatten"),
    ridge: $("#layerRidge"), fascia: $("#layerFascia"), scaffold: $("#scaffold")
  };
  const rows = $$(".tile-row", buildSec || document);
  let lastStage = -1, lastVideoT = -1;

  if (buildVideo) {
    let videoReady = false;
    const disableVideo = () => { videoReady = false; videoOn = false; if (buildFrame) buildFrame.classList.remove("video-on"); };
    // Only reveal the video once a real frame is decodable, so a slow download never shows a black box.
    const showVideo = () => {
      if (videoReady || !buildVideo.duration || !isFinite(buildVideo.duration) || buildVideo.readyState < 2) return;
      videoReady = true; videoOn = true;
      if (buildFrame) buildFrame.classList.add("video-on");
      lastVideoT = -1; requestUpdate();
    };
    buildVideo.addEventListener("loadeddata", showVideo);
    buildVideo.addEventListener("canplay", showVideo);
    buildVideo.addEventListener("seeked", showVideo);
    buildVideo.addEventListener("error", disableVideo);
    const src = buildVideo.querySelector("source");
    if (src) src.addEventListener("error", disableVideo);
    if (buildVideo.readyState >= 2) showVideo();
  }

  function stageFor(p) { return p < 0.2 ? 0 : p < 0.4 ? 1 : p < 0.76 ? 2 : p < 0.88 ? 3 : 4; }
  function renderBuild(p) {
    if (!buildSec) return;
    // clamp p so at p=0 we still show a faint starting state
    const pp = Math.max(0, Math.min(1, p));
    if (videoOn && buildVideo && buildVideo.duration) {
      const t = Math.max(0, Math.min(buildVideo.duration - 0.05, pp * (buildVideo.duration - 0.05)));
      if (Math.abs(t - lastVideoT) > 0.035) { lastVideoT = t; try { buildVideo.currentTime = t; } catch (e) {} }
    } else {
      if (L.truss) L.truss.setAttribute("opacity", Math.max(0.08, ramp(pp, 0.02, 0.12)).toFixed(3));
      if (L.membrane) L.membrane.setAttribute("opacity", ramp(pp, 0.16, 0.28).toFixed(3));
      if (L.batten) L.batten.setAttribute("opacity", ramp(pp, 0.26, 0.37).toFixed(3));
      rows.forEach((r) => {
        const i = Number(r.dataset.row || 0);
        r.setAttribute("opacity", ramp(pp, 0.4 + i * 0.052, 0.5 + i * 0.052).toFixed(3));
      });
      if (L.ridge) L.ridge.setAttribute("opacity", ramp(pp, 0.78, 0.88).toFixed(3));
      if (L.fascia) L.fascia.setAttribute("opacity", ramp(pp, 0.88, 0.98).toFixed(3));
      if (L.scaffold) L.scaffold.setAttribute("opacity", (1 - ramp(pp, 0.45, 0.68)).toFixed(3));
      if (buildSvg) buildSvg.style.transform = "rotateY(" + (-10 + pp * 20).toFixed(2) + "deg) scale(" + (0.98 + pp * 0.02).toFixed(3) + ")";
    }
    if (bFill) bFill.style.width = (pp * 100).toFixed(1) + "%";
    const s = stageFor(pp);
    if (s !== lastStage) {
      lastStage = s;
      if (bText) bText.textContent = B_COPY[s];
      if (buildStage) {
        const num = buildStage.querySelector("b"), name = buildStage.querySelector("span");
        if (num) num.textContent = "0" + (s + 1) + " / 05";
        if (name) name.textContent = B_STAGES[s];
      }
    }
  }

  /* ==========================================================================
     SERVICES — native horizontal swipe/scroll carousel on all screens,
                with arrow buttons. No scroll pinning.
     ========================================================================== */
  const svcSec = $("#services"), track = $("#serviceTrack"), svcFill = $("#servicesBarFill");
  const svcMq = window.matchMedia("(min-width: 820px)");
  let svcDesktop = false;

  function svcMax() { return track ? Math.max(0, track.scrollWidth - pageW()) : 0; }
  function renderServices(p) {
    if (!svcSec || !track) return;
    if (!svcDesktop || reduced) { track.style.transform = ""; return; }
    const maxX = svcMax();
    track.style.transform = "translate3d(" + (-p * maxX).toFixed(1) + "px,0,0)";
    if (svcFill) svcFill.style.width = (4 + p * 96).toFixed(1) + "%";
  }
  function svcBarFromScroll() {
    if (!track || !svcFill) return;
    const max = track.scrollWidth - track.clientWidth;
    const p = max > 0 ? clamp01(track.scrollLeft / max) : 0;
    svcFill.style.width = (8 + p * 92).toFixed(1) + "%";
  }
  function layoutServices() {
    if (!svcSec || !track) return;
    svcDesktop = false;
    svcSec.style.height = "";
    track.style.transform = "";
    svcBarFromScroll();
  }
  function progressOf(section) {
    if (!section) return 0;
    const r = section.getBoundingClientRect();
    const total = Math.max(1, r.height - window.innerHeight);
    return clamp01(-r.top / total);
  }
  if (track) {
    track.addEventListener("scroll", () => { if (!svcDesktop) svcBarFromScroll(); }, { passive: true });
    track.addEventListener("keydown", (e) => {
      if (svcDesktop) return;
      if (e.key === "ArrowRight") { e.preventDefault(); scrollServices(1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); scrollServices(-1); }
    });
    track.tabIndex = 0;
    track.setAttribute("role", "region");
    track.setAttribute("aria-label", "Roofing services — scroll or swipe sideways");
  }
  function scrollServices(dir) {
    if (!track || svcDesktop) return;
    const card = track.querySelector(".card");
    const step = card ? card.getBoundingClientRect().width + 12 : Math.max(240, pageW() * 0.72);
    track.scrollBy({ left: dir * step, behavior: reduced ? "auto" : "smooth" });
  }
  const svcPrev = $("#svcPrev"), svcNext = $("#svcNext");
  if (svcPrev) svcPrev.addEventListener("click", () => scrollServices(-1));
  if (svcNext) svcNext.addEventListener("click", () => scrollServices(1));
  if (svcMq.addEventListener) svcMq.addEventListener("change", layoutServices);
  else if (svcMq.addListener) svcMq.addListener(layoutServices);

  /* ---------- shared scroll loop ---------- */
  let ticking = false;
  function update() {
    ticking = false;
    if (buildSec) renderBuild(reduced ? 1 : progressOf(buildSec));
    if (svcSec && svcDesktop) renderServices(progressOf(svcSec));
  }
  function requestUpdate() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", debounce(() => { layoutServices(); requestUpdate(); }, 80), { passive: true });
  window.addEventListener("load", () => { layoutServices(); requestUpdate(); setTimeout(requestUpdate, 400); });
  layoutServices();
  update();

  /* ---------- service card videos: autoplay when in view on all devices ---------- */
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
  /* ---------- reviews: CSS marquee, pause on hover via CSS ---------- */
  (function reviewMarquee() {
    var track = document.getElementById('reviewTrack');
    if (!track) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cards = Array.from(track.querySelectorAll('.review-card'));
    // Clone cards 3× for seamless infinite loop (4 total sets = 16 cards)
    for (var i = 0; i < 3; i++) {
      cards.forEach(function(c) { var clone = c.cloneNode(true); clone.setAttribute('aria-hidden','true'); track.appendChild(clone); });
    }
  })();

  /* ---------- how-it-works: scroll-locked sequential step reveal ---------- */
  (function howStepsInit() {
    const howSec = $("#how"), howStepsAll = $$(".how-step");
    if (!howSec || !howStepsAll.length) return;
    let litCount = 0;
    // light step 1 immediately when section enters view
    function lightStep(n) {
      if (n >= howStepsAll.length) return;
      howStepsAll.forEach((s, i) => {
        if (i < n) s.classList.add("done");
        else s.classList.remove("done");
        s.classList.toggle("lit", i === n);
      });
      litCount = n;
    }
    lightStep(0);
    if (reduced) { howStepsAll.forEach((s) => { s.classList.add("done"); s.classList.remove("lit"); }); return; }
    // drive steps from scroll progress within the how section
    function onScroll() {
      const r = howSec.getBoundingClientRect();
      const total = Math.max(1, r.height - window.innerHeight);
      const p = Math.max(0, Math.min(1, -r.top / total));
      // 4 steps across 0→1 progress: step lights at 0, 0.25, 0.5, 0.75
      // Add +1 to length so the last step completes before section ends
      const step = Math.min(howStepsAll.length - 1, Math.floor(p * (howStepsAll.length + 1)));
      if (step !== litCount) lightStep(step);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  })();

  /* ==========================================================================
     FAQ — one open at a time, animated with CSS grid rows
     ========================================================================== */
  const faqItems = $$(".faq-item");
  faqItems.forEach((item) => {
    const btn = item.querySelector(".faq-q");
    if (!btn) return;
    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      faqItems.forEach((o) => {
        o.classList.remove("open");
        const b = o.querySelector(".faq-q"); if (b) b.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) { item.classList.add("open"); btn.setAttribute("aria-expanded", "true"); }
    });
  });

  /* ==========================================================================
     SERVICE DETAIL MODAL ("Show more")
     ========================================================================== */
  const SERVICES = {
    replacement: {
      book: "Roof replacement", img: "assets/service-replacement.svg", alt: "Roofers installing a new slate roof on a roof in Uganda",
      kicker: "Service 01", title: "Roof replacement",
      lead: "A full strip and re-roof for pitched roofs — new battens, breathable membrane, slates or tiles, ridge and leadwork.",
      list: ["Old covering stripped; battens checked and renewed where needed", "Breathable membrane laid with correct laps", "Natural slate, concrete or clay tiles to suit the house", "Ridge, hip and valley detail done properly", "Lead flashing to chimneys and abutments", "All waste removed and the area magnet-swept"],
      facts: [["Typical duration", "2–4 days"], ["Lifespan", "Slate 60–100+ yrs"], ["Price", "Quoted after inspection"]]
    },
    repair: {
      book: "Roof repair / leak", img: "assets/service-repair.svg", alt: "Close-up of a broken roof tile being replaced",
      kicker: "Service 02", title: "Repairs & leaks",
      lead: "Leak tracing and permanent repairs for slipped, cracked or missing tiles, storm damage and failed flashing.",
      list: ["Leak traced to the actual entry point — not just the stain", "Slipped or broken slates and tiles replaced to match", "Storm damage made safe and made watertight", "Failed flashing, valleys and mortar repairs", "Photos of the cause and the finished repair"],
      facts: [["Typical duration", "Same day – 1 day"], ["Emergency", "Make-safe first"], ["Price", "Free inspection"]]
    },
    flat: {
      book: "Flat roofing", img: "assets/service-flat.svg", alt: "Newly installed black EPDM flat roof",
      kicker: "Service 03", title: "Flat roofing",
      lead: "EPDM rubber flat roofs for extensions, garages, bay windows and dormers — one seamless, tough membrane.",
      list: ["Old felt stripped and the deck checked for soundness", "EPDM laid as one seamless sheet", "Falls checked and outlets cleared", "Edge trims, drip beads and upstands sealed", "Walking pads fitted where needed"],
      facts: [["Typical duration", "1–2 days"], ["Lifespan", "25–40 years"], ["Finish", "Black or grey EPDM"]]
    },
    chimney: {
      book: "Chimney / leadwork", img: "assets/service-chimney.svg", alt: "Brick chimney stack with lead flashing",
      kicker: "Service 04", title: "Chimney & leadwork",
      lead: "Chimney repointing, lead flashing and lead valleys — sealing the details where roof leaks most often start.",
      list: ["Failed lead flashings replaced in proper lead", "Repointing and re-bedding of loose flaunching", "Lead valleys renewed or repaired", "Chimney removal and roof made good and sealed", "Moss and debris cleared from the stack"],
      facts: [["Typical duration", "1–2 days"], ["Best for", "Damp near chimneys"], ["Access", "Scaffold or tower"]]
    },
    guttering: {
      book: "Fascias, soffits & guttering", img: "assets/service-guttering.svg", alt: "White fascias, soffits and black guttering on house eaves",
      kicker: "Service 05", title: "Fascias & guttering",
      lead: "uPVC fascias, soffits, bargeboards, gutters and downpipes that protect the roof edge and keep water away from your walls.",
      list: ["Old roofline removed and timber checked", "uPVC fascia and soffit boards fitted", "Gutters set to correct falls", "Downpipes connected to drains", "Ventilation maintained at the eaves"],
      facts: [["Typical duration", "1–2 days"], ["Lifespan", "20–30 years"], ["Finish", "White or black"]]
    },
    inspection: {
      book: "Roof inspection", img: "assets/service-inspection.svg", alt: "Roofer inspecting roof tiles with a tablet",
      kicker: "Service 06", title: "Roof inspections",
      lead: "A free, no-obligation roof condition check with photographs — for buying, selling, insurance or peace of mind.",
      list: ["Tiles, slates, ridge, flashing and valleys checked", "Gutters, fascias and roof drainage checked", "Loft-side signs of leaks noted", "Clear photos of anything that needs attention", "Honest priorities: what can wait and what can't"],
      facts: [["Typical duration", "30–45 min"], ["Cost", "Free"], ["Report", "Written + photos"]]
    },
    advice: {
      book: "Not sure — advice", img: "assets/service-inspection.svg", alt: "Roofer checking a roof with a tablet",
      kicker: "Service 07", title: "Not sure what you need?",
      lead: "Describe the symptom or send a photo and we'll tell you the most likely cause and the sensible next step.",
      list: ["Tell us where the water appears and when", "Share photos of the roof if it's safe to do so", "We'll suggest the likely cause", "Book a free inspection for a proper diagnosis", "No obligation to proceed"],
      facts: [["Step 1", "Describe the symptom"], ["Step 2", "Free inspection"], ["Cost", "Free"]]
    }
  };
  const svcModal = $("#svcModal"), svcCard = svcModal ? svcModal.querySelector(".svc-modal-card") : null;
  const svcClose = $("#svcModalClose"), svcBook = $("#svcModalBook"), svcBack = $("#svcModalBack");
  let svcKey = null, svcTrigger = null, svcClosing = false;

  function fillService(key) {
    const s = SERVICES[key]; if (!s) return;
    svcKey = key;
    const img = $("#svcModalImg"); img.src = s.img; img.alt = s.alt;
    $("#svcModalKicker").textContent = s.kicker;
    $("#svcModalTitle").textContent = s.title;
    $("#svcModalLead").textContent = s.lead;
    const list = $("#svcModalList"); list.innerHTML = "";
    s.list.forEach((item) => { const li = document.createElement("li"); li.textContent = item; list.appendChild(li); });
    const facts = $("#svcModalFacts"); facts.innerHTML = "";
    s.facts.forEach(([k, v]) => {
      const d = document.createElement("div");
      const sm = document.createElement("small"); sm.textContent = k;
      const b = document.createElement("b"); b.textContent = v;
      d.appendChild(sm); d.appendChild(b); facts.appendChild(d);
    });
    svcBook.textContent = "Book this service";
  }
  function openService(key, trigger) {
    if (!svcModal || !svcCard || !SERVICES[key]) return;
    closeChat(); closeReviewPop();
    svcTrigger = trigger || null; svcKey = key; svcClosing = false;
    fillService(key);
    svcCard.classList.remove("is-closing");
    svcModal.hidden = false;
    syncLock();
    if (svcClose) svcClose.focus({ preventScroll: true });
  }
  function closeService(immediate) {
    if (!svcModal || svcModal.hidden) return;
    const finish = () => {
      svcClosing = false;
      if (svcModal.hidden) return;
      svcModal.hidden = true;
      svcKey = null;
      if (svcCard) svcCard.classList.remove("is-closing");
      syncLock();
      if (svcTrigger && svcTrigger.isConnected) svcTrigger.focus({ preventScroll: true });
      svcTrigger = null;
    };
    if (immediate || reduced) { finish(); return; }
    if (svcClosing) return;
    svcClosing = true;
    if (svcCard) svcCard.classList.add("is-closing");
    setTimeout(finish, 220);
  }
  $$("[data-more]").forEach((b) => b.addEventListener("click", () => openService(b.dataset.more, b)));
  if (svcClose) svcClose.addEventListener("click", () => closeService());
  if (svcBack) svcBack.addEventListener("click", () => closeService());
  if (svcModal) svcModal.addEventListener("click", (e) => { if (e.target === svcModal) closeService(); });
  if (svcBook) svcBook.addEventListener("click", () => {
    const key = svcKey; const s = key ? SERVICES[key] : null;
    closeService(true);
    if (s) setTimeout(() => openBooking(s.book), 30);
  });

  /* ==========================================================================
     BOOKING ONBOARDING — 4 compact steps, multi-service, smart suggestions,
     WhatsApp handoff (no server-side form needed on Vercel)
     ========================================================================== */
  const overlay = $("#bookOverlay"), form = $("#bookForm"), doneBox = $("#bookDone");
  const backBtn = $("#bookBack"), nextBtn = $("#bookNext"), submitBtn = $("#bookSubmit");
  const prog = $("#bookProgress"), stepCount = $("#stepCount"), errBox = $("#bookError"), reviewBox = $("#reviewBox");
  const bookTitle = $("#bookTitle");
  const STEP_TITLES = ["What do you need?", "Your property & the problem", "When suits you?", "Almost done — your details"];
  let step = 0, submitting = false;

  function syncLock() {
    const locked = (overlay && !overlay.hidden) || (svcModal && !svcModal.hidden);
    body.classList.toggle("locked", !!locked);
  }
  function checkedBoxes(name) { return $$("input[name='" + name + "']:checked", form || document); }
  function checkedServices() { return checkedBoxes("service").map((i) => i.value); }
  function radioVal(name) { const el = form ? form.querySelector("input[name='" + name + "']:checked") : null; return el ? el.value : ""; }
  function fieldVal(name) { const el = form ? form.querySelector("[name='" + name + "']") : null; return el ? el.value.trim() : ""; }
  function setRadio(name, value) {
    if (!form || !value) return false;
    let hit = false;
    $$("input[name='" + name + "']", form).forEach((r) => { if (r.value === value) { r.checked = true; hit = true; } });
    return hit;
  }
  function setService(value) {
    if (!form || !value) return false;
    let hit = false;
    $$("input[name='service']", form).forEach((c) => { if (c.value === value) { c.checked = true; hit = true; } });
    return hit;
  }

  const ISSUE_POOLS = {
    "Roof replacement": ["Old roof is leaking", "Tiles are crumbling or porous", "Widespread slipped slates", "Ridge or hip tiles loose", "Want a new slate or tile roof", "Buying a house — roof check"],
    "Roof repair / leak": ["Damp patch on ceiling", "Water coming in near chimney", "Slipped or broken tiles", "Leak in a valley or flashing", "Leak around a skylight", "Storm damage"],
    "Flat roofing": ["Flat roof pooling water", "Blistering or split felt", "Extension roof leaking", "Garage or bay roof leaking", "Flat roof over 15 years old"],
    "Chimney / leadwork": ["Damp around the chimney", "Chimney flashing leaking", "Crumbling mortar on stack", "Loose chimney pots or cowl", "Chimney no longer used — want it removed"],
    "Fascias, soffits & guttering": ["Gutters overflowing", "Cracked or rotten fascia", "Dripping gutter or downpipe", "Soffit boards crumbling", "Water running down the wall"],
    "Roof inspection": ["Buying a house — roof check", "Selling — need a roof report", "After a storm — is it ok?", "Peace of mind check", "Insurance asked for a report"],
    "Not sure — advice": ["Damp patch on ceiling", "Water stain after heavy rain", "Can hear dripping in the loft", "Not sure where the leak is"]
  };
  const GENERIC_ISSUES = ["Damp patch on ceiling", "Water stain on wall", "Slipped or broken tiles", "Gutters overflowing", "Water near a window", "Storm damage"];
  const issueBox = $("#issueSuggest"), issueField = $("#fIssue");

  function issuePool() {
    const pool = [];
    checkedServices().forEach((s) => (ISSUE_POOLS[s] || []).forEach((x) => { if (pool.indexOf(x) === -1) pool.push(x); }));
    GENERIC_ISSUES.forEach((x) => { if (pool.indexOf(x) === -1) pool.push(x); });
    return pool;
  }
  function renderIssueSuggest() {
    if (!issueBox || !issueField) return;
    const val = issueField.value.trim(), lower = val.toLowerCase();
    const words = lower.split(/[^a-z0-9]+/).filter((w) => w.length > 2);
    const pool = issuePool();
    let matches;
    if (!val || pool.some((x) => x.toLowerCase() === lower)) matches = pool;
    else {
      matches = pool.filter((x) => { const t = x.toLowerCase(); return words.some((w) => t.indexOf(w) === 0 || t.indexOf(" " + w) > -1) || t.indexOf(words.join(" ")) > -1; });
      if (!matches.length) matches = pool;
    }
    matches = matches.slice(0, 5);
    issueBox.innerHTML = "";
    matches.forEach((text) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = text;
      if (lower && lower.indexOf(text.toLowerCase()) > -1) b.classList.add("on");
      issueBox.appendChild(b);
    });
  }
  if (issueBox && issueField) {
    issueField.addEventListener("input", renderIssueSuggest);
    issueField.addEventListener("focus", renderIssueSuggest);
    issueBox.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      const text = b.textContent;
      const cur = issueField.value.trim();
      const textLower = text.toLowerCase();
      if (!cur) issueField.value = text;
      else if (cur.toLowerCase().indexOf(textLower) > -1) { /* already included */ }
      else if (textLower.indexOf(cur.toLowerCase()) > -1) issueField.value = text; // typed filter fragment → autofill the full suggestion
      else issueField.value = cur.replace(/[,\s]+$/, "") + ", " + text;
      issueField.focus({ preventScroll: true });
      const len = issueField.value.length;
      try { issueField.setSelectionRange(len, len); } catch (err) {}
      renderIssueSuggest();
    });
  }
  if (form) {
    form.addEventListener("change", (e) => {
      if (e.target && e.target.name === "service") renderIssueSuggest();
      if (errBox && !errBox.hidden) errBox.hidden = true;
    });
  }

  function renderReview() {
    if (!reviewBox) return;
    const svcs = checkedServices(), prop = radioVal("property"), urg = radioVal("urgency"), issue = fieldVal("issue"), slot = radioVal("slot");
    const name = fieldVal("name"), location = fieldVal("location");
    const line1 = "<b>" + esc(svcs.length ? svcs.join(", ") : "Service not chosen") + "</b>";
    const line2 = esc([prop || "Property not chosen", urg || "Urgency not chosen", slot || "Time not chosen"].join(" · "));
    const line3 = (issue ? "Issue: " + esc(issue) + "<br>" : "") + esc([name || "Name", location || "Location"].join(" · "));
    reviewBox.innerHTML = line1 + "<br>" + line2 + "<br>" + line3;
  }

  function showStep(n, opts) {
    opts = opts || {};
    if (!form) return;
    const dir = opts.direction || 1;
    step = clamp(n, 0, 3);
    $$(".bstep", form).forEach((fs) => {
      const on = Number(fs.dataset.step) === step;
      fs.hidden = !on;
      fs.classList.remove("anim", "back");
      if (on && opts.animate !== false && !reduced) {
        void fs.offsetWidth;
        fs.classList.add("anim"); if (dir < 0) fs.classList.add("back");
      }
    });
    if (prog) prog.style.width = ((step + 1) / 4 * 100) + "%";
    if (stepCount) stepCount.textContent = "Step " + (step + 1) + " of 4";
    if (bookTitle) bookTitle.textContent = STEP_TITLES[step];
    if (backBtn) backBtn.hidden = step === 0;
    if (nextBtn) { nextBtn.hidden = step === 3; nextBtn.textContent = "Continue"; }
    if (submitBtn) { submitBtn.hidden = step !== 3; submitBtn.disabled = false; submitBtn.textContent = "Confirm booking"; }
    if (errBox) errBox.hidden = true;
    if (step === 1) renderIssueSuggest();
    if (step === 3) renderReview();
    if (opts.focus !== false) {
      const active = form.querySelector('.bstep[data-step="' + step + '"]');
      if (active) {
        if (finePointer && opts.focusField) {
          const first = active.querySelector("input:not([type=hidden]), textarea");
          if (first) { first.focus({ preventScroll: true }); return; }
        }
        active.setAttribute("tabindex", "-1");
        active.focus({ preventScroll: true });
      }
    }
  }
  function validate(n) {
    if (n === 0 && checkedServices().length === 0) return "Pick at least one service to continue — choose everything you need.";
    if (n === 1) {
      if (!radioVal("property")) return "Choose your property type.";
      if (!radioVal("urgency")) return "Tell us how urgent it is.";
    }
    if (n === 2 && !radioVal("slot")) return "Pick a time that suits you.";
    if (n === 3) {
      if (fieldVal("name").length < 2) return "Please add your name.";
      if (fieldVal("phone").replace(/\D/g, "").length < 7) return "Please add a valid mobile number.";
      if (fieldVal("location").length < 3) return "Please add your location or area.";
    }
    return "";
  }
  function showBookError(msg) {
    if (!errBox) return;
    errBox.textContent = msg; errBox.hidden = false;
    errBox.classList.remove("shake"); void errBox.offsetWidth; if (!reduced) errBox.classList.add("shake");
  }

  function resetBooking() {
    if (!form) return;
    form.reset();
    $$(".bstep", form).forEach((fs) => fs.classList.remove("anim", "back"));
    if (issueBox) issueBox.innerHTML = "";
    if (errBox) { errBox.hidden = true; errBox.textContent = ""; }
    if (bookTitle) bookTitle.textContent = STEP_TITLES[0];
  }
  function openBooking(service, extras) {
    if (!form || !overlay) return;
    extras = extras || {};
    if (resetTimer) { clearTimeout(resetTimer); resetTimer = null; }
    closeService(true); closeChat(); closeReviewPop();
    hideLead({ silent: true });
    resetBooking();
    let hasSvc = false;
    if (Array.isArray(service)) service.forEach((s) => { if (setService(s)) hasSvc = true; });
    else if (service) hasSvc = setService(service);
    if (extras.property) setRadio("property", extras.property);
    if (extras.urgency) setRadio("urgency", extras.urgency);
    if (extras.slot) setRadio("slot", extras.slot);
    if (extras.location && form.querySelector("[name='location']")) form.querySelector("[name='location']").value = extras.location;
    if (doneBox) doneBox.hidden = true;
    form.hidden = false;
    overlay.hidden = false;
    syncLock();
    const anySvc = hasSvc || checkedServices().length > 0;
    const start = extras.step != null ? extras.step : (anySvc ? 1 : 0);
    renderIssueSuggest();
    showStep(start, { animate: false, focus: false });
    setTimeout(() => {
      if (overlay.hidden) return;
      const active = form.querySelector('.bstep[data-step="' + step + '"]');
      if (active) {
        active.setAttribute("tabindex", "-1");
        if (finePointer && step === 3) { const f = $("#fName"); if (f) f.focus({ preventScroll: true }); }
        else active.focus({ preventScroll: true });
      }
    }, 40);
  }
  function closeBooking() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    syncLock();
    if (svcKey) closeService(true);
    if (!converted() && !leadDismissed()) scheduleLead(10 * 60 * 1000);
    if (resetTimer) clearTimeout(resetTimer);
    resetTimer = setTimeout(() => { if (overlay.hidden) resetBooking(); }, 350);
  }
  let resetTimer = null;

  $$("[data-book]").forEach((b) => b.addEventListener("click", () => openBooking(b.dataset.service || "")));
  $$("[data-close-book]").forEach((b) => b.addEventListener("click", closeBooking));
  if (overlay) overlay.addEventListener("click", (e) => { if (e.target === overlay) closeBooking(); });
  if (backBtn) backBtn.addEventListener("click", () => {
    if (errBox) errBox.hidden = true;
    showStep(step - 1, { direction: -1 });
  });
  if (nextBtn) nextBtn.addEventListener("click", () => {
    const err = validate(step);
    if (err) { showBookError(err); return; }
    showStep(step + 1, { direction: 1 });
  });
  if (form) {
    form.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target && e.target.tagName === "INPUT" && e.target.type !== "checkbox" && e.target.type !== "radio") {
        if (step < 3) { e.preventDefault(); if (nextBtn) nextBtn.click(); }
      }
    });
    form.addEventListener("input", (e) => {
      if (errBox && !errBox.hidden) errBox.hidden = true;
      if (step === 3) renderReview();
      if (e.target && e.target.name === "issue") renderIssueSuggest();
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (submitting) return;
      const err = validate(3);
      if (err) { showBookError(err); return; }
      const payload = collectBooking();
      const waUrl = buildWaUrl(payload);
      const waMsg = buildWaMessage(payload);
      let waLink = null;
      try { waLink = openWa(waUrl); } catch (x) {}
      submitting = true;
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Opening WhatsApp…"; }
      if (errBox) errBox.hidden = true;
      let saved = false;
      // Vercel: bookings go via WhatsApp. No form POST needed.
      submitting = false;
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "Confirm booking"; }
      bookSuccess(payload, waUrl, saved);
    });
  }
  function collectBooking() {
    return {
      services: checkedServices(), property: radioVal("property"), urgency: radioVal("urgency"), issue: fieldVal("issue"),
      slot: radioVal("slot"), name: fieldVal("name"), phone: fieldVal("phone"), location: fieldVal("location")
    };
  }
  function buildWaMessage(p) {
    const lines = [
      "Hi RS Roofing Contractors Uganda, I'd like to book a free roof inspection.",
      "",
      "Name: " + p.name,
      "Phone: " + p.phone
    ];
    lines.push("Location: " + p.location);
    lines.push("Service(s): " + p.services.join(", "));
    lines.push("Property: " + p.property);
    lines.push("Urgency: " + p.urgency);
    if (p.issue) lines.push("Issue: " + p.issue);
    lines.push("Best time: " + p.slot);
    return lines.join("\n");
  }
  function buildWaUrl(p) { return waHref(buildWaMessage(p)); }
  function openWa(url) {
    // Open synchronously inside the submit gesture so mobile browsers allow the new tab.
    const a = document.createElement("a");
    a.href = url; a.target = "_blank"; a.rel = "noopener"; a.style.display = "none";
    document.body.appendChild(a); a.click();
    setTimeout(() => a.remove(), 1200);
  }
  function bookSuccess(p, waUrl, saved) {
    session.set(CONVERTED_KEY, "1");
    clearTimeout(leadTimer); if (lead) lead.hidden = true;
    if (form) form.hidden = true;
    if (doneBox) doneBox.hidden = false;
    const doneWa = $("#doneWa"), doneText = $("#doneText");
    if (doneWa) doneWa.href = waUrl;
    const first = (p.name.split(/\s+/)[0] || "there");
    if (doneText) doneText.textContent = "Almost there, " + first + ". WhatsApp should have opened with your details — just press send. If it didn't open, tap the button below." + (saved ? " Your request is saved too." : "");
    if (doneWa) doneWa.focus({ preventScroll: true });
  }

  /* ==========================================================================
     LEAD POPUP — first after 15s, then every 10 min until booked or dismissed
     ========================================================================== */
  const lead = $("#leadPop");
  let leadTimer = null;
  function scheduleLead(delay) {
    clearTimeout(leadTimer);
    if (!lead || converted() || leadDismissed()) return;
    leadTimer = setTimeout(showLead, delay);
  }
  function showLead() {
    if (!lead || converted() || leadDismissed()) return;
    if ((overlay && !overlay.hidden) || (svcModal && !svcModal.hidden) || ($("#chatPanel") && !$("#chatPanel").hidden)) { scheduleLead(30000); return; }
    lead.hidden = false;
    const b = lead.querySelector("[data-book]"); if (b) b.focus({ preventScroll: true });
  }
  function hideLead(opts) {
    opts = opts || {};
    if (!lead) return;
    if (!lead.hidden) lead.hidden = true;
    if (opts.dismiss) { session.set(DISMISSED_KEY, "1"); clearTimeout(leadTimer); }
    else if (opts.silent) { /* keep whatever timer was set */ }
  }
  if (lead) {
    $$("[data-close-lead]", lead).forEach((b) => b.addEventListener("click", () => hideLead({ dismiss: true })));
    lead.addEventListener("click", (e) => { if (e.target === lead) hideLead({ dismiss: true }); });
  }

  /* ==========================================================================
     REVIEW FAB (left) — star popover → Google review or private feedback
     ========================================================================== */
  const reviewFab = $("#reviewFab"), reviewPop = $("#reviewPop"), rpGo = $("#rpGo"), rpNote = $("#rpNote");
  const rpStars = $$("#rpStars button");
  let rating = 5;
  function setRating(n) {
    rating = clamp(Number(n) || 5, 1, 5);
    rpStars.forEach((b) => {
      const k = Number(b.dataset.star);
      b.classList.toggle("on", k <= rating);
      b.setAttribute("aria-checked", String(k === rating));
    });
    if (!rpGo) return;
    if (rating >= 4) {
      rpGo.href = REVIEW_URL; rpGo.target = "_blank"; rpGo.rel = "noopener";
      rpGo.innerHTML = 'Post review on Google <span aria-hidden="true">↗</span>';
      if (rpNote) rpNote.textContent = rating === 5 ? "5 stars — thank you! Your review helps other homeowners find us." : "Great — 4 stars and up goes straight to our Google listing.";
    } else {
      rpGo.removeAttribute("target");
      rpGo.href = waHref("Hi, I'd like to share some feedback about the work: ");
      rpGo.textContent = "Send private feedback";
      if (rpNote) rpNote.textContent = "Sorry we missed the mark — tell us privately and we'll put it right.";
    }
  }
  function openReviewPop() {
    if (!reviewPop || !reviewFab) return;
    closeChat(); closeService(true);
    setRating(rating);
    reviewPop.hidden = false; reviewFab.setAttribute("aria-expanded", "true");
    placeFloating();
  }
  function closeReviewPop() {
    if (!reviewPop || reviewPop.hidden) return;
    reviewPop.hidden = true; resetFloat(reviewPop); if (reviewFab) reviewFab.setAttribute("aria-expanded", "false");
  }
  if (reviewFab && reviewPop) {
    reviewFab.addEventListener("click", () => { if (reviewPop.hidden) openReviewPop(); else closeReviewPop(); });
    const rpClose = $("#reviewPopClose"); if (rpClose) rpClose.addEventListener("click", closeReviewPop);
    rpStars.forEach((b) => {
      b.addEventListener("click", () => setRating(b.dataset.star));
      b.addEventListener("mouseenter", () => { rpStars.forEach((x) => x.classList.toggle("on", Number(x.dataset.star) <= Number(b.dataset.star))); });
    });
    const starWrap = $("#rpStars");
    if (starWrap) starWrap.addEventListener("mouseleave", () => setRating(rating));
    document.addEventListener("click", (e) => { if (!reviewPop.hidden && !reviewPop.contains(e.target) && !reviewFab.contains(e.target)) closeReviewPop(); });
    setRating(5);
  }

  /* ==========================================================================
     LOCAL MAP — live Google map when online, local SVG fallback offline
     (plus zoom), with direct Google Maps links for the real listing.
     ========================================================================== */
  const mapView = $("#mapView"), mapZoomEl = $("#mapZoom");
  const mapIframe = $("#mapIframe"), mapFallback = $("#mapFallback");
  let mapZoom = 1;
  function setMapZoom(z) {
    mapZoom = clamp(z, 1, 2.8);
    if (mapView) mapView.style.transform = "scale(" + mapZoom.toFixed(3) + ")";
  }
  function syncMapSource() {
    const online = navigator.onLine !== false;
    if (mapIframe) mapIframe.hidden = !online;
    if (mapFallback) mapFallback.hidden = online;
  }
  if (mapIframe || mapFallback) {
    syncMapSource();
    window.addEventListener("online", syncMapSource);
    window.addEventListener("offline", syncMapSource);
  }
  if (mapZoomEl) {
    $$("[data-map]", mapZoomEl).forEach((b) => b.addEventListener("click", () => {
      const act = b.dataset.map;
      if (act === "in") setMapZoom(mapZoom + 0.45);
      else if (act === "out") setMapZoom(mapZoom - 0.45);
      else setMapZoom(1);
    }));
  }

  /* ==========================================================================
     CHAT (right bubble) — Gemini via Vercel Function (/api/chat), typing dots, min delay
     ========================================================================== */
  const chatPanel = $("#chatPanel"), chatLog = $("#chatLog"), chatForm = $("#chatForm"), chatInput = $("#chatInput");
  const chatSend = $("#chatSend"), chatFab = $("#chatFab");
  const CHAT_GREETING = "Short answers only. Leak, cost, lifespan — ask away. For a firm price, book a free inspection.";
  const messages = [{ role: "model", content: CHAT_GREETING }];
  let chatBusy = false, chatGreeted = false;

  function renderMsg(role, text) {
    if (!chatLog) return null;
    const d = document.createElement("div");
    d.className = "msg " + (role === "user" ? "user" : "bot");
    d.textContent = text;
    chatLog.appendChild(d); chatLog.scrollTop = chatLog.scrollHeight;
    return d;
  }
  function showTyping() {
    if (!chatLog) return null;
    const d = document.createElement("div");
    d.className = "msg bot typing";
    d.setAttribute("role", "status");
    d.innerHTML = '<span class="typing-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="sr-only">Assistant is typing…</span>';
    chatLog.appendChild(d); chatLog.scrollTop = chatLog.scrollHeight;
    return d;
  }
  function localAnswer(q) {
    const t = q.toLowerCase();
    if (/book|inspect|quote|call/.test(t)) return "Tap “Book” in the top bar — 4 quick questions, then we confirm by phone. Free, no obligation.";
    if (/leak|drip|water|emergency|urgent/.test(t)) return "Bucket under the drip. Water near lights or fuse box? Switch those circuits off. Then book an emergency inspection — we make it watertight first.";
    if (/cost|price|new roof|replace/.test(t)) return "A Uganda re-roof is priced by size, material, access and roof condition. A firm quote needs a free inspection and measure-up.";
    if (/flat|epdm|felt/.test(t)) return "EPDM flat roof: ~25–40 years if installed well. Felt: ~10–20 years. Ponding water shortens both.";
    if (/tile|slate|last|long/.test(t)) return "Concrete tiles 30–40 yrs · clay 50+ · natural slate 60–100+. The underlay usually fails first.";
    if (/chimney|lead|flash/.test(t)) return "Most chimney leaks are failed lead flashing or pointing. Repointing + new lead usually fixes it without touching the stack.";
    if (/gutter|fascia|soffit/.test(t)) return "Blocked or cracked guttering pushes water into fascia and walls. Replacement is usually one to two days.";
    if (/repair|broken|slipped|tile fell|storm/.test(t)) return "A few slipped or broken tiles: usually a small repair. Widespread slipping points to membrane or fixing failure — needs an inspection.";
    return "Tell me the symptom (where's the drip? when does it appear?) and the property type — or tap “Book” and we'll diagnose it properly, free.";
  }
  async function sendChat(text) {
    const q = String(text || "").trim();
    if (!q || chatBusy) return;
    chatBusy = true;
    if (chatInput) chatInput.disabled = true;
    if (chatSend) chatSend.disabled = true;
    renderMsg("user", q);
    messages.push({ role: "user", content: q });
    const typing = showTyping();
    const started = performance.now();
    const minDelay = reduced ? 250 : 1000;
    let reply = "";
    try {
      const ctrl = new AbortController();
      const to = setTimeout(() => ctrl.abort(), 9000);
      const res = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: messages.slice(-8) }), signal: ctrl.signal
      });
      clearTimeout(to);
      if (res.ok) { const j = await res.json(); if (j && j.reply) reply = String(j.reply).trim(); }
    } catch (e) { /* offline preview or function unavailable → local answer */ }
    if (!reply) reply = localAnswer(q);
    const wait = Math.max(0, minDelay - (performance.now() - started));
    if (wait) await sleep(wait);
    if (typing) typing.remove();
    messages.push({ role: "model", content: reply });
    renderMsg("bot", reply);
    chatBusy = false;
    if (chatInput) chatInput.disabled = false;
    if (chatSend) chatSend.disabled = false;
    if (chatPanel && !chatPanel.hidden && finePointer) chatInput && chatInput.focus({ preventScroll: true });
  }
  function closeChat() {
    if (!chatPanel || chatPanel.hidden) return;
    chatPanel.hidden = true; resetFloat(chatPanel);
    if (chatFab) { chatFab.setAttribute("aria-expanded", "false"); chatFab.classList.remove("open"); }
  }
  function openChat() {
    if (!chatPanel) return;
    closeReviewPop();
    chatPanel.hidden = false;
    if (chatFab) { chatFab.setAttribute("aria-expanded", "true"); chatFab.classList.add("open"); }
    if (!chatGreeted) { chatGreeted = true; renderMsg("bot", CHAT_GREETING); }
    if (chatInput && finePointer) chatInput.focus({ preventScroll: true });
    if (chatLog) chatLog.scrollTop = chatLog.scrollHeight;
    placeFloating();
  }
  if (chatFab && chatPanel) {
    chatFab.addEventListener("click", () => { if (chatPanel.hidden) openChat(); else closeChat(); });
    const cc = $("#chatClose"); if (cc) cc.addEventListener("click", closeChat);
    if (chatForm) chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (chatBusy || !chatInput) return;
      const v = chatInput.value; chatInput.value = ""; sendChat(v);
    });
    $$(".chat-quick button").forEach((b) => b.addEventListener("click", () => {
      if (/book/i.test(b.textContent)) { closeChat(); openBooking(""); return; }
      sendChat(b.textContent.trim());
    }));
  }

  /* ---------- keep open floating panels clear of the hero booking bar ---------- */
  const heroBar = document.getElementById("search");
  let floatRaf = 0;
  function resetFloat(el) { if (!el) return; el.style.bottom = ""; el.style.maxHeight = ""; el.style.overflowY = ""; }
  function placeFloating() {
    const vh = window.innerHeight || root.clientHeight || 0;
    if (vh <= 0) return;
    const bar = heroBar ? heroBar.getBoundingClientRect() : null;
    const barOn = !!(bar && bar.width > 0 && bar.height > 0 && bar.bottom > 0 && bar.top < vh);
    const fit = (el, scrollable) => {
      if (!el || el.hidden) return;
      resetFloat(el);
      const h = el.offsetHeight;
      const r = el.getBoundingClientRect();
      const base = parseFloat(getComputedStyle(el).bottom) || 0;
      let bottomEdge = vh - base;                       // y of the panel's bottom edge
      if (bottomEdge - h < 8) bottomEdge = h + 8;       // keep the top on-screen on short viewports
      if (barOn && r.width > 0 && r.left < bar.right && r.right > bar.left) {
        const cleared = bar.top - 8;                    // sit just above the hero booking bar
        if (cleared >= 188) {
          bottomEdge = Math.min(bottomEdge, cleared);
          if (bottomEdge - 8 < h) {                     // not enough height → shrink & scroll inside
            el.style.maxHeight = Math.floor(bottomEdge - 8) + "px";
            if (scrollable) el.style.overflowY = "auto";
          }
        }
      }
      el.style.bottom = Math.max(0, vh - bottomEdge) + "px";
    };
    fit(reviewPop, true);
    fit(chatPanel, false);
  }
  function scheduleFloat() {
    if (floatRaf) return;
    floatRaf = requestAnimationFrame(() => { floatRaf = 0; placeFloating(); });
  }
  window.addEventListener("scroll", scheduleFloat, { passive: true });
  window.addEventListener("resize", scheduleFloat);

  /* ---------- global Escape + hash booking deep-links ---------- */
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (svcModal && !svcModal.hidden) closeService();
    else if (overlay && !overlay.hidden) closeBooking();
    else if (reviewPop && !reviewPop.hidden) closeReviewPop();
    else if (lead && !lead.hidden) hideLead({ dismiss: true });
    else if (chatPanel && !chatPanel.hidden) closeChat();
  });

  /* service-page deep link: index.html?service=Roof%20repair%20%2F%20leak */
  try {
    const params = new URLSearchParams(location.search);
    const svc = params.get("service");
    if (svc) setTimeout(() => openBooking(svc), 350);
  } catch (e) {}

  /* first lead popup: 15s after load (60s for reduced-motion users) */
  scheduleLead(reduced ? 60000 : 15000);
})();
