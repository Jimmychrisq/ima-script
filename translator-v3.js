(() => {
  if (window.imaTranslatorLoaded) return;
  window.imaTranslatorLoaded = true;

  const records = new WeakMap();
  const cache = new Map();

  const dictionary = {
    Home: 'Inicio',
    News: 'Noticias',
    About: 'Nosotros',
    Schedule: 'Horarios',
    Instructors: 'Instructores',
    Contact: 'Contacto',
    'Join now and FREE FIRST CLASS!':
      '¡Inscríbete ahora y recibe tu primera clase gratis!'
  };

  let page = location.href;
  let generation = 0;
  let lang = 'es';
  let busy = false;
  let pending = false;
  let timer;
  let selector;

  try {
    if (localStorage.getItem('ima_language') === 'en')
      lang = 'en';
  } catch {}

  async function translate(text) {
    if (Object.hasOwn(dictionary, text))
      return dictionary[text];

    if (cache.has(text))
      return cache.get(text);

    const key = 'ima_v2_en_es_' + text;

    try {
      const saved = localStorage.getItem(key);
      if (saved) return saved;
    } catch {}

    if (new TextEncoder().encode(text).length > 500)
      return null;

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

  function schedule() {
    if (timer) return;

    timer = setTimeout(() => {
      timer = null;
      run();
    }, 400);
  }

  async function run() {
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
            '#ima-language,form'
          ) ||
          /@|https?:\/\//i.test(t)
        ) continue;

        nodes.push(node);
      }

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

        if (target === 'en') {
          if (n.nodeValue !== r.original)
            n.nodeValue = r.original;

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

          if (n.nodeValue !== r.output)
            n.nodeValue = r.output;
        }
      }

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
      padding: 10px;
      border: 1px solid #ccc;
      border-radius: 8px;
      cursor: pointer;
    `;

    selector.value = lang;
    document.body.appendChild(selector);

    selector.addEventListener('change', () => {
      lang = selector.value;

      try {
        localStorage.setItem('ima_language', lang);
      } catch {}

      schedule();
    });

    function ensureSelector() {
      if (document.body && !selector.isConnected)
        document.body.appendChild(selector);
    }

    new MutationObserver(() => {
      ensureSelector();
      schedule();
    }).observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true
    });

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

    console.log('IMA translator v3 initialized');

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
