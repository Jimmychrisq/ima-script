
(() => {
  if (window.imaTranslatorLoaded) return;
  window.imaTranslatorLoaded = true;

  const records = new WeakMap();
  const attributeRecords = new WeakMap();
  const cache = new Map();

  // Local translation dictionary
  const dictionary = {
    'Home': 'Inicio',
    'About': 'Nosotros',
    'Schedule': 'Horarios',
    'Instructors': 'Instructores',
    'News': 'Noticias',
    'Contact': 'Contacto',

    'Full Name': 'Nombre completo',
    'Full Name*': 'Nombre completo*',
    'Email Address': 'Correo electrónico',
    'Email Address*': 'Correo electrónico*',
    'Phone Number': 'Número de teléfono',
    'Phone Number*': 'Número de teléfono*',
    'Name': 'Nombre',
    'Email': 'Correo electrónico',
    'Phone': 'Teléfono',
    'Message': 'Mensaje',
    'Subject': 'Asunto',

    'Enter your name': 'Ingresa tu nombre',
    'Enter your full name': 'Ingresa tu nombre completo',
    'Enter your email': 'Ingresa tu correo electrónico',
    'Enter your phone': 'Ingresa tu teléfono',
    'Enter your phone number': 'Ingresa tu número de teléfono',
    'Enter your message': 'Escribe tu mensaje',
    'Enter your subject': 'Ingresa el asunto',

    'Sign Up Now': 'Inscríbete ahora',
    'Sign Up': 'Inscríbete',
    'Join Now': 'Únete ahora',
    'Submit': 'Enviar',
    'Send': 'Enviar',
    'Send Message': 'Enviar mensaje',
    'Contact Us': 'Contáctanos',
    'Learn More': 'Más información',
    'Read More': 'Leer más',
    'View More': 'Ver más',
    'Required': 'Obligatorio',
    'Loading...': 'Cargando...',
    'Thank you!': '¡Gracias!',
    'Please enter a valid email':
      'Ingresa un correo electrónico válido',
    'This field is required':
      'Este campo es obligatorio',
    'Your message has been sent':
      'Tu mensaje ha sido enviado',

    'Join now and FREE FIRST CLASS!':
      '¡Inscríbete ahora y recibe tu primera clase gratis!',
    'FREE FIRST CLASS': 'PRIMERA CLASE GRATIS',
    'Free Trial': 'Clase de prueba gratuita'
  };

  let page = location.href;
  let generation = 0;
  let lang = 'es';
  let busy = false;
  let pending = false;
  let timer;
  let selector;

  try {
    if (localStorage.getItem('ima_language') === 'en') {
      lang = 'en';
    }
  } catch {}

  // Translate text using dictionary, cache or API
  async function translate(text) {
    if (Object.hasOwn(dictionary, text)) {
      return dictionary[text];
    }

    if (cache.has(text)) {
      return cache.get(text);
    }

    const key = 'ima_v4_en_es_' + text;

    try {
      const saved = localStorage.getItem(key);
      if (saved) return saved;
    } catch {}

    if (new TextEncoder().encode(text).length > 500) {
      return null;
    }

    try {
      const url =
        'https://api.mymemory.translated.net/get?' +
        new URLSearchParams({
          q: text,
          langpair: 'en|es'
        });

      const res = await fetch(url, {
        signal: AbortSignal.timeout(12000)
      });

      const data = await res.json();

      if (
        !res.ok ||
        Number(data.responseStatus) !== 200 ||
        data.quotaFinished ||
        !data.responseData?.translatedText
      ) {
        throw Error('API unavailable or quota exceeded');
      }

      const result = data.responseData.translatedText;

      cache.set(text, result);

      try {
        localStorage.setItem(key, result);
      } catch {}

      return result;

    } catch (e) {
      console.warn('IMA translation:', e);
      return null;
    }
  }

  // Translate placeholders and button attributes.
  // Never translate values entered by visitors.
  function translateAttributes() {
    const elements = document.querySelectorAll(
      'input[placeholder], ' +
      'textarea[placeholder], ' +
      'input[type="submit"], ' +
      'input[type="button"], ' +
      'input[type="reset"], ' +
      'button[title], ' +
      'button[aria-label]'
    );

    elements.forEach(el => {
      if (
        el.closest(
          '#ima-language, [translate="no"], ' +
          '[contenteditable]'
        )
      ) return;

      const attrs = ['placeholder', 'title', 'aria-label'];

      if (
        el.tagName === 'INPUT' &&
        ['submit', 'button', 'reset'].includes(el.type)
      ) {
        attrs.push('value');
      }

      let saved = attributeRecords.get(el);

      if (!saved) {
        saved = new Map();
        attributeRecords.set(el, saved);
      }

      for (const attr of attrs) {
        if (!el.hasAttribute(attr)) continue;

        const current = el.getAttribute(attr);

        if (!current) continue;

        let record = saved.get(attr);

        if (
          !record ||
          (
            current !== record.original &&
            current !== record.translated
          )
        ) {
          const text = current.trim();

          const translated = Object.hasOwn(dictionary, text)
            ? dictionary[text]
            : text;

          record = {
            original: current,
            translated: current.replace(
              text,
              () => translated
            )
          };

          saved.set(attr, record);
        }

        const result = lang === 'es'
          ? record.translated
          : record.original;

        if (current !== result) {
          el.setAttribute(attr, result);
        }
      }
    });
  }

  // Schedule a translation pass
  function schedule() {
    if (timer) return;

    timer = setTimeout(() => {
      timer = null;
      run();
    }, 400);
  }

  // Translate page text
  async function run() {
    if (!document.body) return;

    translateAttributes();

    if (busy) {
      pending = true;
      return;
    }

    busy = true;

    const target = lang;
    const epoch = generation;

    try {
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT
      );

      const nodes = [];
      let node;

      while ((node = walker.nextNode())) {
        const p = node.parentElement;
        const t = node.nodeValue.trim();

        if (
          !p ||
          !t ||
          !/[a-z]/i.test(t) ||
          p.closest(
            'script,style,noscript,svg,iframe,' +
            'select,input,textarea,code,pre,' +
            '[contenteditable],[translate="no"],' +
            '#ima-language'
          ) ||
          /@|https?:\/\//i.test(t)
        ) continue;

        nodes.push(node);
      }

      // Translate dictionary entries first
      nodes.sort((a, b) => {
        const aKnown = Object.hasOwn(
          dictionary,
          a.nodeValue.trim()
        );

        const bKnown = Object.hasOwn(
          dictionary,
          b.nodeValue.trim()
        );

        return Number(bKnown) - Number(aKnown);
      });

      for (const n of nodes) {
        if (lang !== target || epoch !== generation) {
          pending = true;
          break;
        }

        if (!n.isConnected) continue;

        let r = records.get(n);

        if (
          !r ||
          (
            n.nodeValue !== r.original &&
            n.nodeValue !== r.output
          )
        ) {
          r = {
            original: n.nodeValue,
            output: null,
            attempted: false
          };

          records.set(n, r);
        }

        // Restore English
        if (target === 'en') {
          if (n.nodeValue !== r.original) {
            n.nodeValue = r.original;
          }

          r.attempted = false;
          continue;
        }

        if (
          r.attempted &&
          (
            n.nodeValue === r.output ||
            n.nodeValue === r.original
          )
        ) continue;

        r.attempted = true;

        const text = r.original.trim();
        const result = await translate(text);

        if (lang !== target || epoch !== generation) {
          r.attempted = false;
          pending = true;
          break;
        }

        if (
          result !== null &&
          n.isConnected &&
          n.nodeValue === r.original
        ) {
          r.output = r.original.replace(
            text,
            () => result
          );

          if (n.nodeValue !== r.output) {
            n.nodeValue = r.output;
          }
        }
      }

      translateAttributes();

      document.documentElement.lang =
        lang === 'es' ? 'es-MX' : 'en-US';

      console.log(
        'IMA translation pass finished:',
        target
      );

    } finally {
      busy = false;

      if (pending) {
        pending = false;
        schedule();
      }
    }
  }

  // Initialize language selector
  function init() {
    if (!document.body) {
      setTimeout(init, 200);
      return;
    }

    if (selector?.isConnected) return;

    selector = document.createElement('select');
    selector.id = 'ima-language';

    selector.setAttribute(
      'aria-label',
      'Language / Idioma'
    );

    selector.innerHTML = `
      <option value="es">🇲🇽 Español</option>
      <option value="en">🇺🇸 English</option>
    `;

    selector.style.cssText = `
      position: fixed;
      top: 15px;
      right: 15px;
      z-index: 2147483647;
      background: white;
      color: black;
      padding: 10px 14px;
      border: 1px solid #ccc;
      border-radius: 8px;
      font-size: 14px;
      cursor: pointer;
      box-shadow: 0 2px 8px #0002;
    `;

    selector.value = lang;
    document.body.appendChild(selector);

    selector.addEventListener('change', () => {
      lang = selector.value;
      generation++;

      try {
        localStorage.setItem('ima_language', lang);
      } catch {}

      translateAttributes();
      schedule();
    });

    function ensureSelector() {
      if (document.body && !selector.isConnected) {
        document.body.appendChild(selector);
      }
    }

    // Watch dynamically rendered content and form attributes
    new MutationObserver(() => {
      ensureSelector();
      schedule();
    }).observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [
        'placeholder',
        'title',
        'aria-label',
        'value'
      ]
    });

    // Detect navigation between pages
    function routeChanged() {
      if (location.href !== page) {
        page = location.href;
        generation++;

        console.log('IMA route:', page);

        schedule();
        setTimeout(schedule, 1200);
        setTimeout(schedule, 3000);
      }

      ensureSelector();
    }

    for (const method of ['pushState', 'replaceState']) {
      const original = history[method];

      history[method] = function (...args) {
        const result = original.apply(this, args);
        routeChanged();
        return result;
      };
    }

    window.addEventListener(
      'popstate',
      routeChanged
    );

    window.addEventListener('pageshow', () => {
      routeChanged();
      schedule();
    });

    document.addEventListener('astro:page-load', () => {
      routeChanged();
      schedule();
    });

    setInterval(routeChanged, 500);
    setTimeout(schedule, 5000);

    console.log('IMA translator v4 initialized');

    translateAttributes();
    schedule();
  }

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      () => setTimeout(init, 3000),
      { once: true }
    );
  } else {
    setTimeout(init, 3000);
  }
})();
