'use strict';
let index=null,turn=0;
const now=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Bucharest',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return{day:`${p.year}${p.month}${p.day}`,min:+p.hour*60+ +p.minute}};
const utc=d=>Date.UTC(+d.slice(0,4),+d.slice(4,6)-1,+d.slice(6));
const active=day=>{const w=(new Date(utc(day)).getUTCDay()+6)%7,s=new Set(index.cal.filter(x=>x[1][w]==='1'&&day>=x[2]&&day<=x[3]).map(x=>x[0]));for(const [id,d,type] of index.exc)if(d===day)type===1?s.add(id):s.delete(id);return s};
const APP={name:'SOSEȘTE',mount(main){
 const status=el('p',{role:'status',textContent:c(7)}),list=el('div');
 redraw=async(la,lo,quiet)=>{const my=++turn;if(!quiet){status.textContent='…';list.replaceChildren();layer?.clearLayers()}
  try{index=index||await getJSON('data/soseste/index.json');
   const x=Math.floor(la*50),y=Math.floor(lo*50),keys=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const k=`${x+i}_${y+j}`;if(index.celule.includes(k))keys.push(k)}
   const stops=(await Promise.all(keys.map(k=>getJSON(`data/soseste/${k}.json`)))).flat().map(r=>({r,d:km(la,lo,r[0],r[1])})).filter(v=>v.d<=1).sort((a,b)=>a.d-b.d).slice(0,8);if(my!==turn)return;
   const n=now(),prev=new Date(utc(n.day)-864e5).toISOString().slice(0,10).replaceAll('-',''),today=active(n.day),before=active(prev);
   if(!today.size&&!before.size){status.textContent=t(6);list.replaceChildren();return}
   status.textContent=stops.length?t(1):t(5);list.replaceChildren();if(!quiet)layer?.clearLayers();
   for(const {r,d} of stops){const deps=[];for(const [line,to,service,delta] of r[3]){let m=0;const all=delta.map(v=>m+=v),times=[];if(today.has(service))times.push(...all);if(before.has(service))times.push(...all.filter(v=>v>=1440).map(v=>v-1440));for(const v of times)if(v>=n.min&&v<=n.min+90)deps.push([v-n.min,line,to])}
    deps.sort((a,b)=>a[0]-b[0]);
    list.append(el('article',{},el('b',{textContent:`🚏 ${r[2]} · ${dist(d)}`}),...(deps.length?deps.slice(0,8).map(([m,l,h])=>el('p',{},el('span',{className:'line',dir:'ltr',textContent:l}),` → ${h} · ${m<1?t(2):t(3,{n:m})}`)):[el('p',{textContent:t(4)})])));
    if(!quiet)dot(r[0],r[1],'#00695c','🚏 '+r[2])}
   if(!quiet&&stops.length)fit([[la,lo],...stops.map(v=>[v.r[0],v.r[1]])]);
  }catch{if(my===turn){status.textContent=t(6).split('.')[0]+' ✖'}}};
 main.append(places(status,(a,b)=>redraw(a,b)),status,list,el('p',{className:'small',textContent:'Data source: TPBI (Transport Public București-Ilfov).'}),el('div',{className:'row'},link('↗ '+t(7),'https://maps.mo-bi.ro/')));
}};
setInterval(()=>{if(place&&!document.hidden)redraw(...place,true)},30000);
start();
