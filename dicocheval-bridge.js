/* Navigation commune entre DicoPets et l’univers DicoCheval. */
(() => {
  if (!document.getElementById('dicopetsGlobalBar')) {
    document.getElementById('communityButton')?.remove();
    const bar = document.createElement('nav');
    bar.id = 'dicopetsGlobalBar';
    bar.setAttribute('aria-label', 'Navigation DicoPets');
    bar.innerHTML = '<a href="index.html">← Accueil DicoPets</a><a href="credits.html?v=20260810-global">Crédits photos</a><a id="communityButton" href="https://discord.gg/wVpQHHZUE7" target="_blank" rel="noopener noreferrer">Rejoindre la communauté</a>';
    document.body.prepend(bar);
    document.head.insertAdjacentHTML('beforeend','<style>#dicopetsGlobalBar{display:flex;justify-content:center;align-items:center;gap:10px;flex-wrap:wrap;background:#173b30;padding:9px 14px;position:relative;z-index:60}#dicopetsGlobalBar a{display:inline-flex;color:#fff;text-decoration:none;border:1px solid #ffffff55;border-radius:999px;padding:8px 13px;font:800 13px Arial,sans-serif}#dicopetsGlobalBar a:hover{background:#ffffff18}#dicopetsGlobalBar a:nth-child(2){border-color:#e7c47f;color:#f5d997}</style>');
  }
  document.querySelectorAll('a[href^="credits.html"]').forEach(link => link.href = 'credits.html?v=20260810-global');
  const language = document.getElementById('languageHero');
  if (language) document.getElementById('dicopetsGlobalBar').append(language);
  function translateNav() {
    const en = language?.value === 'en';
    const links = document.querySelectorAll('#dicopetsGlobalBar a');
    [en ? '← DicoPets home' : '← Accueil DicoPets', en ? 'Photo credits' : 'Crédits photos', en ? 'Community' : 'Communauté'].forEach((label, index) => {
      links[index].textContent = label;
    });
  }
  language?.addEventListener('change', translateNav);
  translateNav();
  function setNewsAccess() {
    const ownerAccess = document.getElementById('topOwnerAccess');
    if (ownerAccess) {
      ownerAccess.textContent = language?.value === 'en' ? 'DicoPets news' : 'Actualités DicoPets';
      ownerAccess.onclick = () => location.href = 'index.html#actualite';
    }
  }
  setTimeout(setNewsAccess, 700);
  language?.addEventListener('change', () => setTimeout(setNewsAccess, 0));
  if (new URLSearchParams(location.search).get('openMember') === '1') {
    setTimeout(() => document.getElementById('topVisitorAccess')?.click(), 900);
  }

  const nav = document.querySelector('.nav .wrap');
  if (nav) {
    const more = document.createElement('details');
    more.className = 'horse-nav-more';
    const summary = document.createElement('summary');
    summary.textContent = language?.value === 'en' ? 'More topics' : 'Autres rubriques';
    language?.addEventListener('change', () => {
      summary.textContent = language.value === 'en' ? 'More topics' : 'Autres rubriques';
    });
    const links = document.createElement('div');
    more.append(summary, links);
    nav.append(more);
    const core = new Set(['#accueil', '#races', 'races.html', '#soins', '#disciplines', 'journal.html']);
    function organise() {
      for (const link of nav.querySelectorAll(':scope > a')) {
        if (!core.has(link.getAttribute('href').split('?')[0])) links.append(link);
      }
    }
    // The existing tools append their navigation links shortly after startup.
    new MutationObserver(organise).observe(nav, {childList: true});
    organise();
    links.addEventListener('click', event => {
      if (event.target.closest('a')) more.open = false;
    });
  }
})();
