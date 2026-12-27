// ---- a small neural network: any layer sizes, tanh inside, softmax at the end, trained with Adam
class Mlp{
  constructor(sizes){this.z=sizes;this.t=0;this.W=[];for(let l=1;l<sizes.length;l++){const n=(sizes[l-1]+1)*sizes[l],w=new Float64Array(n),s=Math.sqrt(2/(sizes[l-1]+sizes[l]));for(let i=0;i<n;i++)w[i]=(Math.random()*2-1)*s*1.7;this.W.push({w,g:new Float64Array(n),m:new Float64Array(n),v:new Float64Array(n)})}}
  run(x){const A=[x];this.W.forEach(({w},l)=>{const a=A[l],n=this.z[l],o=new Float64Array(this.z[l+1]),lastL=l===this.W.length-1;
    for(let j=0,k=0;j<o.length;j++){let s=0;for(let i=0;i<n;i++)s+=w[k++]*a[i];s+=w[k++];o[j]=lastL?s:Math.tanh(s)}
    if(lastL){const top=Math.max(...o);let t=0;for(let j=0;j<o.length;j++)t+=o[j]=Math.exp(o[j]-top);for(let j=0;j<o.length;j++)o[j]/=t}A.push(o)});return A}
  ask(x){return this.run(x).at(-1)}
  train(X,Y,rate,decay=0){let loss=0;for(const W of this.W)W.g.fill(0);
    X.forEach((x,q)=>{const A=this.run(x);let d=A.at(-1).slice();loss-=Math.log(d[Y[q]]+1e-12);d[Y[q]]-=1;
      for(let l=this.W.length-1;l>=0;l--){const {w,g}=this.W[l],a=A[l],n=this.z[l],back=new Float64Array(n);
        for(let j=0,k=0;j<d.length;j++){for(let i=0;i<n;i++,k++){back[i]+=w[k]*d[j];g[k]+=d[j]*a[i]}g[k++]+=d[j]}
        if(l)for(let i=0;i<n;i++)back[i]*=1-a[i]*a[i];d=back}});
    this.t++;const c1=1-.9**this.t,c2=1-.999**this.t;
    for(const {w,g,m,v} of this.W)for(let i=0;i<w.length;i++){const s=g[i]/X.length+decay*w[i];m[i]=.9*m[i]+.1*s;v[i]=.999*v[i]+.001*s*s;w[i]-=rate*m[i]/c1/(Math.sqrt(v[i]/c2)+1e-8)}
    return loss/X.length}
}
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const bars=(names,p)=>names.map((n,i)=>`<div class="bar"><span>${esc(n)}</span><i><b style="width:${(p[i]*100).toFixed(1)}%"></b></i><span>${Math.round(p[i]*100)}%</span></div>`).join('');
const wordsOf=t=>t.toLowerCase().match(/[\p{L}\p{N}']+/gu)||[];
const PATTERNS={
  'Two groups':()=>Array.from({length:40},(_,i)=>{const k=i%2,s=k?1:-1;return [s*.45+rnd(.3),s*.4+rnd(.3),k]}),
  Crossed:()=>Array.from({length:48},(_,i)=>{const x=i%4<2?1:-1,y=i%2?1:-1;return [x*.5+rnd(.3),y*.5+rnd(.3),x*y>0?1:0]}),
  Ring:()=>Array.from({length:60},(_,i)=>{const k=i%2,r=k?Math.random()*.3:.65+Math.random()*.22,a=Math.random()*7;return [r*Math.cos(a),r*Math.sin(a),k]})};
const rnd=s=>(Math.random()*2-1)*s;
function plot(cv,net,pts){
  const c=cv.getContext('2d'),S=cv.width,N=42,q=S/N;
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const p=net.ask([(i+.5)/N*6-3,(j+.5)/N*6-3])[1],d=Math.abs(p-.5)*2;c.fillStyle=p>.5?`rgb(${255-d*95},${225-d*20},${205+d*40})`:`rgb(255,${225-d*50},${205-d*85})`;c.fillRect(i*q,j*q,q+1,q+1)}
  c.lineWidth=2;c.strokeStyle='#fff';
  for(const [x,y,k] of pts){const X=(x+1)/2*S,Y=(y+1)/2*S,r=S/50+1;c.fillStyle=k?'#0e527f':'#b23c05';c.beginPath();k?c.rect(X-r,Y-r,2*r,2*r):c.arc(X,Y,r+1,0,7);c.fill();c.stroke()}
}
// rounds to do since the last picture, so that training takes equally long on a slow screen
const pace=perSecond=>{let last=performance.now();return ()=>{const now=performance.now(),n=Math.max(1,Math.min(perSecond,Math.round((now-last)/1000*perSecond)));last=now;return n}};
const grow=p=>[p[0]*3,p[1]*3];
function heroNet(cv){
  const pts=PATTERNS.Ring();let net=new Mlp([2,8,2]),n=0;const X=pts.map(grow),Y=pts.map(p=>p[2]);
  if(still()){for(;n<400;n++)net.train(X,Y,.03);return plot(cv,net,pts)}
  const due=pace(120),go=()=>{if(!cv.isConnected||n>420)return;for(let i=due();i>0;i--,n++)net.train(X,Y,.025);plot(cv,net,pts);requestAnimationFrame(go)};go();
}

const Labs={
  // ---- draw something, name it, and a network learns it
  draw(el,arg){
    const names=arg.split(','),N=16,ex=[];let net=null,lines=[],cur=null;
    el.innerHTML=`<h3>Teach it your drawings</h3><div class="two"><div><canvas width="300" height="300" aria-label="Drawing box"></canvas><div class="bs"><button type="button" data-x="clear">Clear</button><button type="button" data-x="forget">Forget everything</button></div></div>
<div>${names.length>2?names.map((n,i)=>`<label>Name ${i+1}<input type="text" data-n="${i}" value="${esc(n)}" maxlength="14"></label>`).join(''):''}<div class="bs" id="sv"></div><p class="st" role="status"></p><div class="ans"></div></div></div>`;
    const cv=el.querySelector('canvas'),c=cv.getContext('2d'),st=el.querySelector('.st'),ans=el.querySelector('.ans');
    const paper=()=>{c.fillStyle='#fff';c.fillRect(0,0,300,300);c.strokeStyle='#14242f';c.lineWidth=12;c.lineCap=c.lineJoin='round';for(const l of lines){c.beginPath();l.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(l.length===1)c.lineTo(l[0][0]+.1,l[0][1]);c.stroke()}};
    // cut the drawing out, enlarge it, and spread the ink over 16 by 16 dots
    const read=(tilt=0,sx=1,sy=1)=>{const P=[];for(const l of lines)for(let i=0;i<l.length;i++){const [a,b]=l[i],[p,q]=l[Math.max(0,i-1)],n=Math.max(1,Math.hypot(a-p,b-q)/3|0);for(let k=1;k<=n;k++){const x=p+(a-p)*k/n,y=q+(b-q)*k/n;P.push([(x*Math.cos(tilt)-y*Math.sin(tilt))*sx,(x*Math.sin(tilt)+y*Math.cos(tilt))*sy])}}
      const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),s=(N-4)/Math.max(x1-x0,y1-y0,24),g=new Float64Array(N*N);
      for(const [x,y] of P){const u=(x-(x0+x1)/2)*s+N/2-.5,v=(y-(y0+y1)/2)*s+N/2-.5;for(let i=Math.floor(u);i<=u+1;i++)for(let j=Math.floor(v);j<=v+1;j++)if(i>=0&&j>=0&&i<N&&j<N)g[j*N+i]=Math.max(g[j*N+i],(1-Math.min(1,Math.abs(u-i)))*(1-Math.min(1,Math.abs(v-j)))*1.6)}
      return g.map(v=>Math.min(1,v))};
    const num=i=>ex.filter(e=>e.k===i).length/6;
    const tell=()=>{el.querySelector('#sv').innerHTML=names.map((n,i)=>`<button type="button" data-s="${i}">Save as ${esc(n)} (${num(i)})</button>`).join('');
      const miss=names.find((_,i)=>num(i)<2);
      if(miss!==undefined&&!net){st.textContent=ex.length?`Now save at least two drawings of ${miss}.`:'Draw in the box, then save the drawing under its name.';ans.innerHTML='';return}
      if(!lines.length){st.textContent='Learned. Draw something and see what it thinks.';ans.innerHTML='';return}
      const p=net.ask(read());st.textContent='It thinks this is:';ans.innerHTML=bars(names,p)};
    const learn=()=>{if(names.some((_,i)=>num(i)<2))return;net=new Mlp([N*N,16,names.length]);const X=ex.map(e=>e.g),Y=ex.map(e=>e.k);const turns=Math.min(120,Math.ceil(6000/X.length)+30);for(let i=0;i<turns;i++)net.train(X,Y,.01,.001)};
    const at=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*300,(e.clientY-r.top)/r.height*300]};
    cv.onpointerdown=e=>{e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch{}cur=[at(e)];lines.push(cur);paper()};
    cv.onpointermove=e=>{if(cur){cur.push(at(e));paper()}};
    cv.onpointerup=cv.onpointercancel=()=>{if(cur){cur=null;tell()}};
    el.onclick=e=>{const b=e.target.closest('button');if(!b)return;
      if(b.dataset.s){const i=+b.dataset.s;if(!lines.length){st.textContent='Draw something first.';return}
        ex.push({k:i,g:read()});for(let q=0;q<5;q++)ex.push({k:i,g:read(rnd(.25),1+rnd(.15),1+rnd(.15))});lines=[];paper();learn();tell();el.querySelector(`[data-s="${i}"]`).focus({preventScroll:true})}
      else{lines=[];if(b.dataset.x==='forget'){ex.length=0;net=null}paper();tell()}};
    el.oninput=e=>{if(e.target.dataset.n){names[+e.target.dataset.n]=e.target.value.trim()||'?';tell()}};
    paper();tell();
  },
  // ---- a line through five points, by hand or by gradient descent
  line(el,mode){
    const xs=[1,2,3,4,5],ys=[52,61,70,79,88],px=x=>40+x*68,py=y=>250-y*2.2;let w=2,b=30,run=0,n=0,rate=.03,due;const learn=mode==='learn';
    el.innerHTML=`<h3>${learn?'Let it learn':'Find the line yourself'}</h3><svg viewBox="0 0 440 280" role="img" aria-label="Scores against hours, with the line of the model"></svg><output></output>
${learn?`<label>Learning rate<select><option value=".003">0.003, tiny steps</option><option value=".03" selected>0.03, good steps</option><option value=".09">0.09, too big</option></select></label><div class="bs"><button type="button" data-x="go">Learn</button><button type="button" data-x="one">One step</button><button type="button" data-x="reset">Start again</button></div>`
:`<label>w, points per hour<input type="range" min="-5" max="20" step="0.5" value="2" data-v="w"></label><label>b, score with no study<input type="range" min="0" max="80" step="1" value="30" data-v="b"></label>`}`;
    const loss=()=>xs.reduce((s,x,i)=>s+(w*x+b-ys[i])**2,0)/5,out=el.querySelector('output'),go=el.querySelector('[data-x=go]');
    const draw=()=>{const l=loss(),cy=v=>Math.max(-3e3,Math.min(3e3,py(v)));
      el.querySelector('svg').innerHTML=`<path d="M40 8V250H430" fill="none" stroke="var(--soft)"/>${[0,1,2,3,4,5].map(i=>`<text x="${px(i)}" y="270" text-anchor="middle">${i}</text>`).join('')}${[25,50,75,100].map(v=>`<text x="32" y="${py(v)+4}" text-anchor="end">${v}</text>`).join('')}${xs.map((x,i)=>`<path d="M${px(x)} ${cy(ys[i])}V${cy(w*x+b)}" stroke="var(--b)" stroke-width="2" stroke-dasharray="4 3"/>`).join('')}<path d="M${px(0)} ${cy(b)}L${px(5.6)} ${cy(w*5.6+b)}" stroke="var(--a)" stroke-width="4"/>${xs.map((x,i)=>`<circle cx="${px(x)}" cy="${py(ys[i])}" r="6" fill="var(--b)"/>`).join('')}`;
      const f=v=>Math.abs(v)>1e6?v.toExponential(1):v.toFixed(1);out.textContent=(learn?`Step ${n}. `:'')+`w = ${f(w)}, b = ${f(b)}, loss = ${f(l)}`+(l<.05?'. Perfect.':l>1e7?'. The steps are too big.':'')};
    const step=()=>{let gw=0,gb=0;xs.forEach((x,i)=>{const e=w*x+b-ys[i];gw+=2*e*x/5;gb+=2*e/5});w-=rate*gw;b-=rate*gb;n++};
    const stop=()=>{run=0;go.textContent='Learn'},tick=()=>{if(!run||!el.isConnected)return;for(let i=due()*(rate<.05&&n>30?20:1);i>0&&loss()<1e7&&loss()>.05;i--)step();draw();const l=loss();if(l<.05||l>1e7||n>9000)return stop();setTimeout(tick,90)};
    el.oninput=e=>{if(e.target.dataset.v){e.target.dataset.v==='w'?w=+e.target.value:b=+e.target.value;draw()}else rate=+e.target.value};
    el.onclick=e=>{const x=e.target.dataset?.x;if(!x)return;if(x==='go'){if(run)return stop();if(loss()<.05||loss()>1e7){w=2;b=30;n=0}run=1;due=pace(11);go.textContent='Pause';tick()}else{stop();if(x==='one')step();else{w=2;b=30;n=0}draw()}};
    draw();
  },
  // ---- more and more bends through ten points
  fit(el){
    const f=x=>1.1*Math.sin(2.1*x+.4),T=[-1,-.8,-.55,-.35,-.1,.1,.3,.55,.8,1],E=[.28,-.3,.25,-.22,.3,-.27,.22,-.3,.26,-.2],tr=T.map((x,i)=>[x,f(x)+E[i]]),te=[-.9,-.68,-.45,-.2,.2,.42,.68,.9].map((x,i)=>[x,f(x)+[.1,-.08,.06,-.1,.08,-.06,.1,-.08][i]]);
    el.innerHTML=`<h3>How free should the curve be?</h3><svg viewBox="0 0 440 260" role="img" aria-label="A curve through example points and hidden test points"></svg><label>Freedom of the curve: <span></span><input type="range" min="1" max="9" value="1"></label><output></output>`;
    const solve=d=>{const n=d+1,A=Array.from({length:n},(_,i)=>[...Array.from({length:n},(_,j)=>tr.reduce((s,[x])=>s+x**(i+j),0)+(i===j?1e-9:0)),tr.reduce((s,[x,y])=>s+y*x**i,0)]);
      for(let i=0;i<n;i++){let p=i;for(let r=i;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];for(let r=0;r<n;r++)if(r!==i){const k=A[r][i]/A[i][i];for(let c=i;c<=n;c++)A[r][c]-=k*A[i][c]}}return A.map((r,i)=>r[n]/r[i])};
    const X=x=>220+x*205,Y=y=>130-y*62;
    const draw=()=>{const d=+el.querySelector('input').value,w=solve(d),g=x=>w.reduce((s,c,i)=>s+c*x**i,0),er=P=>P.reduce((s,[x,y])=>s+(g(x)-y)**2,0)/P.length;let p='';for(let i=0;i<=160;i++){const x=-1+i/80;p+=(i?'L':'M')+X(x).toFixed(1)+' '+Math.max(-50,Math.min(310,Y(g(x)))).toFixed(1)}
      el.querySelector('svg').innerHTML=`<path d="${p}" fill="none" stroke="var(--a)" stroke-width="3.5"/>${tr.map(([x,y])=>`<circle cx="${X(x)}" cy="${Y(y)}" r="6" fill="var(--b)"/>`).join('')}${te.map(([x,y])=>`<path d="M${X(x)-5} ${Y(y)-5}l10 10m0-10l-10 10" stroke="var(--ink)" stroke-width="2.5"/>`).join('')}`;
      el.querySelector('label span').textContent=d;const a=er(tr),b=er(te);el.querySelector('output').textContent=`Training error ${a.toFixed(3)}, test error ${b.toFixed(3)}`};
    el.oninput=draw;draw();
  },
  // ---- a network that colours the plane
  net(el,arg){
    let H=+arg,pts=PATTERNS['Two groups'](),net,n=0,loss=1,on=false,kind=0,due,end=0;const free=H>0;if(free)pts=PATTERNS.Crossed();
    el.innerHTML=`<h3>${free?'Train a network':'Train one neuron'}</h3><div class="two"><canvas width="300" height="300" aria-label="Points of two groups. Tap to add one."></canvas><div><div class="bs">${Object.keys(PATTERNS).map(k=>`<button type="button" data-p="${k}">${k}</button>`).join('')}<button type="button" data-p="">Empty</button></div>
<p>Tap the picture to add a point:</p><div class="bs"><button type="button" data-k="0" aria-pressed="true">Orange dot</button><button type="button" data-k="1" aria-pressed="false">Blue square</button></div>
${free?`<label>Hidden neurons: <span>${H}</span><input type="range" min="1" max="8" value="${H}"></label>`:''}<div class="bs"><button type="button" data-x="go">Train</button><button type="button" data-x="new">New random start</button></div><output></output></div></div>`;
    const cv=el.querySelector('canvas'),out=el.querySelector('output'),go=el.querySelector('[data-x=go]');
    const fresh=()=>{net=new Mlp(H?[2,H,2]:[2,2]);n=0;stop();draw()},stop=()=>{on=false;go.textContent='Train'};
    const draw=()=>{plot(cv,net,pts);const ok=pts.filter(p=>net.ask(grow(p))[1]>.5==p[2]).length;out.textContent=pts.length?`Round ${n}: ${ok} of ${pts.length} points correct`:'Add some points of both colours.'};
    const tick=()=>{if(!on||!el.isConnected)return;const X=pts.map(grow),Y=pts.map(p=>p[2]);for(let i=due();i>0&&n<end;i--,n++)loss=net.train(X,Y,.03);draw();if(loss<.02||n>=end)return stop();requestAnimationFrame(tick)};
    cv.onpointerdown=e=>{const r=cv.getBoundingClientRect();pts.push([(e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1,kind]);draw()};
    el.oninput=e=>{H=+e.target.value;el.querySelector('label span').textContent=H;fresh()};
    el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
      if(d.p!==undefined){pts=d.p?PATTERNS[d.p]():[];fresh()}else if(d.k){kind=+d.k;el.querySelectorAll('[data-k]').forEach(q=>q.setAttribute('aria-pressed',q===b))}
      else if(d.x==='new')fresh();else if(on)stop();else if(pts.length){on=true;end=n+1500;due=pace(300);go.textContent='Pause';tick()}};
    fresh();
  },
  // ---- naive Bayes on two boxes of messages
  mood(el){
    el.innerHTML=`<h3>Teach it moods</h3><label>Happy messages, one per line<textarea>ang saya ko today
I passed the exam, yes!
sobrang saya, thank you
best day ever with friends
kain tayo, libre ko</textarea></label><label>Sad messages, one per line<textarea>ang lungkot ko today
I failed the exam
sobrang pagod at lungkot
I miss my friends
umulan at nabasa ako</textarea></label><label>Now write a new message<input type="text" value="sobrang saya with my friends"></label><div class="ans"></div><p class="why"></p>`;
    const [a,b]=el.querySelectorAll('textarea'),q=el.querySelector('input');
    const draw=()=>{const C=[a,b].map(t=>{const c=new Map();for(const w of wordsOf(t.value))c.set(w,(c.get(w)||0)+1);return c}),V=new Set([...C[0].keys(),...C[1].keys()]).size+1,sum=C.map(c=>[...c.values()].reduce((s,v)=>s+v,0)+V);
      const ws=wordsOf(q.value),clue=ws.map(w=>[w,Math.log(((C[0].get(w)||0)+1)/sum[0])-Math.log(((C[1].get(w)||0)+1)/sum[1]),C[0].has(w)||C[1].has(w)]),t=clue.reduce((s,c)=>s+(c[2]?c[1]:0),0),p=1/(1+Math.exp(-t));
      el.querySelector('.ans').innerHTML=bars(['Happy','Sad'],[p,1-p]);
      const say=(n,f)=>{const l=clue.filter(f).map(c=>c[0]);return l.length?`${n}: ${[...new Set(l)].join(', ')}. `:''};
      el.querySelector('.why').textContent=say('Happy clues',c=>c[2]&&c[1]>.25)+say('Sad clues',c=>c[2]&&c[1]<-.25)+say('Never seen, so ignored',c=>!c[2])};
    el.oninput=draw;draw();
  },
  // ---- next word by counting
  next(el){
    el.innerHTML=`<h3>Write like this text</h3><label>Text to learn from<textarea>The cat sat on the mat. The dog sat on the rug. The cat saw the dog and the dog saw the cat. A bird sat on the roof and sang to the river. The cat ran to the roof. The bird saw the cat and flew to the river. The dog ran to the river and drank. The river sang to the dog and the cat sat on the rug.</textarea></label>
<label>Memory<select><option value="1">1 word</option><option value="2">2 words</option></select></label><div class="bs"><button type="button">Write something</button></div><p class="said" role="status"></p><p class="why"></p>`;
    const box=el.querySelector('textarea'),sel=el.querySelector('select');
    const go=()=>{const k=+sel.value,W=box.value.match(/[\p{L}\p{N}'’-]+|[.!?,]/gu)||[],T=new Map();
      for(let i=k;i<W.length;i++){const key=W.slice(i-k,i).join(' ').toLowerCase();T.has(key)||T.set(key,[]);T.get(key).push(W[i])}
      if(!T.size){el.querySelector('.said').textContent='Give it a longer text first.';el.querySelector('.why').textContent='';return}
      const starts=[0];for(let i=1;i<W.length-k;i++)if(/[.!?]/.test(W[i-1]))starts.push(i);const s=starts[Math.random()*starts.length|0],o=W.slice(s,s+k);
      while(o.length<40){const l=T.get(o.slice(-k).join(' ').toLowerCase());if(!l)break;o.push(l[Math.random()*l.length|0]);if(o.length>25&&/[.!?]/.test(o.at(-1)))break}
      el.querySelector('.said').textContent=o.join(' ').replace(/ ([.!?,])/g,'$1');
      const top=[...T].sort((x,y)=>new Set(y[1]).size-new Set(x[1]).size)[0];el.querySelector('.why').textContent=`It knows ${T.size} beginnings. After "${top[0]}" it can choose: ${[...new Set(top[1])].slice(0,8).join(', ')}.`};
    el.querySelector('button').onclick=go;sel.onchange=go;go();
  },
  // ---- attention with vectors chosen by hand: [animal, food, action, feeling]
  attention(el){
    const W=[['The',[0,0,0,0],[0,0,0,0]],['cat',[3,0,0,0],[1,0,1,1]],['drank',[0,0,3,0],[2,2,0,0]],['the',[0,0,0,0],[0,0,0,0]],['milk',[0,3,0,0],[0,1,2,0]],['because',[0,0,0,0],[0,0,2,0]],['it',[1,0,0,0],[2,0,0,0]],['was',[0,0,1,0],[1,0,0,0]],['hungry',[0,0,0,2],[2,1,0,0]]];let sel=6;
    const draw=()=>{const q=W[sel][2],m=W.slice(0,sel+1).map(w=>w[1].reduce((s,v,i)=>s+v*q[i],0)*.75),t=m.reduce((s,v)=>s+Math.exp(v),0),p=m.map(v=>Math.exp(v)/t);
      el.innerHTML=`<h3>Where does a word look?</h3><div class="bs">${W.map((w,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===sel}">${w[0]}</button>`).join('')}</div><p>"${W[sel][0]}" looks at:</p>${bars(W.slice(0,sel+1).map(w=>w[0]),p)}`};
    el.onclick=e=>{const i=e.target.dataset?.i;if(i!==undefined){sel=+i;draw();el.querySelector(`[data-i="${i}"]`).focus({preventScroll:true})}};draw();
  },
  // ---- softmax with a temperature
  temperature(el){
    const w=['rice','bread','noodles','pizza','homework'],s=[3,2.2,1.8,1,-1.5];
    el.innerHTML=`<h3>For lunch I had ...</h3><label>Temperature: <span></span><input type="range" min="0.1" max="3" step="0.1" value="1"></label><div class="ans"></div><div class="bs"><button type="button">Draw ten times</button></div><p class="said" role="status"></p>`;
    const P=()=>{const t=+el.querySelector('input').value,e=s.map(v=>Math.exp((v-3)/t)),a=e.reduce((x,y)=>x+y);return e.map(v=>v/a)},draw=()=>{el.querySelector('label span').textContent=(+el.querySelector('input').value).toFixed(1);el.querySelector('.ans').innerHTML=bars(w,P())};
    el.oninput=draw;el.querySelector('button').onclick=()=>{const p=P();el.querySelector('.said').textContent=Array.from({length:10},()=>{let r=Math.random(),i=0;while(i<4&&(r-=p[i])>0)i++;return w[i]}).join(', ')};draw();
  },
  // ---- the messages between a program and a model that can use tools
  tools(el){
    const NOTES=['DHCP gives a computer its IP address automatically.','DNS turns a name such as example.com into an IP address.','The networking exam is on Friday in room 204.'],ASK=['What is 37 * 482?','What day is it today?','What do my notes say about DNS?','Why is the sky blue?'];
    // a small calculator: brackets first, then * and /, then + and -
    const sum=t=>{const s=t.replace(/[×x]/gi,'*').replace(/÷/g,'/').replace(/[\s,]/g,'');let i=0;
      const one=()=>{if(s[i]==='-'){i++;return -one()}if(s[i]==='('){i++;const v=add();if(s[i++]!==')')throw 0;return v}const m=/^\d+(\.\d+)?/.exec(s.slice(i));if(!m)throw 0;i+=m[0].length;return +m[0]},
        mul=()=>{let v=one();while(s[i]==='*'||s[i]==='/')v=s[i++]==='*'?v*one():v/one();return v},add=()=>{let v=mul();while(s[i]==='+'||s[i]==='-')v=s[i++]==='+'?v+mul():v-mul();return v};
      const v=add();if(i<s.length||!isFinite(v))throw 0;return String(+v.toPrecision(12))};
    const TOOLS={calculate:sum,today:()=>new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}),search_notes:w=>NOTES.filter(n=>wordsOf(n).includes(w)).join('\n')||'nothing found'};
    // the rules that play the model: which tool fits the question?
    const pick=q=>{const m=q.match(/[-(]*\d[\d\s.,()]*(?:[-+*/x×÷][\s(-]*\d[\d\s.,()]*)+/i);if(m)return ['calculate',m[0].replace(/[\s.,]+$/,'')];
      if(/\b(day|date|today|petsa|araw)\b/i.test(q))return ['today',''];
      const w=wordsOf(q).filter(w=>w.length>2&&!/^(the|what|about|notes?|say|does|and|for|how|when|are|its|with)$/.test(w)).find(w=>NOTES.some(n=>wordsOf(n).includes(w)));
      return w||/\bnotes?\b/i.test(q)?['search_notes',w||wordsOf(q).at(-1)]:null};
    el.innerHTML=`<h3>Follow the messages</h3><p>There is no big model in this page. A few simple rules play its part, so that you can see who says what. The tools are real.</p><div class="bs">${ASK.map(q=>`<button type="button">${q}</button>`).join('')}</div><label>Your own question<input type="text" value="${ASK[0]}"></label><ol class="talk" aria-live="polite"></ol>`;
    const box=el.querySelector('input'),draw=()=>{const q=box.value.trim(),o=[];const add=(who,text)=>o.push(`<li${who.startsWith('Model')?' class="m"':''}><b>${who}</b>${esc(text)}</li>`);
      if(q){add('Program to model',`${q}\nYou may use: calculate, today, search_notes`);const t=pick(q);
        if(!t)add('Model to you','No tool fits, so I answer from memory. Check it, because nobody else did.');
        else{const [name,x]=t;let r;try{r=TOOLS[name](x)}catch{r='error: I cannot work this out'}
          add('Model to program',`Please run ${name}${x?` with "${x}"`:''}`);add('Program to model',`${name} says: ${r}`);
          add('Model to you',/^(error|nothing)/.test(r)?'I could not find that out, so I will not guess.':name==='calculate'?`${x} is ${r}.`:name==='today'?`Today is ${r}.`:`Your notes say: ${r}`)}}
      el.querySelector('.talk').innerHTML=o.join('')};
    el.oninput=draw;el.onclick=e=>{const b=e.target.closest('button');if(b){box.value=b.textContent;draw()}};draw();
  },
  // ---- search in notes, and the message that a model would get
  notes(el){
    el.innerHTML=`<h3>Search your notes</h3><label>Notes, one per line<textarea>DHCP gives a computer its IP address automatically.
DNS turns a name such as example.com into an IP address.
A switch connects computers in the same network.
A router connects different networks.
The networking exam is on Friday in room 204.</textarea></label><label>Question<input type="text" value="When is the exam?"></label><p>The message for the model:</p><p class="said"></p>`;
    const box=el.querySelector('textarea'),q=el.querySelector('input');
    const draw=()=>{const N=box.value.split('\n').map(s=>s.trim()).filter(Boolean),S=N.map(n=>new Set(wordsOf(n))),Q=new Set(wordsOf(q.value)),rare=w=>Math.log(1+N.length/(1+S.filter(s=>s.has(w)).length)),r=N.map((n,i)=>[n,[...Q].reduce((s,w)=>s+(S[i].has(w)?rare(w):0),0)]).filter(x=>x[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,2);
      el.querySelector('.said').textContent=`Answer only from these notes. If the answer is not there, say you don't know.\n\n${r.length?r.map(x=>`- ${x[0]}  (match ${x[1].toFixed(1)})`).join('\n'):'(no note fits)'}\n\nQuestion: ${q.value}`};
    el.oninput=draw;draw();
  }
};
