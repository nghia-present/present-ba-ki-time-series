(function () {
  "use strict";

  const STAGE_W = 1920;
  const STAGE_H = 1080;
  const IDLE_MS = 2000;

  const stage = document.getElementById("stage");
  const counterEl = document.getElementById("slide-counter");
  const progressBar = document.getElementById("progress-bar");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const btnFs = document.getElementById("btn-fs");
  const slideEls = Array.from(document.querySelectorAll(".slide"));
  const totalSlides = slideEls.length;

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const state = {
    slide: 1,
    step: 0,
    scale: 1
  };

  let controllers = {};
  let idleTimer = null;
  let touchStartX = null;
  let touchStartY = null;

  function prefersReducedMotion() {
    return reducedMotionQuery.matches;
  }

  function maxStepOf(slideNum) {
    const el = slideEls[slideNum - 1];
    return el ? Number(el.dataset.steps || 0) : 0;
  }

  function clampSlide(n) {
    return Math.max(1, Math.min(totalSlides, Math.floor(n) || 1));
  }

  function clampStep(slideNum, s) {
    const maxS = maxStepOf(slideNum);
    return Math.max(0, Math.min(maxS, Math.floor(s) || 0));
  }

  function computeScale() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (vh > vw) {
      // Portrait: fit stage width so slides stay readable
      return vw / STAGE_W;
    }
    return Math.min(vw / STAGE_W, vh / STAGE_H);
  }

  function applyScale() {
    const scale = computeScale();
    state.scale = scale;
    stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
    const ctrl = controllers[state.slide];
    if (ctrl && typeof ctrl.resize === "function") {
      ctrl.resize(scale, window.devicePixelRatio || 1);
    }
  }

  function parseHash() {
    const raw = window.location.hash.replace(/^#/, "").trim();
    if (!raw) return null;
    const m = raw.match(/^(\d+)(?:\.(\d+))?$/);
    if (!m) return null;
    const s = clampSlide(Number(m[1]));
    const st = m[2] !== undefined ? clampStep(s, Number(m[2])) : 0;
    return { slide: s, step: st };
  }

  function updateHash(slideNum, stepNum) {
    const target = stepNum > 0 ? `#${slideNum}.${stepNum}` : `#${slideNum}`;
    if (window.location.hash === target) return;
    try {
      window.history.replaceState(null, "", target);
    } catch (_) {
      // Ignore restricted history API contexts
    }
  }

  function applyBuildClasses(slideEl, step, animate) {
    if (!animate) {
      slideEl.classList.add("no-anim");
    } else {
      slideEl.classList.remove("no-anim");
    }
    const buildEls = slideEl.querySelectorAll("[data-build]");
    buildEls.forEach((el) => {
      const need = Number(el.dataset.build);
      if (step >= need) {
        el.classList.add("is-shown");
      } else {
        el.classList.remove("is-shown");
      }
    });
    if (!animate) {
      // Force layout flush so instant states commit without transitions
      void slideEl.offsetWidth;
    }
  }

  function finishCurrentAnimation() {
    const ctrl = controllers[state.slide];
    if (ctrl && typeof ctrl.finish === "function") {
      ctrl.finish();
    }
  }

  function goTo(slideNum, stepNum, opts) {
    const options = opts || {};
    const targetSlide = clampSlide(slideNum);
    const targetStep = clampStep(targetSlide, stepNum);
    const doAnimate = Boolean(options.animate) && !prefersReducedMotion();

    // Always finish any running animation cleanly before changing state
    finishCurrentAnimation();

    const changingSlide = targetSlide !== state.slide || !options.initialized;
    const prevSlideEl = slideEls[state.slide - 1];
    const nextSlideEl = slideEls[targetSlide - 1];

    if (changingSlide) {
      slideEls.forEach((el, idx) => {
        const isTarget = idx + 1 === targetSlide;
        if (!doAnimate) {
          el.classList.add("no-transition");
        } else {
          el.classList.remove("no-transition");
        }
        el.classList.toggle("is-active", isTarget);
        if (isTarget) {
          el.removeAttribute("inert");
          el.setAttribute("aria-hidden", "false");
        } else {
          el.setAttribute("inert", "");
          el.setAttribute("aria-hidden", "true");
        }
      });
      if (!doAnimate && nextSlideEl) {
        void nextSlideEl.offsetWidth;
      }
    }

    state.slide = targetSlide;
    state.step = targetStep;

    applyBuildClasses(nextSlideEl, targetStep, doAnimate && !changingSlide);

    counterEl.textContent = `${targetSlide} / ${totalSlides}`;
    progressBar.style.transform = `scaleX(${targetSlide / totalSlides})`;
    btnPrev.disabled = targetSlide === 1 && targetStep === 0;
    btnNext.disabled = targetSlide === totalSlides && targetStep === maxStepOf(totalSlides);

    updateHash(targetSlide, targetStep);

    const ctrl = controllers[targetSlide];
    if (ctrl && typeof ctrl.render === "function") {
      ctrl.render(targetStep, {
        animate: doAnimate,
        scale: state.scale,
        dpr: window.devicePixelRatio || 1
      });
    }

    if (changingSlide && prevSlideEl && prevSlideEl !== nextSlideEl) {
      const prevCtrl = controllers[Number(prevSlideEl.dataset.slide)];
      if (prevCtrl && typeof prevCtrl.finish === "function") {
        prevCtrl.finish();
      }
    }
  }

  function next() {
    finishCurrentAnimation();
    const maxS = maxStepOf(state.slide);
    if (state.step < maxS) {
      goTo(state.slide, state.step + 1, { animate: true, initialized: true });
    } else if (state.slide < totalSlides) {
      goTo(state.slide + 1, 0, { animate: true, initialized: true });
    }
  }

  function prev() {
    finishCurrentAnimation();
    if (state.step > 0) {
      goTo(state.slide, state.step - 1, { animate: false, initialized: true });
    } else if (state.slide > 1) {
      const prevSlide = state.slide - 1;
      goTo(prevSlide, maxStepOf(prevSlide), { animate: false, initialized: true });
    }
  }

  function toggleFullscreen() {
    const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
    if (!fsEl) {
      const req = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
      if (req) {
        Promise.resolve(req.call(document.documentElement)).catch(() => {});
      }
    } else {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) {
        Promise.resolve(exit.call(document)).catch(() => {});
      }
    }
  }

  function syncFullscreenButton() {
    const active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    btnFs.setAttribute("aria-pressed", active ? "true" : "false");
    btnFs.textContent = active ? "Exit fullscreen" : "Fullscreen";
  }

  function wakePointer() {
    document.body.classList.remove("is-idle");
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      document.body.classList.add("is-idle");
    }, IDLE_MS);
  }

  function onKeyDown(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.repeat) { if (e.key !== "Tab") e.preventDefault(); return; }

    const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
    const isInteractive = tag === "button" || tag === "a";

    if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") {
      e.preventDefault();
      next();
    } else if (e.key === " " && !e.shiftKey) {
      if (tag === "button") return;
      e.preventDefault();
      next();
    } else if (e.key === "Enter") {
      if (isInteractive) return;
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      prev();
    } else if (e.key === " " && e.shiftKey) {
      e.preventDefault();
      prev();
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(1, 0, { animate: true, initialized: true });
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(totalSlides, maxStepOf(totalSlides), { animate: false, initialized: true });
    } else if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      toggleFullscreen();
    }
  }

  function onTouchStart(e) {
    if (e.touches.length !== 1) { touchStartX = null; return; }
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    wakePointer();
  }

  function onTouchEnd(e) {
    if (touchStartX === null || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    touchStartX = null;
    touchStartY = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) next();
      else prev();
    }
  }

  function init() {
    applyScale();

    if (window.SLIDES && typeof window.SLIDES.initAll === "function") {
      controllers = window.SLIDES.initAll(state.scale, window.devicePixelRatio || 1) || {};
    }

    const fromHash = parseHash();
    if (fromHash) {
      goTo(fromHash.slide, fromHash.step, { animate: false, initialized: false });
    } else {
      goTo(1, 0, { animate: true, initialized: false });
    }

    window.addEventListener("resize", applyScale);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("hashchange", () => {
      const target = parseHash();
      if (target) {
        goTo(target.slide, target.step, { animate: false, initialized: true });
      }
    });

    document.addEventListener("fullscreenchange", syncFullscreenButton);
    document.addEventListener("webkitfullscreenchange", syncFullscreenButton);

    window.addEventListener("mousemove", wakePointer, { passive: true });
    window.addEventListener("pointerdown", wakePointer, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });

    btnPrev.addEventListener("click", () => {
      prev();
      btnPrev.blur();
    });
    btnNext.addEventListener("click", () => {
      next();
      btnNext.blur();
    });
    btnFs.addEventListener("click", () => {
      toggleFullscreen();
      btnFs.blur();
    });

    wakePointer();
  }

  window.DECK = {
    goTo: (s, st, anim) => goTo(s, st, { animate: Boolean(anim), initialized: true }),
    next,
    prev,
    maxStep: maxStepOf,
    get state() {
      return { slide: state.slide, step: state.step, scale: state.scale };
    },
    totalSlides
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
