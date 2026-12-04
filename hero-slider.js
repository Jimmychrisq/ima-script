
(() => {
  'use strict';

  // ============================
  // 1. Configuration
  // ============================

  const SECTION_ID = 'zHBnDF';
  const INTERVAL = 6000;
  const OVERLAY = 0.25;

  const BASE = 'https://assets.zyrosite.com/VGO88ANwtfczskUT/';

  const images = [
    'whatsapp-image-2026-11-16-at-20.55.40-72AnPlg9YulmyvWI.jpeg',
    'whatsapp-image-2026-11-16-at-20.55.38-6y9aoBlpHGFA78vb.jpeg',
    'whatsapp-image-2026-11-16-at-20.55.38-4-WjwLGkEHCmw7V5m6.jpeg',
    'whatsapp-image-2026-11-16-at-20.55.37-1-F1TNfpNr2QRsHlo4.jpeg'
  ].map(name => BASE + name);

  if (window.imaHeroV2) return;
  window.imaHeroV2 = true;

  // ============================
  // 2. CSS
  // ============================

  const style = document.createElement('style');

  style.textContent = `
    #${SECTION_ID} .ima-v2-stage {
      position: absolute;
      inset: 0;
      overflow: hidden;
      z-index: 1;
      pointer-events: none;
    }

    #${SECTION_ID} .ima-v2-track {
      display: flex;
      width: 100%;
      height: 100%;
      transition: transform .85s ease-in-out;
    }

    #${SECTION_ID} .ima-v2-slide {
      flex: 0 0 100%;
      min-width: 0;
      height: 100%;
      overflow: hidden;
      position: relative;
    }

    #${SECTION_ID} .ima-v2-slide img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      display: block;
    }

    #${SECTION_ID} .ima-v2-slide.active img {
      animation: imaV2Zoom 7s linear both;
    }

    #${SECTION_ID} .ima-v2-slide.active:nth-child(even) img {
      animation-name: imaV2Pan;
    }

    @keyframes imaV2Zoom {
      from {
        transform: scale(1.02);
      }
      to {
        transform: scale(1.22);
      }
    }

    @keyframes imaV2Pan {
      from {
        transform: scale(1.2) translateX(-5%);
      }
      to {
        transform: scale(1.2) translateX(5%);
      }
    }

    #${SECTION_ID} .ima-v2-shade {
      position: absolute;
      inset: 0;
      background: rgba(0,0,0,${OVERLAY});
    }

    #${SECTION_ID} .ima-v2-controls {
      position: absolute;
      inset: 0;
      z-index: 100;
      pointer-events: none;
    }

    #${SECTION_ID} .ima-v2-controls button {
      pointer-events: auto;
      cursor: pointer;
      color: white;
      background: rgba(0,0,0,.5);
      border: 1px solid #fff9;
      padding: 0;
    }

    #${SECTION_ID} .ima-v2-arrow {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: 42px;
      height: 42px;
      border-radius: 50%;
      font-size: 28px;
    }

    #${SECTION_ID} .ima-v2-prev {
      left: 12px;
    }

    #${SECTION_ID} .ima-v2-next {
      right: 12px;
    }

    #${SECTION_ID} .ima-v2-bottom {
      position: absolute;
      bottom: 12px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      gap: 10px;
    }

    #${SECTION_ID} .ima-v2-dot {
      width: 12px;
      height: 12px;
      border-radius: 20px;
    }

    #${SECTION_ID} .ima-v2-dot.active {
      background: white;
      width: 24px;
    }

    #${SECTION_ID} .ima-v2-pause {
      border-radius: 6px;
      min-width: 30px;
      height: 28px;
    }

    @media (max-width: 768px) {
      #${SECTION_ID} .ima-v2-arrow {
        width: 32px;
        height: 32px;
        font-size: 22px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      #${SECTION_ID} .ima-v2-track {
        transition: none;
      }

      #${SECTION_ID} .ima-v2-slide img {
        animation: none !important;
      }
    }
  `;

  document.head.append(style);

  let current = null;
  let readyImages = [];

  const reduced = matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  // ============================
  // 3. Mount slider
  // ============================

  function mount() {

    const section = document.getElementById(SECTION_ID);

    const original = section?.querySelector(
      '.block-background__image'
    );

    const host =
      original?.closest('picture')?.parentElement ||
      original?.parentElement;

    if (
      !section ||
      !host ||
      host === section ||
      !readyImages.length
    ) return;

    // Check actual components instead of dataset

    if (
      current &&
      current.section === section &&
      current.host === host &&
      host.contains(current.stage) &&
      section.contains(current.controls) &&
      current.stage.querySelectorAll(
        '.ima-v2-slide'
      ).length === readyImages.length &&
      current.controls.querySelectorAll(
        '.ima-v2-arrow'
      ).length === 2
    ) return;

    current?.cleanup();

    // Keep original Hostinger background

    const oldHostPosition = host.style.position;
    const oldSectionPosition = section.style.position;

    if (getComputedStyle(host).position === 'static') {
      host.style.position = 'relative';
    }

    if (getComputedStyle(section).position === 'static') {
      section.style.position = 'relative';
    }

    function make(tag, cls, parent) {
      const el = document.createElement(tag);
      el.className = cls;

      if (parent) parent.append(el);

      return el;
    }

    const stage = make('div', 'ima-v2-stage');

    stage.setAttribute('aria-hidden', 'true');

    const track = make(
      'div',
      'ima-v2-track',
      stage
    );

    readyImages.forEach(url => {

      const slide = make(
        'div',
        'ima-v2-slide',
        track
      );

      const img = make('img', '', slide);

      img.alt = '';
      img.src = url;

    });

    make('div', 'ima-v2-shade', stage);

    host.append(stage);

    // ============================
    // 4. Navigation controls
    // ============================

    const controls = make(
      'div',
      'ima-v2-controls'
    );

    function button(cls, label, txt, parent) {

      const b = make('button', cls, parent);

      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.textContent = txt;

      return b;
    }

    const prev = button(
      'ima-v2-arrow ima-v2-prev',
      'Previous slide',
      '‹',
      controls
    );

    const next = button(
      'ima-v2-arrow ima-v2-next',
      'Next slide',
      '›',
      controls
    );

    const bottom = make(
      'div',
      'ima-v2-bottom',
      controls
    );

    const dots = readyImages.map((_, i) =>
      button(
        'ima-v2-dot',
        `Slide ${i + 1}`,
        '',
        bottom
      )
    );

    const pause = button(
      'ima-v2-pause',
      'Pause slideshow',
      'Ⅱ',
      bottom
    );

    section.append(controls);

    let index = 0;
    let timer = null;
    let paused = reduced;
    let x = 0;
    let y = 0;

    // ============================
    // 5. Slide switching
    // ============================

    function show(i) {

      index =
        (i + readyImages.length) %
        readyImages.length;

      track.style.transform =
        `translateX(-${index * 100}%)`;

      [...track.children].forEach((s, j) => {
        s.classList.toggle('active', j === index);
      });

      dots.forEach((d, j) => {

        d.classList.toggle('active', j === index);

        if (j === index) {
          d.setAttribute('aria-current', 'true');
        } else {
          d.removeAttribute('aria-current');
        }

      });
    }

    function restart() {

      clearInterval(timer);

      if (
        !paused &&
        !document.hidden &&
        readyImages.length > 1
      ) {
        timer = setInterval(
          () => show(index + 1),
          INTERVAL
        );
      }
    }

    function go(i) {
      show(i);
      restart();
    }

    function updatePause() {

      pause.textContent = paused ? '▶' : 'Ⅱ';

      pause.setAttribute(
        'aria-label',
        paused ? 'Play slideshow' : 'Pause slideshow'
      );

      stage.querySelectorAll('img').forEach(img => {
        img.style.animationPlayState =
          paused ? 'paused' : 'running';
      });
    }

    prev.onclick = () => go(index - 1);

    next.onclick = () => go(index + 1);

    dots.forEach((d, i) => {
      d.onclick = () => go(i);
    });

    pause.onclick = () => {
      paused = !paused;
      updatePause();
      restart();
    };

    // ============================
    // 6. Mobile swipe
    // ============================

    const start = e => {
      x = e.touches[0].clientX;
      y = e.touches[0].clientY;
    };

    const end = e => {

      const dx = e.changedTouches[0].clientX - x;
      const dy = e.changedTouches[0].clientY - y;

      if (
        Math.abs(dx) > 50 &&
        Math.abs(dx) > Math.abs(dy)
      ) {
        go(index + (dx < 0 ? 1 : -1));
      }
    };

    section.addEventListener(
      'touchstart',
      start,
      { passive: true }
    );

    section.addEventListener(
      'touchend',
      end,
      { passive: true }
    );

    document.addEventListener(
      'visibilitychange',
      restart
    );

    // ============================
    // 7. Cleanup and recovery
    // ============================

    current = {
      section,
      host,
      stage,
      controls,

      cleanup() {

        clearInterval(timer);

        section.removeEventListener(
          'touchstart',
          start
        );

        section.removeEventListener(
          'touchend',
          end
        );

        document.removeEventListener(
          'visibilitychange',
          restart
        );

        stage.remove();
        controls.remove();

        host.style.position = oldHostPosition;
        section.style.position = oldSectionPosition;
      }
    };

    show(0);
    updatePause();
    restart();

    console.log(
      'IMA Hero V2 ready',
      readyImages.length
    );
  }

  // ============================
  // 8. Preload images
  // ============================

  function start() {

    Promise.all(

      images.map(url => new Promise(resolve => {

        const img = new Image();

        const timeout = setTimeout(
          () => resolve(null),
          15000
        );

        img.onload = () => {
          clearTimeout(timeout);
          resolve(url);
        };

        img.onerror = () => {
          clearTimeout(timeout);
          console.warn('IMA image failed', url);
          resolve(null);
        };

        img.src = url;

      }))

    ).then(results => {

      readyImages = results.filter(Boolean);

      if (!readyImages.length) {

        console.warn(
          'IMA Hero V2: no images loaded; native background retained'
        );

        return;
      }

      mount();

      let pending;

      const observer = new MutationObserver(() => {

        clearTimeout(pending);

        pending = setTimeout(mount, 300);

      });

      observer.observe(document.documentElement, {
        childList: true,
        subtree: true
      });

      setInterval(mount, 3000);

    });
  }

  // ============================
  // 9. Delayed initialization
  // ============================

  if (document.readyState === 'complete') {

    setTimeout(start, 3000);

  } else {

    window.addEventListener(
      'load',
      () => setTimeout(start, 3000),
      { once: true }
    );

  }

})();
