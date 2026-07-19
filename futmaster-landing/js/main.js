/* ============ FUTMASTER — experiência de rolagem 3D ============ */
(function () {
  "use strict";

  gsap.registerPlugin(ScrollTrigger);

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) document.body.classList.add("reduced");

  /* ---------- Lenis smooth scroll ---------- */
  var lenis = null;
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* âncoras internas via Lenis */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: 0 });
      else target.scrollIntoView();
    });
  });

  /* ---------- sequência de quadros ---------- */
  var FRAME_COUNT = 121;
  var framePath = function (i) {
    return "assets/frames/f_" + String(i + 1).padStart(3, "0") + ".webp";
  };

  var canvas = document.getElementById("heroCanvas");
  var ctx = canvas.getContext("2d");
  var images = new Array(FRAME_COUNT);
  var loadedCount = 0;
  var current = { frame: 0 };

  var loader = document.getElementById("loader");
  var loaderPct = document.getElementById("loaderPct");
  var loaderHidden = false;

  function hideLoader() {
    if (loaderHidden) return;
    loaderHidden = true;
    loader.classList.add("is-done");
    document.body.classList.remove("is-loading");
  }

  function onFrameLoaded() {
    loadedCount++;
    var pct = Math.round((loadedCount / FRAME_COUNT) * 100);
    if (loaderPct) loaderPct.textContent = pct + "%";
    if (loadedCount === 1) drawFrame(0);
    /* libera a página quando o começo da sequência está pronto */
    if (pct >= 35) hideLoader();
    if (loadedCount === FRAME_COUNT) hideLoader();
  }

  for (var i = 0; i < FRAME_COUNT; i++) {
    (function (idx) {
      var img = new Image();
      img.onload = onFrameLoaded;
      img.onerror = onFrameLoaded;
      img.src = framePath(idx);
      images[idx] = img;
    })(i);
  }
  /* segurança: nunca prender o visitante no loader */
  setTimeout(hideLoader, 8000);

  /* desenha cobrindo o viewport (object-fit: cover) */
  function drawFrame(index) {
    var img = images[index];
    /* recua até o quadro carregado mais próximo */
    var j = index;
    while (j > 0 && !(images[j] && images[j].complete && images[j].naturalWidth)) j--;
    img = images[j];
    if (!img || !img.complete || !img.naturalWidth) return;

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cw = canvas.clientWidth * dpr;
    var ch = canvas.clientHeight * dpr;
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    var scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    var w = img.naturalWidth * scale;
    var h = img.naturalHeight * scale;
    ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
  }

  window.addEventListener("resize", function () {
    drawFrame(Math.round(current.frame));
  });

  /* ---------- hero: pin + scrub ---------- */
  if (!reduced) {
    var heroTl = gsap.timeline({
      scrollTrigger: {
        trigger: "#heroStage",
        start: "top top",
        end: "+=380%",
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        onUpdate: function (self) {
          document.body.classList.toggle("on-dark", self.progress > 0.82);
        }
      }
    });

    /* quadros sincronizados com a rolagem (0 → 1 do pin) */
    heroTl.to(current, {
      frame: FRAME_COUNT - 1,
      ease: "none",
      duration: 1,
      onUpdate: function () { drawFrame(Math.round(current.frame)); }
    }, 0);

    /* estágios de texto — posições relativas ao progresso do pin */
    var stage = function (sel) { return "#heroStage .hero__text--" + sel; };
    gsap.set(stage(1), { opacity: 1 });

    heroTl.to(stage(1), { opacity: 0, y: -60, ease: "power1.in", duration: 0.10 }, 0.10)
      .fromTo(stage(2), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.08 }, 0.20)
      .to(stage(2), { opacity: 0, y: -40, duration: 0.08 }, 0.34)
      .fromTo(stage(3), { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.08 }, 0.42)
      .to(stage(3), { opacity: 0, y: -40, duration: 0.08 }, 0.58)
      .fromTo(stage(4), { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.09 }, 0.68)
      .to(stage(4), { opacity: 0, scale: 1.06, duration: 0.08 }, 0.82)
      /* mergulho no escuro ao atravessar o núcleo */
      .to("#heroStage .hero__blackout", { opacity: 1, ease: "power2.in", duration: 0.14 }, 0.86);
  } else {
    /* movimento reduzido: quadro estático e página normal */
    var mid = Math.floor(FRAME_COUNT * 0.3);
    var tryDraw = setInterval(function () {
      if (images[mid] && images[mid].complete) { drawFrame(mid); clearInterval(tryDraw); }
    }, 200);
    document.body.classList.add("on-dark");
  }

  /* ---------- reveals ---------- */
  if (!reduced) {
    gsap.utils.toArray("[data-reveal]").forEach(function (el) {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 86%" }
      });
    });

    /* parallax nas imagens marcadas */
    gsap.utils.toArray("[data-parallax]").forEach(function (img) {
      gsap.fromTo(img, { yPercent: -10 }, {
        yPercent: 4, ease: "none",
        scrollTrigger: { trigger: img.closest("figure") || img, start: "top bottom", end: "bottom top", scrub: true }
      });
    });

    /* zoom suave nas mídias marcadas */
    gsap.utils.toArray("[data-zoom]").forEach(function (img) {
      gsap.fromTo(img, { scale: 1.18 }, {
        scale: 1, ease: "none",
        scrollTrigger: { trigger: img, start: "top bottom", end: "center center", scrub: true }
      });
    });

    /* dashboard: leve zoom de entrada */
    gsap.fromTo("#dashMock", { scale: 0.94 }, {
      scale: 1, ease: "none",
      scrollTrigger: { trigger: "#dashMock", start: "top 90%", end: "top 40%", scrub: true }
    });

    /* ---------- galeria horizontal ---------- */
    var track = document.getElementById("galleryTrack");
    if (track) {
      var pinWrap = track.parentElement;
      var horiz = function () { return -(track.scrollWidth - window.innerWidth); };
      gsap.to(track, {
        x: horiz, ease: "none",
        scrollTrigger: {
          trigger: pinWrap,
          start: "top top",
          end: function () { return "+=" + (track.scrollWidth - window.innerWidth); },
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true
        }
      });
    }
  }

  /* recalcula depois que tudo carrega (imagens mudam alturas) */
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
