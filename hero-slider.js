
(() => {
  // ==============================
  // 1. Configuration
  // ==============================

  const SECTION_ID = 'zHBnDF';
  const INTERVAL = 6000;
  const OVERLAY = 0.35;

  const images = [
    'https://assets.zyrosite.com/VGO88ANwtfczskUT/whatsapp-image-2026-11-16-at-20.55.40-72AnPlg9YulmyvWI.jpeg',

    'https://assets.zyrosite.com/VGO88ANwtfczskUT/whatsapp-image-2026-11-16-at-20.55.38-6y9aoBlpHGFA78vb.jpeg',

    'https://assets.zyrosite.com/VGO88ANwtfczskUT/whatsapp-image-2026-11-16-at-20.55.38-4-WjwLGkEHCmw7V5m6.jpeg',

    'https://assets.zyrosite.com/VGO88ANwtfczskUT/whatsapp-image-2026-11-16-at-20.55.37-1-F1TNfpNr2QRsHlo4.jpeg'
  ];

  // ==============================
  // 2. CSS
  // ==============================

  const style = document.createElement('style');

  style.textContent = `
    .ima-hero-section {
      position: relative !important;
      overflow: hidden !important;
      isolation: isolate;
    }

    .ima-hero-background {
      position: absolute;
      inset: 0;
      z-index: -1;
      overflow: hidden;
      background: #111;
      pointer-events: none;
    }

    .ima-hero-track {
      display: flex;
      width: 100%;
      height: 100%;
      transition: transform 0.85s ease-in-out;
    }

    .ima-hero-slide {
      position: relative;
      flex: 0 0 100%;
      height: 100%;
      overflow: hidden;
    }

    .ima-hero-photo {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      transform: scale(1.05);
    }

    .ima-hero-slide.active:nth-child(4n+1)
    .ima-hero-photo {
      animation: imaZoomIn 7s linear both;
    }

    .ima-hero-slide.active:nth-child(4n+2)
    .ima-hero-photo {
      animation: imaPanRight 7s linear both;
    }

    .ima-hero-slide.active:nth-child(4n+3)
    .ima-hero-photo {
      animation: imaZoomOut 7s linear both;
    }

    .ima-hero-slide.active:nth-child(4n+4)
    .ima-hero-photo {
      animation: imaPanLeft 7s linear both;
    }

    @keyframes imaZoomIn {
      from {
        transform: scale(1.05);
      }
      to {
        transform: scale(1.25);
      }
    }

    @keyframes imaZoomOut {
      from {
        transform: scale(1.25);
      }
      to {
        transform: scale(1.05);
      }
    }

    @keyframes imaPanRight {
      from {
        transform: scale(1.2) translateX(-5%);
      }
      to {
        transform: scale(1.2) translateX(5%);
      }
    }

    @keyframes imaPanLeft {
      from {
        transform: scale(1.2) translateX(5%);
      }
      to {
        transform: scale(1.2) translateX(-5%);
      }
    }

    .ima-hero-overlay {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, ${OVERLAY});
      pointer-events: none;
    }

    .ima-hero-arrow {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      z-index: 100;
      width: 44px;
      height: 44px;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 1px solid rgba(255,255,255,0.5);
      border-radius: 50%;
      background: rgba(0,0,0,0.3);
      color: white;
      font-size: 30px;
      cursor: pointer;
      transition: background 0.3s;
    }

    .ima-hero-arrow:hover {
      background: rgba(0,0,0,0.7);
    }

    .ima-hero-prev {
      left: 18px;
    }

    .ima-hero-next {
      right: 18px;
    }

    .ima-hero-dots {
      position: absolute;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      gap: 10px;
      z-index: 100;
    }

    .ima-hero-dot {
      width: 9px;
      height: 9px;
      padding: 0;
      border: none;
      border-radius: 20px;
      background: rgba(255,255,255,0.5);
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .ima-hero-dot.active {
      width: 26px;
      background: white;
    }

    @media (max-width: 768px) {
      .ima-hero-arrow {
        width: 32px;
        height: 32px;
        font-size: 22px;
      }

      .ima-hero-prev {
        left: 8px;
      }

      .ima-hero-next {
        right: 8px;
      }

      .ima-hero-dots {
        bottom: 12px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .ima-hero-track {
        transition: none;
      }

      .ima-hero-slide.active .ima-hero-photo {
        animation: none !important;
      }
    }
  `;

  document.head.appendChild(style);

  // ==============================
  // 3. Initialize slider
  // ==============================

  function initSlider() {
    const section = document.getElementById(SECTION_ID);

    if (!section) return false;

    // Prevent duplicate initialization
    if (section.dataset.imaSlider === 'true') {
      return true;
    }

    section.dataset.imaSlider = 'true';
    section.classList.add('ima-hero-section');

    // Create background
    const background = document.createElement('div');
    background.className = 'ima-hero-background';
    background.setAttribute('aria-hidden', 'true');

    const track = document.createElement('div');
    track.className = 'ima-hero-track';

    // Create photo slides
    images.forEach((url) => {
      const slide = document.createElement('div');
      slide.className = 'ima-hero-slide';

      const photo = document.createElement('img');
      photo.className = 'ima-hero-photo';
      photo.alt = '';
      photo.src = url;

      photo.onerror = () => {
        console.error('IMA slider image failed:', url);
      };

      slide.appendChild(photo);
      track.appendChild(slide);
    });

    background.appendChild(track);

    // Dark overlay
    const overlay = document.createElement('div');
    overlay.className = 'ima-hero-overlay';

    background.appendChild(overlay);
    section.prepend(background);

    // ==============================
    // 4. Navigation controls
    // ==============================

    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'ima-hero-arrow ima-hero-prev';
    prev.textContent = '‹';
    prev.setAttribute('aria-label', 'Previous slide');

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'ima-hero-arrow ima-hero-next';
    next.textContent = '›';
    next.setAttribute('aria-label', 'Next slide');

    const dots = document.createElement('div');
    dots.className = 'ima-hero-dots';

    let index = 0;
    let timer = null;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    images.forEach((url, i) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'ima-hero-dot';

      dot.setAttribute(
        'aria-label',
        `Go to slide ${i + 1}`
      );

      dot.addEventListener('click', () => {
        showSlide(i);
        restartTimer();
      });

      dots.appendChild(dot);
    });

    section.appendChild(prev);
    section.appendChild(next);
    section.appendChild(dots);

    // ==============================
    // 5. Change slides
    // ==============================

    function showSlide(i) {
      index = (i + images.length) % images.length;

      track.style.transform =
        `translateX(-${index * 100}%)`;

      Array.from(track.children).forEach((slide, j) => {
        slide.classList.toggle('active', j === index);
      });

      Array.from(dots.children).forEach((dot, j) => {
        dot.classList.toggle('active', j === index);
        dot.setAttribute(
          'aria-current',
          j === index ? 'true' : 'false'
        );
      });
    }

    function stopTimer() {
      clearInterval(timer);
      timer = null;
    }

    function restartTimer() {
      stopTimer();

      if (reducedMotion || document.hidden) return;

      timer = setInterval(() => {
        if (!section.isConnected) {
          stopTimer();
          return;
        }

        showSlide(index + 1);
      }, INTERVAL);
    }

    prev.addEventListener('click', () => {
      showSlide(index - 1);
      restartTimer();
    });

    next.addEventListener('click', () => {
      showSlide(index + 1);
      restartTimer();
    });

    // ==============================
    // 6. Mobile swipe
    // ==============================

    let touchX = 0;
    let touchY = 0;

    section.addEventListener('touchstart', (e) => {
      touchX = e.touches[0].clientX;
      touchY = e.touches[0].clientY;
    }, { passive: true });

    section.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchX;
      const dy = e.changedTouches[0].clientY - touchY;

      if (Math.abs(dx) > 50 &&
          Math.abs(dx) > Math.abs(dy)) {

        showSlide(index + (dx < 0 ? 1 : -1));
        restartTimer();
      }
    }, { passive: true });

    // Pause when browser tab is hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopTimer();
      } else if (section.isConnected) {
        restartTimer();
      }
    });

    showSlide(0);
    restartTimer();

    console.log('IMA Hero Slider initialized:', SECTION_ID);

    return true;
  }

  // ==============================
  // 7. Wait for Hostinger page
  // ==============================

  initSlider();

  const observer = new MutationObserver(() => {
    initSlider();
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

})();
