/* Apache-2.0 — Alexio */
'use strict';
const q=new URLSearchParams(location.search);
if(q.has('lat'))location.replace('app/'+location.search);
else{
 let s;try{s=localStorage.getItem('lang')}catch{}
 const sel=document.getElementById('lang');
 for(const k in LANGS)sel.add(new Option(LANGS[k],k));
 const show=l=>{const x=I18N[l];document.documentElement.lang=l;document.documentElement.dir=['ar','yi','fa','ur'].includes(l)?'rtl':'ltr';sel.value=l;
  document.getElementById('t').textContent=x.a[0];document.getElementById('n').textContent=x.a[1];document.getElementById('e').textContent=x.c[5];
  document.getElementById('go').href='app/?lang='+l};
 sel.onchange=()=>{try{localStorage.setItem('lang',sel.value)}catch{}show(sel.value)};
 show([q.get('lang'),s,...navigator.languages].map(x=>(x||'').toLowerCase().split('-')[0]).find(x=>I18N[x])||'ro');
}
