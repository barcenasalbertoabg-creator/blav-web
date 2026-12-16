/* eslint-disable */
export function iniciar(root){
  const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)],calma=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const pesos=n=>'$'+Math.round(n).toLocaleString('en-US');const fin=[];
  const sky=$('#rj-sky');
  if(!sky.childElementCount){[['El Marqués',9919],['Corregidora',9284],['Zona metropolitana',11601,1],['Carrillo Puerto',9310],['Epigmenio González',9642]].forEach(([l,v,q],k)=>{const e=document.createElement('div');e.className='rj-ed'+(q?' q':'');e.style.setProperty('--k',k);e.innerHTML='<span class="v" data-n="'+v+'" data-m="1">'+pesos(v)+'</span><span class="l">'+l+'</span><div class="b" style="--h:'+(v/11601*76).toFixed(1)+'%">'+'<i></i>'.repeat(48)+'</div>';sky.append(e)})}
  const luz=$$('.rj-ed .b i');luz.forEach((x,i)=>x.classList.toggle('on',(i*7+i%5)%11<4));
  if(!calma){const t=setInterval(()=>{for(let j=0;j<4;j++)luz[Math.random()*luz.length|0].classList.toggle('on')},420);fin.push(()=>clearInterval(t))}
  $$('.rj-h1 span').forEach((s,i)=>s.style.setProperty('--i',i));
  const P={cap:'<path class="tz" pathLength="1" d="M8 12h40"/><path class="tz" pathLength="1" d="M28 46V20M18 30l10-10 10 10"/>',swap:'<circle class="tz" pathLength="1" cx="16" cy="18" r="6"/><circle class="tz" pathLength="1" cx="40" cy="18" r="6"/><path class="tz" pathLength="1" d="M8 34h38l-7-7M48 44H10l7 7"/>',dep:'<rect class="tz" pathLength="1" x="8" y="16" width="40" height="26"/><circle class="tz" pathLength="1" cx="28" cy="29" r="7"/>',doc:'<path class="tz" pathLength="1" d="M14 6h20l10 10v34H14z"/><path class="tz" pathLength="1" d="M20 24l16 16M36 24L20 40"/>',up:'<path class="tz" pathLength="1" d="M8 30L28 12l20 18"/><path class="tz" pathLength="1" d="M14 28v20h28V28M28 44V30M22 36l6-6 6 6"/>'};
  $$('[data-ic]').forEach(e=>{e.innerHTML='<svg viewBox="0 0 56 56" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true">'+P[e.dataset.ic]+'</svg>'});
  $$('.rj-track').forEach(t=>{const p=+t.dataset.p;t.style.setProperty('--p',p);t.querySelectorAll('li').forEach((l,i)=>{l.classList.toggle('ok',i<p);l.classList.toggle('ya',i===p-1)})});
  root.classList.add('js');
  const contar=e=>{const n=+e.dataset.n,d=+(e.dataset.d||0),f=v=>e.dataset.m?pesos(v):v.toFixed(d);if(calma){e.textContent=f(n);return}const t0=performance.now();(function p(t){const k=Math.min(1,Math.max(0,(t-t0)/1300)),q=1-Math.pow(1-k,3);e.textContent=f(n*q);if(k<1)requestAnimationFrame(p)})(t0)};
  const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');x.target.querySelectorAll('[data-n]').forEach(contar);io.unobserve(x.target)}}),{threshold:.18});
  $$('.rv').forEach(e=>io.observe(e));$$('.rj-ed').forEach(e=>io.observe(e));fin.push(()=>io.disconnect());
  const pr=$('.rj-prog i'),sc=()=>{const h=document.documentElement;pr.style.transform='scaleX('+Math.min(1,h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight))+')'};addEventListener('scroll',sc,{passive:true});fin.push(()=>removeEventListener('scroll',sc));sc();
  const r=$('#rj-r'),cal=()=>{const v=+r.value,a=v*1.2,b=v*1.0388;$('#rj-o').textContent=pesos(v);$('#rj-v1').textContent=pesos(a);$('#rj-v2').textContent=pesos(b);$('#rj-d1').textContent='hasta '+pesos(a-v)+' más al mes';$('#rj-d2').textContent='hasta '+pesos(b-v)+' más al mes';$('#rj-b1').style.transform='scaleY('+.76*1.2+')';$('#rj-b2').style.transform='scaleY('+.76*1.0388+')'};
  r.oninput=cal;cal();
  $$('.rj-c').forEach(c=>c.onclick=()=>c.setAttribute('aria-expanded',c.getAttribute('aria-expanded')!=='true'));
  const tabs=$$('[role=tab]');const sel=t=>tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;$('#'+x.getAttribute('aria-controls')).hidden=!on});
  tabs.forEach((t,i)=>{t.onclick=()=>sel(t);t.onkeydown=e=>{if(/Arrow(Left|Right)/.test(e.key)){const o=tabs[1-i];sel(o);o.focus()}}});sel(tabs[0]);
  return ()=>fin.forEach(f=>f());
}
