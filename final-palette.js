/* Palette finale DicoPets : chargée après les anciens habillages. */
(() => {
  'use strict';

  const applyPalette = () => {
    document.documentElement.dataset.finalPalette = 'gold';
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.style.colorScheme = 'light';
  };

  applyPalette();
  window.addEventListener('DOMContentLoaded', () => window.setTimeout(applyPalette, 0), { once: true });

  const style = document.createElement('style');
  style.id = 'dicopets-final-gold-palette';
  style.textContent = `
    :root {
      --dp-ink: #3d291b;
      --dp-brown: #5c3a1e;
      --dp-gold: #9b651f;
      --dp-gold-dark: #6f4214;
      --dp-gold-light: #c99849;
      --dp-cream: #fffaf1;
      --dp-beige: #f6efe2;
      --dp-sand: #ead8bb;
      --dp-border: #d9bc89;
      --dp-muted: #725d49;
    }

    html, body { width: 100%; max-width: 100%; overflow-x: hidden !important; }
    body { background: var(--dp-beige) !important; color: var(--dp-ink) !important; }
    body::before { background: linear-gradient(90deg, rgba(201,152,73,.035) 1px, transparent 1px), linear-gradient(rgba(201,152,73,.025) 1px, transparent 1px) !important; }
    .wrap, main .wrap, section .wrap { width: min(1120px, calc(100% - 32px)) !important; max-width: calc(100% - 32px) !important; margin-left: auto !important; margin-right: auto !important; }
    .section { padding-top: clamp(42px, 6vw, 72px) !important; padding-bottom: clamp(42px, 6vw, 72px) !important; }
    main > .section:nth-of-type(odd) { background: #f7eddd !important; }
    main > .section:nth-of-type(even) { background: #fff8ec !important; }

    .top, .topbar, header.top, footer, .footer, .site-footer {
      background: linear-gradient(110deg, #5b391d, #795126) !important;
      border-color: var(--dp-gold) !important;
      color: var(--dp-cream) !important;
    }
    .top :is(a, p, span, strong, button), .topbar :is(a, p, span, strong, button), footer :is(a, p, span, strong) { color: var(--dp-cream) !important; }
    .nav, nav, .controls, .searchbar, .site-nav {
      background: rgba(255,250,241,.98) !important;
      border-color: var(--dp-border) !important;
    }
    .nav .wrap, nav .wrap, .site-nav .wrap { flex-wrap: nowrap !important; overflow-x: auto !important; scrollbar-width: thin; }
    .nav a, nav a, .site-nav a { color: var(--dp-brown) !important; flex: 0 0 auto !important; text-decoration: none !important; }
    .nav a:hover, nav a:hover, .site-nav a:hover, .nav a:focus-visible, nav a:focus-visible { color: var(--dp-gold-dark) !important; }

    main :is(h1,h2,h3,h4) { color: var(--dp-ink) !important; }
    main :is(p,li,dd,dt,label,small,.muted,.lead,.section-copy,.subtitle) { color: var(--dp-muted) !important; }
    main a:not(.button):not(button):not(.btn):not(.preview-link):not(.journal-link):not(.community-button) { color: var(--dp-brown) !important; }
    .hero :is(h1,h2,h3,p,.lead,.subtitle,.eyebrow), .page-hero :is(h1,h2,h3,p,.lead,.subtitle,.eyebrow) { color: var(--dp-cream) !important; }
    .hero, .page-hero { border-color: var(--dp-gold) !important; }

    .tint, .rose, .search, .search-section, .news-section, .discussion-section, .equipment-summary, .promise, .account-intro, .section-alt, .section-soft, .bg-soft {
      background: var(--dp-beige) !important;
      color: var(--dp-ink) !important;
    }
    .card, .tile, .panel, .race-card, .discipline-card, .news-card, .article-card, .feature-card, .modal-card, .journal-card, .profile-card, .signal-card, .compare-card, .credit-card, .accordion-item, .form-card {
      background: var(--dp-cream) !important;
      border-color: var(--dp-border) !important;
      color: var(--dp-ink) !important;
      box-shadow: 0 12px 28px rgba(92,58,30,.08) !important;
    }
    .card :is(h1,h2,h3,h4,p,li,small,strong,span,label), .tile :is(h1,h2,h3,h4,p,li,small,strong,span,label), .panel :is(h1,h2,h3,h4,p,li,small,strong,span,label), .modal-card :is(h1,h2,h3,h4,p,li,small,strong,span,label) { color: var(--dp-ink) !important; }
    .card p, .tile p, .panel p, .modal-card p, .card small, .tile small, .panel small, .modal-card small { color: var(--dp-muted) !important; }

    button, .button, .btn, input[type="submit"], input[type="button"] {
      background: var(--dp-gold) !important;
      border-color: var(--dp-gold-dark) !important;
      color: #fffdf8 !important;
      text-shadow: none !important;
    }
    button:hover, .button:hover, .btn:hover, input[type="submit"]:hover, input[type="button"]:hover { background: var(--dp-gold-dark) !important; }
    .secondary, .button.secondary, .btn.secondary, .button-ghost, .ghost, .cancel, .close, .language-switch, select {
      background: var(--dp-cream) !important;
      border-color: var(--dp-gold) !important;
      color: var(--dp-brown) !important;
    }
    .danger, .delete, .button.danger, .btn.danger { background: #a54542 !important; border-color: #843633 !important; color: #fff !important; }
    .tab, .tabs button, .filter-chip, .chip { background: #f2e5ce !important; color: var(--dp-brown) !important; border-color: var(--dp-border) !important; }
    .tab.active, .tabs button.active, .filter-chip.active, .chip.active { background: var(--dp-gold) !important; color: #fffdf8 !important; border-color: var(--dp-gold-dark) !important; }

    input, textarea, select { background: #fffdf8 !important; color: var(--dp-ink) !important; border-color: var(--dp-border) !important; caret-color: var(--dp-brown) !important; }
    input::placeholder, textarea::placeholder { color: #907a62 !important; opacity: 1 !important; }
    input:focus, textarea:focus, select:focus { outline-color: var(--dp-gold) !important; box-shadow: 0 0 0 3px rgba(155,101,31,.18) !important; }

    .modal, dialog, .overlay, .popup { background-color: rgba(61,41,27,.42) !important; }
    .modal-content, dialog > *, .modal-card, .popup-content { background: var(--dp-cream) !important; border-color: var(--dp-border) !important; color: var(--dp-ink) !important; }
    .modal-content :is(h1,h2,h3,h4,p,label,small,strong,span), dialog :is(h1,h2,h3,h4,p,label,small,strong,span), .popup-content :is(h1,h2,h3,h4,p,label,small,strong,span) { color: var(--dp-ink) !important; }
    .auth-modal, .member-modal, .signup-reminder { background: rgba(61,41,27,.55) !important; }
    .auth-box, .member-box, .signup-reminder-card {
      background: var(--dp-cream) !important;
      border: 1px solid var(--dp-border) !important;
      color: var(--dp-ink) !important;
      box-shadow: 0 24px 70px rgba(61,41,27,.28) !important;
    }
    .auth-box :is(h1,h2,h3,h4,p,label,small,strong,span), .member-box :is(h1,h2,h3,h4,p,label,small,strong,span), .signup-reminder-card :is(h1,h2,h3,h4,p,label,small,strong,span) { color: var(--dp-ink) !important; }
    .auth-close, .member-close, .password-visibility, .signup-reminder-close {
      background: #f1dfbd !important;
      border: 1px solid var(--dp-border) !important;
      color: var(--dp-brown) !important;
    }
    .member-status, .avatar-upload-lock, .auto-delete, .signup-copy { color: var(--dp-muted) !important; }
    .member-favorite, .member-badge, .member-notification { background: #f1e3ca !important; color: var(--dp-ink) !important; }
    option { background: #fffdf8 !important; color: var(--dp-ink) !important; }

    .badge, .role-owner, .owner-badge, .points-badge, .tag { background: #f1dfbd !important; border-color: var(--dp-gold) !important; color: var(--dp-brown) !important; }
    .heart, .like-button { background: #fff4e8 !important; border-color: #dfaf86 !important; color: #9c433b !important; }
    .comment, .comment-card, .reply, .message, .discussion-message { background: #fffaf1 !important; border-color: var(--dp-border) !important; color: var(--dp-ink) !important; }
    .comment :is(p,small,strong,span), .reply :is(p,small,strong,span), .message :is(p,small,strong,span), .discussion-message :is(p,small,strong,span) { color: var(--dp-ink) !important; }

    /* Neutralisation définitive des anciens verts et bleus de DicoCheval. */
    .preview-link, .journal-link, .community-button, .hero .credit-btn {
      background: linear-gradient(135deg, var(--dp-gold), var(--dp-gold-dark)) !important;
      border: 1px solid #d6aa61 !important;
      color: #fffdf8 !important;
      box-shadow: 0 10px 22px rgba(92,58,30,.22) !important;
    }
    main a.preview-link, main a.journal-link, main a.community-button, .hero a.credit-btn { color: #fffdf8 !important; }
    .preview-link :is(b,span), .journal-link :is(b,span), .community-button :is(b,span), .hero .credit-btn :is(b,span) { color: #fffdf8 !important; }
    .preview-link:hover, .journal-link:hover, .community-button:hover, .hero .credit-btn:hover {
      background: linear-gradient(135deg, #875318, #5f3810) !important;
      color: #fffdf8 !important;
      transform: translateY(-2px) !important;
    }
    .home-preview {
      background: rgba(255,250,241,.98) !important;
      border: 1px solid var(--dp-border) !important;
      border-radius: 22px !important;
      box-shadow: 0 14px 32px rgba(92,58,30,.11) !important;
      overflow: hidden !important;
    }
    .home-preview:hover { box-shadow: 0 20px 42px rgba(92,58,30,.16) !important; transform: translateY(-4px) !important; }
    .preview-photo { background: var(--dp-sand) !important; }
    .preview-photo img { filter: none !important; transition: transform .35s ease !important; }
    .home-preview:hover .preview-photo img { transform: scale(1.035) !important; }
    .home-preview :is(h2,h3) { color: var(--dp-ink) !important; }
    .home-preview :is(p,.preview-note) { color: var(--dp-muted) !important; }
    .preview-kicker { color: var(--dp-gold-dark) !important; }

    .filters button, .tabs button, .subnav button {
      background: var(--dp-cream) !important;
      border: 1px solid var(--dp-border) !important;
      color: var(--dp-brown) !important;
    }
    .filters button.on, .tabs button.on, .subnav button.active {
      background: linear-gradient(135deg, var(--dp-gold), var(--dp-gold-dark)) !important;
      border-color: var(--dp-gold-dark) !important;
      color: #fffdf8 !important;
    }
    .filters button:hover, .tabs button:hover, .subnav button:hover {
      background: #ead2a8 !important;
      color: var(--dp-ink) !important;
    }
    .name-results span, .breed, .robe, .term, .job, .disc {
      background: var(--dp-cream) !important;
      border-color: var(--dp-border) !important;
      color: var(--dp-ink) !important;
    }
    .name-results span { background: #f0dfbf !important; box-shadow: inset 0 0 0 1px #dec18e !important; }
    .breed { border-left-color: var(--dp-gold) !important; }
    .breed small, .robe small { color: var(--dp-muted) !important; }

    .cost, .care > div, .quiz, .photo-panel, .cover, .book-spine, .event-date {
      background: linear-gradient(135deg, #603a18, #8b581d) !important;
      border-color: var(--dp-gold) !important;
      color: #fffaf1 !important;
    }
    .cost :is(b,p,label,small,span), .care > div :is(h2,h3,h4,p,li,strong,span), .quiz > :not(.question) :is(h1,h2,h3,h4,p,small,strong,span), .cover :is(h1,h2,h3,p,small,strong,span), .book-spine :is(b,small,span) { color: #fffaf1 !important; }
    .care > div + div, .question {
      background: var(--dp-cream) !important;
      border: 1px solid var(--dp-border) !important;
      color: var(--dp-ink) !important;
    }
    .care > div + div :is(h2,h3,h4,p,li,strong,span), .question :is(h1,h2,h3,h4,p,small,strong,span) { color: var(--dp-ink) !important; }
    .answers button { background: #f3e4ca !important; border-color: #d7b779 !important; color: var(--dp-ink) !important; }
    .answers button:hover { background: #e6c994 !important; color: var(--dp-ink) !important; }

    .bar { background: linear-gradient(110deg, #5b391d, #795126) !important; color: var(--dp-cream) !important; }
    .bar :is(a,b,strong,span) { color: var(--dp-cream) !important; }
    .book .cover { box-shadow: inset 10px 0 #3e2818, 0 18px 38px rgba(92,58,30,.18) !important; }
    .book-spine:nth-child(n) { background: linear-gradient(135deg, #603a18, #8b581d) !important; box-shadow: inset 7px 0 #4b301a, 0 10px 22px rgba(92,58,30,.17) !important; }
    .album-panel, .library { background: #f0e2c9 !important; border-color: var(--dp-border) !important; color: var(--dp-ink) !important; }
    .album-panel :is(h1,h2,h3,p,label,span), .library :is(h1,h2,h3,p,label,span) { color: var(--dp-ink) !important; }

    .nav .wrap, nav .wrap, .site-nav .wrap { scrollbar-width: none !important; gap: 4px !important; padding-block: 7px !important; }
    .nav .wrap::-webkit-scrollbar, nav .wrap::-webkit-scrollbar, .site-nav .wrap::-webkit-scrollbar { display: none !important; }
    .nav a, nav a, .site-nav a { border-radius: 999px !important; padding: 10px 13px !important; transition: background .18s ease, color .18s ease, transform .18s ease !important; }
    .nav a:hover, nav a:hover, .site-nav a:hover { background: #f0dfbf !important; transform: translateY(-1px) !important; }
    .brand { color: var(--dp-brown) !important; text-decoration-color: var(--dp-gold) !important; }
    .brand b, .brand strong, .brand span { color: var(--dp-gold) !important; }

    body[data-site-page="index.html"] .hero, body[data-site-page="dicochien.html"] .hero, body[data-site-page="dicochat.html"] .hero {
      background:linear-gradient(90deg,rgba(60,36,18,.94),rgba(112,73,30,.65)),var(--universe-photo) center/cover no-repeat!important;
    }
    body[data-site-page="index.html"]{--universe-photo:url("assets/hero-dicocheval.png")}
    body[data-site-page="dicochien.html"]{--universe-photo:url("assets/dicopets-chien.jpg")}
    body[data-site-page="dicochat.html"]{--universe-photo:url("assets/dicopets-chat.jpg")}
    body[data-album-universe] .hero,.page-hero {background:linear-gradient(110deg,#5b391d,#795126)!important}
    .sheet,.sheet :is(h1,h2,h3,h4,p,li,label,small,strong,span){color:var(--dp-ink)!important}
    .sheet{background:var(--dp-cream)!important}
    .sheet :is(.tag,.badge,.pill),.breed-door-icon,.race-return{background:var(--dp-sand)!important;color:var(--dp-ink)!important}
    [hidden]{display:none!important}
    .dp-inline-loading .dp-inline-loader-label{color:inherit!important}
    button.dp-inline-loading{color:#fffdf8!important}
    body.dicocheval-page .hero {
      background: linear-gradient(90deg, rgba(69,43,23,.92), rgba(130,87,35,.48)), url("assets/hero-dicocheval.png") right center / cover no-repeat !important;
      position: relative;
    }
    body.dicocheval-page .hero::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(90deg, rgba(207,160,83,.08), transparent 58%); }
    body.dicocheval-page .hero .wrap { position: relative; z-index: 1; }

    body.dicocheval-page :is(.section,.tint,.rose) { color: var(--dp-ink) !important; }
    body.dicocheval-page :is(.section,.tint,.rose) :is(h1,h2,h3,h4,strong) { color: var(--dp-ink) !important; }
    body.dicocheval-page :is(.section,.tint,.rose) :is(p,li,small,label) { color: var(--dp-muted) !important; }
    body.dicocheval-page :is(.cost,.care > div,.quiz,.photo-panel,.cover,.book-spine) :is(h1,h2,h3,h4,p,li,small,label,strong,span) { color: #fffaf1 !important; }
    body.dicocheval-page :is(.question,.care > div + div) :is(h1,h2,h3,h4,p,li,small,label,strong,span) { color: var(--dp-ink) !important; }
    body.dicocheval-page [style*="#173b30"], body.dicocheval-page [style*="#1f4d3e"], body.dicocheval-page [style*="#234238"] { color: inherit !important; }

    .hero .wrap, .page-hero .wrap { min-width: 0 !important; }
    @media (max-width: 720px) {
      .wrap, main .wrap, section .wrap { width: min(100% - 24px, 1120px) !important; max-width: calc(100% - 24px) !important; }
      .top .wrap, .topbar .wrap { gap: 8px !important; }
      .top :is(.actions,.top-actions,.utility-actions), .topbar :is(.actions,.top-actions,.utility-actions) { max-width: 100%; overflow-x: auto; }
      .hero h1, .page-hero h1 { font-size: clamp(2.25rem, 12vw, 3.5rem) !important; line-height: .98 !important; overflow-wrap: anywhere; }
      .nav .wrap, nav .wrap, .site-nav .wrap { justify-content: flex-start !important; }
      .section { padding-top: 42px !important; padding-bottom: 42px !important; }
      .grid, .cards, .news-grid { grid-template-columns: minmax(0, 1fr) !important; }
    }
  `;
  document.head.appendChild(style);

  const markPage = () => {
    const file = location.pathname.split('/').pop().toLowerCase();
    if(document.body)document.body.dataset.sitePage=file||'index.html';
    if (file === 'dicocheval.html' || document.title.toLowerCase().includes('dicocheval')) document.body?.classList.add('dicocheval-page');
  };
  markPage();
  window.addEventListener('DOMContentLoaded', markPage, { once: true });

  const root = new URL('.', document.currentScript.src);
  const glassStyle = document.createElement('link');
  glassStyle.rel = 'stylesheet';
  glassStyle.href = new URL('liquid-glass.css?v=20261211', root).href;
  document.head.append(glassStyle);
  const glass = document.createElement('script');
  glass.type = 'module';
  glass.src = new URL('liquid-glass.js?v=20261211', root).href;
  document.head.append(glass);
})();
