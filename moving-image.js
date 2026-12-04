
(() => {
  const script = document.currentScript;

  const style = document.createElement('style');

  style.textContent = `
    .moving-image-container {
      position: relative;
      width: 100%;
      height: 300px;
      overflow: hidden;
    }

    .moving-image-wrapper {
      position: absolute;
      width: 400px;
      max-width: 50%;
      top: 50%;
      transform: translateY(-50%);
      animation: moveImage 8s ease-in-out infinite alternate;
    }

    .moving-image-wrapper:hover {
      animation-play-state: paused;
    }

    .moving-image {
      display: block;
      width: 100%;
      height: auto;
      cursor: pointer;
      border-radius: 22px;
      border: 4px solid white;
      box-sizing: border-box;
      box-shadow:
        0 8px 20px rgba(0, 0, 0, 0.25),
        0 2px 6px rgba(0, 0, 0, 0.15);
    }

    @keyframes moveImage {
      from {
        left: 0;
      }

      to {
        left: calc(100% - min(400px, 50%));
      }
    }
  `;

  document.head.appendChild(style);

  const container = document.createElement('div');

  container.className = 'moving-image-container';

  container.innerHTML = `
    <div class="moving-image-wrapper">
      <img
        class="moving-image"
        alt="Karate"
        src="https://assets.zyrosite.com/VGO88ANwtfczskUT/917011642_4474205359498270_6965300204769195929_n-noen6gKwakVKPEQV.jpg.jpeg"
      >
    </div>
  `;

  const image = container.querySelector('img');

  image.addEventListener('click', () => {
    window.open(image.src, '_blank', 'noopener,noreferrer');
  });

  script.insertAdjacentElement('afterend', container);
})();
