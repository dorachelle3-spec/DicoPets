/* Independent of the old light/dark switch; all palettes stay readable in light mode. */
(() => {
  const key='dicopetsPalette';
  const themes={beige:['Beige et doré','Beige and gold'],rose:['Rose poudré','Powder pink'],lavande:['Lavande','Lavender'],bleu:['Bleu pastel','Pastel blue'],noel:['Noël','Christmas'],halloween:['Halloween','Halloween'],valentin:['Saint-Valentin','Valentine’s Day']};
  const root=document.documentElement;
  const colors={beige:'#9b651f',rose:'#944560',lavande:'#6c459d',bleu:'#35678d',noel:'#286047',halloween:'#9b491c',valentin:'#ab3157'};
  const valid=value=>Object.prototype.hasOwnProperty.call(themes,value);
  function read(){
    for(const storage of ['localStorage','sessionStorage']){
      try{const saved=window[storage].getItem(key);if(valid(saved))return saved;}catch{}
    }
    return 'beige';
  }
  function save(value){
    for(const storage of ['localStorage','sessionStorage']){
      try{window[storage].setItem(key,value);return true;}catch{}
    }
    return false;
  }
  function apply(value){
    if(!valid(value))return;
    root.dataset.dpPalette=value;
    const picker=document.getElementById('dp-theme-choice');
    if(picker && picker.value!==value)picker.value=value;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',colors[value]);
  }
  // Firefox may isolate storage for each HTML file opened from a local folder.
  const local=location.protocol==='file:';
  const incoming=local && performance.getEntriesByType('navigation')[0]?.type==='navigate' && new URLSearchParams(location.search).get('palette');
  if(valid(incoming))save(incoming);
  apply(valid(incoming)?incoming:read());
  function mount(){
    if(document.getElementById('dp-theme-choice'))return;
    const wrap=document.createElement('div');wrap.className='dp-theme-picker';
    const label=document.createElement('label');label.htmlFor='dp-theme-choice';
    const select=document.createElement('select');select.id='dp-theme-choice';select.autocomplete='off';
    for(const value of Object.keys(themes))select.add(new Option(themes[value][0],value));
    let lastLanguage;
    const labels=()=>{const en=document.documentElement.lang.startsWith('en');if(lastLanguage===en)return;lastLanguage=en;label.textContent=en?'Theme':'Thème';for(const option of select.options)option.textContent=themes[option.value][en?1:0];};
    const decor=document.createElement('div');decor.className='dp-garland';decor.setAttribute('aria-hidden','true');
    const warning=document.createElement('small');warning.setAttribute('role','status');
    const choose=()=>{
      apply(select.value);
      warning.textContent=save(select.value)?'':(lastLanguage?'Theme for this page only':'Thème pour cette page seulement');
    };
    select.addEventListener('input',choose);
    select.addEventListener('change',choose);
    wrap.append(decor,label,select,warning);
    const header=document.querySelector('body>header,body>.top,body>.topbar');
    const main=document.querySelector('main');
    if(header)header.after(wrap);else if(main)main.prepend(wrap);else document.body.prepend(wrap);
    labels();
    new MutationObserver(labels).observe(root,{attributes:true,attributeFilter:['lang']});
    window.addEventListener('storage',event=>{if(event.key===key || event.key===null)apply(read());});
    // Back/forward can restore an old field value after pageshow.
    window.addEventListener('pageshow',event=>{
      const current=event.persisted?read():root.dataset.dpPalette;
      apply(current);
      setTimeout(()=>apply(root.dataset.dpPalette),0);
    });
    if(local) document.addEventListener('click',event=>{
      const a=event.target.closest('a[href]');
      if(!a || a.hasAttribute('download') || a.getAttribute('href').startsWith('#'))return;
      const url=new URL(a.href,location.href);
      if(url.protocol!=='file:' || !url.pathname.endsWith('.html') || new URL('.',url).href!==new URL('.',location.href).href)return;
      if(root.dataset.dpPalette!=='beige' || navigator.userAgent.includes('Firefox'))url.searchParams.set('palette',root.dataset.dpPalette);
      else url.searchParams.delete('palette');
      a.href=url.href;
    },true);
    apply(root.dataset.dpPalette);
  }
  if(document.body)mount();else document.addEventListener('DOMContentLoaded',mount,{once:true});
})();
