/* Chargeurs animés Lottie propres à chaque univers DicoPets. */
(() => {
  'use strict';

  const scriptRoot = new URL('.', document.currentScript?.src || location.href);
  const animationFiles = {
    horse: new URL('assets/lottie/horse-walk.json', scriptRoot).href,
    cat: new URL('assets/lottie/loading-cat.json', scriptRoot).href,
    pets: new URL('assets/lottie/paws.json', scriptRoot).href,
    dog: new URL('assets/lottie/moody-dog.json', scriptRoot).href
  };
  const horsePages = new Set(['dicocheval.html', 'races.html', 'journal.html', 'calendrier-cheval.html', 'carte-races.html', 'cheval-ideal.html', 'equipement-cheval.html', 'equipement-cavalier.html', 'anatomie.html', 'glossaire.html', 'focus.html']);
  const catPages = new Set(['dicochat.html', 'journal-chat.html', 'outils-chat.html']);
  const dogPages = new Set(['dicochien.html', 'journal-chien.html', 'outils-chien.html', 'carte-chiens.html', 'soins-chien.html']);

  const pageName = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const requestedUniverse = new URLSearchParams(location.search).get('univers');
  const universe = requestedUniverse === 'horse' || horsePages.has(pageName)
    ? 'horse'
    : requestedUniverse === 'cat' || catPages.has(pageName)
      ? 'cat'
      : requestedUniverse === 'dog' || dogPages.has(pageName)
        ? 'dog'
        : 'pets';
  const loadingLabel = () => (localStorage.getItem('dicopetsLanguage') === 'en' || document.documentElement.lang.startsWith('en')) ? 'Loading…' : 'Chargement…';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const style = document.createElement('style');
  style.id = 'dicopets-lottie-loader-styles';
  style.textContent = `
    .dp-page-loader{position:fixed;inset:0;z-index:10000;display:grid;place-items:center;padding:24px;background:rgba(255,250,241,.96);color:#3d291b;opacity:1;visibility:visible;transition:opacity .28s ease,visibility .28s ease;backdrop-filter:blur(7px)}
    .dp-page-loader.is-finished{opacity:0;visibility:hidden;pointer-events:none}
    .dp-page-loader-card{display:grid;justify-items:center;gap:8px;min-width:180px;padding:22px 28px;border:1px solid #d9bc89;border-radius:24px;background:#fffaf1;box-shadow:0 24px 65px rgba(61,41,27,.18)}
    .dp-page-loader-animation{width:132px;height:132px;display:grid;place-items:center}
    .dp-page-loader-animation:empty::before,.dp-inline-lottie:empty::before{content:'';width:38px;height:38px;border:4px solid #ead8bb;border-top-color:#9b651f;border-radius:50%;animation:dp-loader-fallback .8s linear infinite}
    .dp-page-loader-label{font:800 14px/1.2 Arial,sans-serif;color:#5c3a1e;letter-spacing:.02em}
    .dp-inline-loading{display:inline-flex!important;align-items:center;gap:10px;min-height:54px;color:#725d49!important}
    .dp-inline-lottie{width:58px;height:58px;flex:0 0 58px;display:grid;place-items:center}
    .dp-inline-loader-label{color:#725d49!important;font:700 13px/1.35 Arial,sans-serif}
    .dp-page-loader svg,.dp-inline-lottie svg{display:block;width:100%!important;height:100%!important}
    @keyframes dp-loader-fallback{to{transform:rotate(360deg)}}
    @media(max-width:600px){.dp-page-loader-animation{width:108px;height:108px}.dp-page-loader-card{padding:18px 24px}.dp-inline-lottie{width:48px;height:48px;flex-basis:48px}}
    @media(prefers-reduced-motion:reduce){.dp-page-loader,.dp-inline-loading{transition:none}.dp-page-loader-animation:empty::before,.dp-inline-lottie:empty::before{animation:none}}
  `;
  document.head.appendChild(style);

  const overlay = document.createElement('div');
  overlay.className = 'dp-page-loader';
  overlay.setAttribute('role', 'status');
  overlay.setAttribute('aria-live', 'polite');
  overlay.innerHTML = '<div class="dp-page-loader-card"><div class="dp-page-loader-animation" aria-hidden="true"></div><span class="dp-page-loader-label">Chargement…</span></div>';
  document.documentElement.appendChild(overlay);

  overlay.querySelector('.dp-page-loader-label').textContent = loadingLabel();
  let libraryPromise;
  const animations = new Map();
  const release = () => { for (const [host, animation] of animations) if (!host.isConnected) { animation.destroy(); animations.delete(host); } };
  const ensureLibrary = () => {
    if (window.lottie) return Promise.resolve(window.lottie);
    if (libraryPromise) return libraryPromise;
    libraryPromise = new Promise((resolve, reject) => {
      const existing = document.getElementById('dicopets-lottie-web');
      if (existing) {
        existing.addEventListener('load', () => resolve(window.lottie), { once: true });
        existing.addEventListener('error', reject, { once: true });
        return;
      }
      const library = document.createElement('script');
      library.id = 'dicopets-lottie-web';
      library.src = 'https://cdnjs.cloudflare.com/ajax/libs/bodymovin/5.12.2/lottie.min.js';
      library.crossOrigin = 'anonymous';
      library.onload = () => window.lottie ? resolve(window.lottie) : reject(new Error('Lottie indisponible'));
      library.onerror = reject;
      document.head.appendChild(library);
    });
    return libraryPromise;
  };

  const mountAnimation = host => {
    if (!host || animations.has(host)) return Promise.resolve(animations.get(host));
    return ensureLibrary().then(api => new Promise(resolve => {
      if (!host.isConnected) { resolve(null); return; }
      const animation = api.loadAnimation({
        container: host,
        renderer: 'svg',
        loop: !reduceMotion,
        autoplay: !reduceMotion,
        path: animationFiles[universe],
        rendererSettings: { preserveAspectRatio: 'xMidYMid meet' }
      });
      animations.set(host, animation);
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        if (reduceMotion) animation.goToAndStop(0, true);
        resolve(animation);
      };
      animation.addEventListener('DOMLoaded', done);
      animation.addEventListener('data_failed', done);
      setTimeout(done, 2600);
    })).catch(() => null);
  };

  const startedAt = performance.now();
  const pageReady = new Promise(resolve => {
    if (document.readyState === 'complete') resolve();
    else window.addEventListener('load', resolve, { once: true });
  });
  const finishOverlay = () => {
    const remaining = Math.max(0, 650 - (performance.now() - startedAt));
    setTimeout(() => {
      overlay.classList.add('is-finished');
      setTimeout(() => { overlay.remove(); release(); }, 320);
    }, remaining);
  };
  Promise.allSettled([pageReady, mountAnimation(overlay.querySelector('.dp-page-loader-animation'))]).then(finishOverlay);
  setTimeout(finishOverlay, 7000);

  const loadingPattern = /^(chargement|loading|enregistrement|saving|publication|posting|envoi en cours|uploading|preparation|preparing|recherche en cours|searching)(\b|…|\.\.\.)/i;
  const normalise = value => String(value || '').trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const candidates = 'p,span,button,.empty,.info,.status,.member-status,[data-loading]';

  const enhanceLoadingElement = element => {
    if (!(element instanceof HTMLElement) || element.closest('.dp-page-loader,.dp-inline-lottie,.dp-inline-loader-label') || element.parentElement?.classList.contains('dp-inline-loading')) return;
    const currentLoader = element.querySelector(':scope > .dp-inline-lottie');
    const label = (element.textContent || '').trim();
    const isLoading = loadingPattern.test(normalise(label));
    if (!isLoading) {
      if (element.dataset.lottieLoading) {
        delete element.dataset.lottieLoading;
        element.classList.remove('dp-inline-loading');
      }
      return;
    }
    if (currentLoader || (element.children.length && !element.dataset.lottieLoading)) return;
    element.dataset.lottieLoading = 'true';
    element.classList.add('dp-inline-loading');
    element.textContent = '';
    const host = document.createElement('span');
    host.className = 'dp-inline-lottie';
    host.setAttribute('aria-hidden', 'true');
    const text = document.createElement('span');
    text.className = 'dp-inline-loader-label';
    text.textContent = label;
    element.append(host, text);
    mountAnimation(host);
  };

  const scan = root => {
    if (root instanceof HTMLElement && root.matches(candidates)) enhanceLoadingElement(root);
    root?.querySelectorAll?.(candidates).forEach(enhanceLoadingElement);
  };
  const startInlineLoaders = () => {
    scan(document.body);
    const observer = new MutationObserver(records => {
      release();
      records.forEach(record => {
        if (record.type === 'characterData') scan(record.target.parentElement);
        record.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) scan(node);
          else if (node.parentElement) scan(node.parentElement);
        });
      });
    });
    observer.observe(document.body, { childList: true, characterData: true, subtree: true });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startInlineLoaders, { once: true });
  else startInlineLoaders();

  window.DicoPetsLoader = {
    universe,
    show(element, label = loadingLabel()) {
      if (!element) return;
      element.textContent = label;
      enhanceLoadingElement(element);
    },
    hide(element, content = '') {
      if (!element) return;
      element.classList.remove('dp-inline-loading');
      delete element.dataset.lottieLoading;
      element.textContent = content;
    }
  };
})();
