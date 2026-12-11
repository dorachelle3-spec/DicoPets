// Apply WebGL only to a decorative scene containing public artwork.
const page = document.body.dataset.sitePage;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const reducedTransparency = matchMedia('(prefers-reduced-transparency: reduce)');
const anchor = document.querySelector('.hero, .page-hero') || document.querySelector('header, main, .page');
if (anchor && 'IntersectionObserver' in window && !reducedMotion.matches && !reducedTransparency.matches) {
  const images = {
    'index.html': 'assets/hero-dicocheval.png',
    'dicocheval.html': 'assets/hero-dicocheval.png',
    'dicochien.html': 'assets/dicopets-chien.jpg',
    'dicochat.html': 'assets/dicopets-chat.jpg'
  };
  const scene = document.createElement('div');
  scene.className = 'glass-scene';
  scene.setAttribute('aria-hidden', 'true');
  const backdrop = images[page] ? document.createElement('img') : document.createElement('div');
  backdrop.className = 'glass-scene-backdrop';
  if (images[page]) {
    backdrop.src = new URL(images[page], import.meta.url).href;
    backdrop.alt = '';
  }
  const lens = document.createElement('div');
  lens.className = 'glass-lens';
  scene.append(backdrop, lens);
  if (getComputedStyle(anchor).position === 'static') anchor.classList.add('glass-scene-anchor');
  anchor.append(scene);

  let instance;
  let starting = false;
  let inView = false;
  async function render() {
    if (starting || instance || document.hidden || !inView) return;
    starting = true;
    try {
      const {LiquidGlass} = await import('https://cdn.jsdelivr.net/npm/@ybouane/liquidglass@1.0.3/dist/index.js');
      if (images[page]) await backdrop.decode();
      if (document.hidden || !inView) return;
      instance = await LiquidGlass.init({
        root: scene,
        glassElements: [lens],
        defaults: {cornerRadius: 26, zRadius: 20, refraction: .65, blurAmount: .12, edgeHighlight: .22, chromAberration: .08, shadowOpacity: .12}
      });
      lens.classList.toggle('glass-lens-ready', !!lens.querySelector('canvas'));
      suspend();
    } catch {
      scene.remove();
      observer.disconnect();
      document.removeEventListener('visibilitychange', visibilityChanged);
    } finally {
      starting = false;
    }
  }

  function suspend() {
    if ((!inView || document.hidden) && instance) {
      instance.destroy();
      instance = undefined;
      lens.classList.remove('glass-lens-ready');
    }
  }

  function visibilityChanged() {
    if (document.hidden) suspend();
    else render();
  }

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) render();
    else suspend();
  });
  observer.observe(scene);
  document.addEventListener('visibilitychange', visibilityChanged);
}
