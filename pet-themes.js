/* Independent of the old light/dark switch; all palettes stay readable in light mode. */
(() => {
  const key='dicopetsPalette';
  const themes={beige:['Beige et doré','Beige and gold'],rose:['Rose poudré','Powder pink'],lavande:['Lavande','Lavender'],bleu:['Bleu pastel','Pastel blue'],noel:['Noël','Christmas'],halloween:['Halloween','Halloween'],valentin:['Saint-Valentin','Valentine’s Day']};
  const root=document.documentElement;
  let selected='beige';
  try{const saved=localStorage.getItem(key);if(Object.hasOwn(themes,saved))selected=saved;}catch{}
  function apply(value){if(!Object.hasOwn(themes,value))return;selected=value;root.dataset.dpPalette=value;const colors={beige:'#9b651f',rose:'#944560',lavande:'#6c459d',bleu:'#35678d',noel:'#286047',halloween:'#9b491c',valentin:'#ab3157'};document.querySelector('meta[name="theme-color"]')?.setAttribute('content',colors[value]);}
  apply(selected);
  function mount(){
    if(document.getElementById('dp-theme-choice'))return;
    const wrap=document.createElement('div');wrap.className='dp-theme-picker';
    const label=document.createElement('label');label.htmlFor='dp-theme-choice';
    const select=document.createElement('select');select.id='dp-theme-choice';
    for(const value of Object.keys(themes))select.add(new Option(themes[value][0],value));
    let lastLanguage;
    const labels=()=>{const en=document.documentElement.lang.startsWith('en');if(lastLanguage===en)return;lastLanguage=en;label.textContent=en?'Theme':'Thème';for(const option of select.options)option.textContent=themes[option.value][en?1:0];};
    select.value=selected;select.onchange=()=>{apply(select.value);try{localStorage.setItem(key,selected);}catch{}};
    wrap.append(label,select);
    const header=document.querySelector('body>header,body>.top,body>.topbar');
    const main=document.querySelector('main');
    if(header)header.after(wrap);else if(main)main.prepend(wrap);else document.body.prepend(wrap);
    labels();
    new MutationObserver(labels).observe(root,{attributes:true,attributeFilter:['lang']});
    window.addEventListener('storage',event=>{if(event.key===key){apply(Object.hasOwn(themes,event.newValue)?event.newValue:'beige');select.value=selected;}});
    apply(selected);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
