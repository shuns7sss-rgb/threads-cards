/* 研究所サイトの入口: 品を横棒に掛けて送り、同じ回の品をとなりに並べて比べる(2026-12-30) */
(function(){
const $=i=>document.getElementById('rk-'+i),el=document.getElementById('rk-data');if(!el||!$('rail')||!window.HTMLDialogElement)return;
const DATA=JSON.parse(el.textContent),rail=$('rail'),dlg=$('dlg'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const HG='<svg viewBox="0 0 118 62" fill="none" stroke="#1a1a1a" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M52 14a8 8 0 1 1 10 8c-3 1-3 3-3 7v4"/><path d="M59 33 8 57h102z" stroke="#7a4a1e" stroke-width="6" stroke-linejoin="round"/></svg>';
const HUNG=['wear','tops','knit','inner'],hung=k=>HUNG.includes(k),look=k=>hung(k)?'':k==='shoes'?'shoes':'scent';
// 品ごとの行き先(Amazon・楽天・公式)
const shop=x=>x.l.map(([n,u])=>`<a href="${esc(u)}" rel="${n.startsWith('公式')?'noopener':'nofollow sponsored noopener'}" aria-label="${esc(x.n+'を'+n)}">${esc(n)}</a>`).join('');
let kind,list=[],cur=0,els=[],swing=0,vel=0,last=0,raf=0;
document.documentElement.classList.remove('no-rk');
const hd=document.querySelector('.sh');
const head=()=>{if(hd)document.documentElement.style.setProperty('--rk-hd',hd.offsetHeight+'px')};
const step=()=>rail.firstElementChild.offsetWidth;
const bar=()=>{$('bar').style.top=(hung(kind)?rail.offsetTop+10:rail.offsetTop+rail.offsetHeight-18)+'px'};
// 写真は、いま見えている品の近くだけ読み込む
const near=()=>els.forEach((n,i)=>{const m=n.querySelector('img');if(m.dataset.src&&Math.abs(i-cur)<=(innerWidth>700?6:3)){m.src=m.dataset.src;delete m.dataset.src}});
function show(k){kind=k;list=DATA.items.filter(x=>x.k===k);
 document.querySelectorAll('.rk-kinds button').forEach(b=>{const on=b.dataset.k===k,w=b.parentNode;b.setAttribute('aria-pressed',on);if(on)w.scrollLeft=b.offsetLeft-(w.clientWidth-b.offsetWidth)/2});
 rail.className='rk-rail'+(hung(k)?'':' rk-shelf rk-'+look(k));
 rail.innerHTML=list.map(x=>`<div class="rk-it"><div class="rk-in" style="--rk-hh:calc(var(--rk-h)*${x.h})">${HG}<img data-src="${x.img}" width="${x.w}" height="${x.ht}" alt="" draggable="false"></div></div>`).join('');
 els=[...rail.querySelectorAll('.rk-in')];cur=-1;bar();
 const s=Math.max(0,list.slice(0,6).findIndex((x,i)=>i>0&&x.az));
 rail.scrollLeft=Math.max(0,Math.min(s,list.length-1))*step();last=rail.scrollLeft;draw()}
function draw(){const st=step(),p=rail.scrollLeft/st,wide=innerWidth>700,push=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--rk-push'))*(kind==='shoes'?(wide?1.75:1.9):hung(kind)?1:.62),spread=kind==='shoes'?(wide?1.5:1.1):0;
 els.forEach((n,i)=>{const d=i-p,a=Math.min(Math.abs(d),1),s=Math.sign(d),ry=hung(kind)?-s*a*58:kind==='shoes'?-s*a*30:0;
  n.style.transform=`translateX(${s*a*push+d*spread*st}px) perspective(900px) rotateZ(${hung(kind)?swing*(1-.4*a):0}deg) rotateY(${ry}deg) scale(${1-.2*a})`;
  n.parentNode.style.zIndex=100-Math.round(Math.abs(d)*4)});
 const c=Math.max(0,Math.min(list.length-1,Math.round(p)));if(c!==cur){cur=c;near();info()}}
// 4品以上の組は、値段の両端にあたる2品をとなりに出す
const mates=x=>{const o=DATA.items.filter(y=>y.g===x.g&&y!==x);return o.length>2?[o[0],o[o.length-1]]:o};
const size=x=>DATA.items.filter(y=>y.g===x.g).length;
function mateText(x){const o=mates(x),nm=y=>y.b!==x.b?y.b:y.n,t=[...new Set(o.map(nm))].join('・');
 return t.length<=18?t+'と並べて比べる':`ほか${o.length}つと並べて比べる`}
function info(){const x=list[cur];$('nm').innerHTML=`<small>${esc(x.b)}</small>${esc(x.n)}`;$('pr').textContent=x.p;$('pos').textContent=`${cur+1}／${list.length}`;$('go').textContent=mateText(x);$('shop').innerHTML=shop(x);
 $('pv').disabled=cur===0;$('nx').disabled=cur===list.length-1}
function tick(){const now=rail.scrollLeft,dx=now-last;last=now;
 if(!still){vel+=(-dx*.05-swing*.09);vel*=.88;swing=Math.max(-13,Math.min(13,swing+vel))}
 draw();if(Math.abs(dx)>.3||Math.abs(swing)>.05||Math.abs(vel)>.05)raf=requestAnimationFrame(tick);else{swing=vel=0;draw();raf=0}}
const kick=()=>{if(!raf)raf=requestAnimationFrame(tick)};
rail.addEventListener('scroll',kick,{passive:true});
addEventListener('resize',()=>{head();bar();rail.scrollLeft=cur*step();draw()});
function to(i){i=Math.max(0,Math.min(list.length-1,i));rail.scrollTo({left:i*step(),behavior:still?'auto':'smooth'})}
$('pv').onclick=()=>to(cur-1);$('nx').onclick=()=>to(cur+1);
rail.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();to(cur+1)}if(e.key==='ArrowLeft'){e.preventDefault();to(cur-1)}if(e.key==='Enter')compare(list[cur])});
let dn=null,moved=0;
rail.addEventListener('pointerdown',e=>{moved=0;if(e.pointerType==='mouse'&&e.button===0)dn={x:e.clientX,s:rail.scrollLeft}});
addEventListener('pointermove',e=>{if(!dn)return;const d=e.clientX-dn.x;moved=Math.max(moved,Math.abs(d));if(moved>4)rail.classList.add('rk-drag');rail.scrollLeft=dn.s-d});
const up=()=>{if(!dn)return;dn=null;if(moved>4){to(Math.round(rail.scrollLeft/step()));setTimeout(()=>rail.classList.remove('rk-drag'),380)}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
rail.addEventListener('click',e=>{if(moved>4)return;let b=0,m=1e9;
 els.forEach((n,i)=>{const r=n.querySelector('img').getBoundingClientRect(),d=Math.abs((r.left+r.right)/2-e.clientX)-(i===cur?r.width/2:0);if(d<m){m=d;b=i}});b===cur?compare(list[cur]):to(b)});
$('go').onclick=()=>compare(list[cur]);
document.querySelectorAll('.rk-kinds button').forEach(b=>b.onclick=()=>show(b.dataset.k));
document.querySelectorAll('[data-cmp]').forEach(b=>b.onclick=()=>compare(DATA.items.find(x=>x.g===b.dataset.cmp)));
// 比べる画面。開くと住所に #cmp-回 が付き、戻るボタンで閉じる
function compare(x,arrive){const g=DATA.groups[x.g],its=[x,...mates(x)],pr=$('pair');
 $('ct').textContent=g.q;pr.className='rk-pair'+(hung(x.k)?'':' rk-sh rk-'+look(x.k))+(its.length>2?' rk-three':'');
 pr.innerHTML='<div class="rk-bar"></div>'+its.map(y=>`<div class="rk-col"><div class="rk-pic">${HG}<img src="${y.img}" width="${y.w}" height="${y.ht}" alt="${esc(y.b+' '+y.n)}"></div><div class="rk-tag"><b>${br(esc(y.b))}</b><b>${br(esc(y.n))}</b><i>${esc(y.p).replace(/^(.*(?:ml|g)) /,'<span>$1</span> ')}</i></div><p class="rk-shop">${shop(y)}</p></div>`).join('');
 const all=size(x),buy=y=>{$('lb').hidden=!y;if(y){$('lb').href=y.l[0][1];$('lb').rel=y.l[0][0].startsWith('公式')?'noopener':'nofollow sponsored noopener';$('lb').textContent=y.n+'を'+y.l[0][0]}};
 const rest=()=>{$('ans').textContent=g.a;buy()};
 $('chips').innerHTML='';rest();$('la').href=g.url;$('la').textContent=all>its.length?`記事で${all}品ぜんぶを比べる`:'くわしい記事で決める';$('lv').hidden=!g.yt;if(g.yt)$('lv').href=g.yt;
 its.forEach((y,i)=>{const b=document.createElement('button');b.type='button';b.textContent=y.f;b.setAttribute('aria-pressed','false');
  b.onclick=()=>{const on=b.getAttribute('aria-pressed')==='true',cs=pr.querySelectorAll('.rk-col');
   [...$('chips').children].forEach(c=>c.setAttribute('aria-pressed','false'));cs.forEach(c=>c.classList.remove('rk-on'));pr.classList.toggle('rk-has',!on);
   if(on){rest();return}
   b.setAttribute('aria-pressed','true');cs[i].classList.add('rk-on');$('ans').textContent=`${y.b} ${y.n}（${y.p}）が候補です。`;buy(y)};
  $('chips').append(b)});
 if(!arrive)history.pushState({rk:1},'','#cmp-'+x.g);
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;foot();
 if(!still)pr.querySelectorAll('.rk-pic').forEach((p,i)=>p.animate(hung(x.k)?[{transform:`rotate(${i?9:-9}deg)`},{transform:`rotate(${i?-4:4}deg)`},{transform:'rotate(0)'}]:[{transform:`translateX(${i?70:-70}px)`},{transform:'none'}],{duration:hung(x.k)?900:450,easing:'ease-out'}))}
function br(s){return s.replace(/(.)(?=ダウン|ジャケット|パーカ|フリース|コート|タイプ|キルト|パデッド|スニーカー)/g,'$1<wbr>')}
function foot(){const p=$('pair');if(!p.classList.contains('rk-sh'))return;const c=p.querySelector('.rk-col');p.querySelector('.rk-bar').style.top=c.offsetTop+c.querySelector('.rk-pic').offsetHeight-3+'px'}
$('cx').onclick=()=>dlg.close();
dlg.addEventListener('close',()=>{if(history.state&&history.state.rk)history.back();else if(/^#cmp-/.test(location.hash))history.replaceState(null,'',location.pathname+location.search)});
const arrive=()=>{const m=location.hash.match(/^#cmp-(\d{3}|[cw]\d{2})$/),x=m&&DATA.items.find(y=>y.g===m[1]);if(x)compare(x,true);else{if(dlg.open)dlg.close();const k=location.hash.match(/^#kind-([a-z]+)$/);if(k&&k[1]!==kind&&DATA.items.some(y=>y.k===k[1])){show(k[1]);scrollTo(0,0)}}};
addEventListener('popstate',arrive);
head();show(document.querySelector('.rk-top').dataset.k0||'wear');new ResizeObserver(()=>{head();bar();draw()}).observe(document.querySelector('.rk-stage'));new ResizeObserver(foot).observe($('pair'));arrive();
})();
