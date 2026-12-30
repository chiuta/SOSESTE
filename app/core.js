/* VATRA — nucleu comun pentru aplicațiile de oraș. SPDX-License-Identifier: Apache-2.0 — Alexio */
'use strict';
const $=s=>document.querySelector(s);
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids.filter(Boolean));return e};
const Q=new URLSearchParams(location.search);
const CODES=Object.keys(LANGS);
const pick=()=>{let s;try{s=localStorage.getItem('lang')}catch{}return[Q.get('lang'),s,...(navigator.languages||[])].map(x=>(x||'').toLowerCase().split('-')[0]).find(x=>I18N[x])||'ro'};
let LANG=pick();
/* c(i): text comun; t(i): text propriu aplicației; {x} se înlocuiește din v */
const fill=(s,v={})=>s.replace(/\{(\w)\}/g,(m,k)=>v[k]??m);
const c=(i,v)=>fill(I18N[LANG].c[i],v), t=(i,v)=>fill(I18N[LANG].a[i],v);
const km=(a,b,x,y)=>{const r=Math.PI/180;return 12742*Math.asin(Math.sqrt(Math.sin((x-a)*r/2)**2+Math.cos(a*r)*Math.cos(x*r)*Math.sin((y-b)*r/2)**2))};
const dist=d=>new Intl.NumberFormat(LANG,d<1?{style:'unit',unit:'meter',maximumFractionDigits:0}:{style:'unit',unit:'kilometer',maximumFractionDigits:1}).format(d<1?d*1000:d);
const num=v=>v==null?'–':new Intl.NumberFormat(LANG,{maximumFractionDigits:1}).format(v);
const getJSON=async u=>{const r=await fetch(u,{signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(r.status);return r.json()};
const BUC=[44.4268,26.1025];
const qla=parseFloat(Q.get('lat')),qlo=parseFloat(Q.get('lon'));
const START=Math.abs(qla)<=90&&Math.abs(qlo)<=180?[qla,qlo]:null;
let map=null,layer=null,place=START,redraw=()=>{};
if(window.L){map=L.map('map',{zoomControl:false}).setView(START||BUC,+Q.get('z')||13);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(map);layer=L.layerGroup().addTo(map)}
const dot=(la,lo,color,tip)=>{if(map)L.circleMarker([la,lo],{radius:7,color,fillOpacity:.8}).bindTooltip(el('span',{textContent:tip})).addTo(layer)};
const fit=pts=>{if(map&&pts.length)map.fitBounds(pts,{maxZoom:17,padding:[24,24]})};
const link=(text,href)=>el('a',{className:'btn',textContent:text,href,target:'_blank',rel:'noopener noreferrer'});
const button=(text,fn)=>el('button',{type:'button',textContent:text,onclick:fn});
/* butoanele de loc; go(la,lo) */
function places(status,go){
 const set=(la,lo)=>{place=[la,lo];go(la,lo)};
 return el('div',{className:'row'},
  button(c(0),()=>{status.textContent='…';if(!navigator.geolocation){status.textContent=c(7);return}navigator.geolocation.getCurrentPosition(g=>set(g.coords.latitude,g.coords.longitude),()=>{status.textContent=c(7)},{timeout:15000,maximumAge:60000})}),
  button(c(1),()=>{if(map){const p=map.getCenter().wrap();set(p.lat,p.lng)}else set(...BUC)}),
  button('🏙 '+new Intl.DisplayNames([LANG],{type:'region'}).of('RO').replace(/.*/,LANG==='ro'?'București':'Bucharest'),()=>set(...BUC)));
}
function start(){
 const select=el('select',{ariaLabel:'Language',onchange(){LANG=this.value;try{localStorage.setItem('lang',LANG)}catch{}render()}},...CODES.filter(k=>I18N[k]).map(k=>el('option',{value:k,textContent:LANGS[k]})));
 $('header').append(select);
 function render(){
  document.documentElement.lang=LANG;document.documentElement.dir=['ar','yi','fa','ur'].includes(LANG)?'rtl':'ltr';select.value=LANG;
  $('#tag').textContent=t(0);document.title=`${APP.name} — ${t(0)}`;layer?.clearLayers();
  const main=$('main');main.replaceChildren();redraw=()=>{};APP.mount(main);
  main.append(el('p',{className:'small'},c(5)+' · ',el('a',{href:'https://vatra.fediverse.ro/app/',textContent:'VATRA'}),' · © Alexio · Apache-2.0'));
  if(place)redraw(...place);
 }
 render();
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
}
