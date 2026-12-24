/** Footer scene, "The next stop": golden hour, two friends wait for the bus under the four project buildings. */
const A = '/images/footer/',
  P = '/images/play/',
  el = (h) => {
    const t = document.createElement('template');
    t.innerHTML = h.trim();
    return t.content.firstElementChild;
  };
const sp=(u,n,i,k,cx,g,c='',st='')=>`<i class="spr fb-s ${c}" style="--n:${n};--i:${i};background-image:url(${u}.webp);left:${(cx-52*k).toFixed(1)}px;top:${(g-134*k).toFixed(1)}px;width:${(104*k).toFixed(1)}px;height:${(140*k).toFixed(1)}px;${st}"></i>`;
const lampP=(x,g,k=.4)=>sp(P+'town',5,1,k,x,g);
const hs=(i,k,x,g,c)=>sp(P+'street-s',8,i,k,x,g,c);
/* the bus: its left end sits at the group's origin, wheels on line g */
const bus=(k,g,cls='',st='')=>`<div class="fb-bus ${cls}" style="${st}">${cls?sp(A+'bus2',2,0,k,0,g+.6*k)+(cls==='halt'?sp(A+'bus2',2,1,k,0,g+.6*k,'fb-in2'):''):sp(P+'town',5,2,k,0,g+.6*k)}${[18,66].map(w=>{const q=k*.27;return `<i class="fb-w" style="left:${((w+10-52)*k-52*q).toFixed(2)}px;top:${(g-6.6*k-70*q).toFixed(2)}px;width:${104*q}px;height:${140*q}px;transform-origin:${52*q}px ${70*q}px;background-image:url(${P}town.webp)"></i>`}).join('')}</div>`;
const H = 134;
const art = () => {
   /* same four buildings, same order as the hero; [sprite, x, x on phones] */
   const B=[[2,344,474],[1,488,535],[0,792,745],[3,936,807]],b=([i,x,m],j)=>`<span class="ns-b" style="--mv:${m-x}px;--ox:${x}px">${hs(i,.69,x,97)+sp(P+'street-s',8,i+4,.69,x,97,'ns-lit',`--d:${.2+j*.35}s`)}</span>`,L=x=>`<u class="ns-gl" style="left:${x-30}px;top:27px"></u>${lampP(x,107,.56)}`,I=(f,y,h)=>`<img class="fb-l" src="${A}${f}.webp" alt="" style="left:0;top:${y}px;width:1280px;height:${h}px">`,cl=(x,y,w,d)=>`<img class="fb-l fb-cl" src="${A}ncl.webp" alt="" style="left:${x}px;top:${y}px;width:${w}px;height:${(w*46/88).toFixed(1)}px;--d:${d}s">`;
   /* the two who are waiting: [name, middle, width, height, window] */
   const W=[['bird',627,30,28.6,19],['bunny',653.5,27,27.5,38]],K=.7,who=W.map(([n,x,w,h],j)=>`<span class="ns-w" style="left:${x-w/2}px;top:${88.6-h}px;width:${w}px;height:${h}px;--dl:${j*.75}s"><img src="${A}w-${n}.webp" alt=""></span>`).join(''),ride=W.map(([n,,,,c],j)=>`<span class="ns-r" style="left:${((c-42)*K).toFixed(1)}px;top:${(126.4-(126-71)*K).toFixed(1)}px;width:${15*K}px;height:${19*K}px;--dl:${j*.75}s"><img src="${A}w-${n}.webp?2" alt=""></span>`).join('');
   return `<u class="ns-halo"></u><img class="ns-sun" src="${A}nsun.webp" alt="">`+cl(418,-18,50,0)+`<span class="ns-cl">${cl(766,-10,44,-6)}</span>`+cl(1052,-26,40,-3)+cl(204,-14,44,-9)+I('nsb',24,100)+B.map(b).join('')+I('nsf',82,60)+`<span class="ns-in">${L(416)+L(864)}</span>`+sp(A+'stop',3,0,.84,640,106)+sp(A+'stop',3,1,.62,697,106)+'<u class="ns-glass"></u>'+who+bus(K,126,'ns').replace(/<\/div>$/,ride+'</div>')+'<u class="ns-warm"></u><u class="ns-road"></u>'};
export function nextStop(f) {
  const inn = f.querySelector('.footer__inner');
  const n = el(`<div class="fb ns" aria-hidden="true"><div class="fb-in">${art()}</div></div>`),
    b = n.firstElementChild;
  f.classList.add('has-fb', 'has-ns');
  f.prepend(n);
  const fitW=()=>{const w=f.clientWidth,k=Math.max(w/1280,w<720?.98:Math.min(1.5,Math.max(1.1,w/700)));n.classList.toggle('small',w<720);n.classList.toggle('tight',w<1000);n.style.setProperty('--k',k);b.style.width='1280px';b.style.height=H+'px';b.style.transform=`translate(${w/2-640*k}px,0) scale(${k})`;b.style.setProperty('--from',Math.round(-w/2/k-80)+'px');b.style.setProperty('--to',Math.round(w/2/k+80)+'px');inn.style.minHeight='';inn.style.paddingBottom=Math.round((w<720?126:127)*k+(w<720?12:12))+'px';f.style.setProperty('--art',Math.round(H*k)+'px')};
  new ResizeObserver(fitW).observe(f);
  fitW();
  new IntersectionObserver((e) => n.classList.toggle('go', e[0].isIntersecting), { threshold: 0.12 }).observe(n);
}
