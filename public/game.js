{
const COL=['#d92b3a','#2459e0','#12824a','#8034d4','#c2560a','#0b7c8c'],START=20,MAXP=6;
const MODES={live:'Live countdown',turn:'Take turns',seal:'Secret bids'};
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=rnd(i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const st=(k,v,S='localStorage')=>{try{const s=window[S];if(v===undefined)return JSON.parse(s.getItem('tda-'+k));v===null?s.removeItem('tda-'+k):s.setItem('tda-'+k,JSON.stringify(v))}catch{return null}};
const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>(x%36).toString(36)).join('');
let myId=st('id',undefined,'sessionStorage')||rid();st('id',myId,'sessionStorage');

/* ---------- sound ---------- */
let ac,mute=!!st('mute');
function beep(f,d=.09,type='triangle',at=0,v=.16){if(mute)return;try{ac??=new AudioContext();if(ac.state=='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}}
const snd={bid:n=>beep(380+n*30),sold(){beep(150,.12,'square');beep(110,.2,'square',.14)},tick:()=>beep(880,.04,'sine',0,.07),win(){[523,659,784,1047].forEach((f,i)=>beep(f,.22,'triangle',i*.13))}};

/* ---------- rules engine: runs on the shared screen, or on the host's device ---------- */
let H=null; // full game, only on the device that runs it
const now=()=>Date.now();
function setT(ms){H.end=now()+ms;H.dur=ms;H.ts=(H.ts||0)+1}
function newGame(cfg,players){
 // skip categories and upgrades this device saw recently, so rounds stay fresh
 const old=st('fresh')||{c:[],i:{}},P=players.length,pool=CATS.map((_,i)=>i).filter(i=>!old.c.slice(-16).includes(i));
 const cat=cfg.cat>=0?cfg.cat:pool[rnd(pool.length)],lots=cfg.even?Math.max(1,Math.round(cfg.lots/P))*P:cfg.lots;
 const all=CATS[cat].items.map((_,i)=>i),last=old.i[cat]||[],items=shuf([...shuf(all.filter(i=>!last.includes(i))),...last.filter(i=>i<all.length).reverse()].slice(0,lots));
 old.c=[...old.c.filter(c=>c!=cat),cat];old.i[cat]=[...items,...last.filter(i=>!items.includes(i))].slice(0,Math.max(0,all.length-4));st('fresh',old);
 H={cap:cfg.even?lots/P:0,mode:cfg.mode,sec:cfg.sec,cat,order:items,mys:items.map(()=>cfg.mys&&Math.random()<.22),n:items.length,i:-1,ph:'spin',p:players.map(p=>({...p,m:START})),res:[],votes:{},online:cfg.online,code:cfg.code,ai:cfg.ai?1:0,gid:rid(),paused:0,ts:now()%1e6};
 setT(4200);changed();
}
const count=i=>H.res.filter(r=>r[1]==i).length,open2=i=>!H.cap||count(i)<H.cap,alive=i=>H.p[i].m>0&&open2(i);
const fewest=()=>{const o=H.p.map((_,i)=>i).filter(open2),m=Math.min(...o.map(count)),f=o.filter(i=>count(i)==m);return f[rnd(f.length)]};
function nextLot(){
 H.i++;
 if(H.i>=H.n||(!H.cap&&!H.p.some((_,i)=>alive(i))))return finish();
 Object.assign(H,{ph:'lot',bid:0,by:-1,log:[],out:[],seal:{},turn:-1,tie:0,free:0});
 if(H.cap&&(H.p.filter((_,i)=>open2(i)).length<2||!H.p.some((_,i)=>alive(i)))){close();return changed()} // nobody left to bid against
 if(H.mode=='live')setT((H.sec+4)*1000);else{H.end=0;H.ts++}
 if(H.mode=='turn'){H.turn=(H.i-1+H.p.length)%H.p.length;advance()}
 changed();
}
function advance(){
 const N=H.p.length;
 for(let k=1;k<=N;k++){const j=(H.turn+k)%N;if(j!=H.by&&!H.out.includes(j)&&open2(j)&&H.p[j].m>H.bid){H.turn=j;return}}
 H.turn=-1;close();
}
function close(){
 if(H.mode=='seal'){
  H.log=Object.entries(H.seal).map(([p,a])=>[+p,a]).sort((a,b)=>a[1]-b[1]);
  const top=Math.max(0,...H.log.map(x=>x[1])),w=H.log.filter(x=>x[1]==top);
  if(top>0){H.by=w[rnd(w.length)][0];H.bid=top;H.tie=w.length>1?1:0}
 }
 if(H.by<0&&H.cap){H.by=fewest();H.bid=0;H.free=1} // even mode: unwanted lots go to whoever has the fewest
 if(H.by>=0)H.p[H.by].m-=H.bid;
 H.res.push([H.order[H.i],H.by,H.bid,H.log]);H.ph='sold';setT(6500);
}
function finish(){H.ph='final';H.end=0;H.ts++;changed()}
function act(pi,a){ // pi = seat index
 if(!H||!a)return;const p=H.p[pi];
 if(a.t=='vote'&&H.ph=='final'){const v=a.v|0;if(!H.p[v]||(H.online&&v==pi))return;if(!H.online&&H.votes[0]===v)delete H.votes[0];else H.votes[H.online?pi:0]=v;return changed()}
 if(!p||H.ph!='lot'||a.l!==H.i||H.paused||!open2(pi))return;
 const v=a.v|0;
 if(a.t=='bid'&&H.mode!='seal'){
  if(v<=H.bid||v>p.m||H.by==pi||(H.mode=='turn'&&H.turn!=pi))return;
  H.bid=v;H.by=pi;H.log.push([pi,v]);
  if(H.mode=='live')setT(Math.max(H.end-now(),H.sec*1000));else advance();
  changed();
 }else if(a.t=='pass'&&H.mode=='turn'&&H.turn==pi){H.out.push(pi);advance();changed()}
 else if(a.t=='seal'&&H.mode=='seal'&&!(pi in H.seal)&&v>=0&&v<=p.m){H.seal[pi]=v;if(H.p.every((_,i)=>!alive(i)||i in H.seal))close();changed()}
}
const hostDo={
 pause(){if(H.paused){if(H.end)setT(H.left);H.paused=0}else{H.left=Math.max(0,H.end-now());H.paused=1;H.ts++}changed()},
 next(){if(H.ph=='sold'||H.ph=='spin'){H.paused=0;nextLot()}},
 skip(){ // move on without whoever is holding things up
  if(H.ph!='lot'||H.paused)return;
  if(H.mode=='turn'&&H.turn>=0){H.out.push(H.turn);advance()}
  else if(H.mode=='seal'){H.p.forEach((q,i)=>{if(alive(i)&&!(i in H.seal))H.seal[i]=0});close()}
  changed()}
};
setInterval(()=>{if(H&&H.end&&!H.paused&&now()>=H.end){if(H.ph=='lot'){close();changed()}else if(H.ph=='sold'||H.ph=='spin')nextLot()}},80);

/* What everyone may see */
function pub(){
 const hide=H.ph=='lot'&&H.mys[H.i];let res=H.res;
 const o={ph:H.ph,mode:H.mode,cat:H.cat,n:H.n,i:H.i,it:H.i<0||H.i>=H.n?-1:hide?-2:H.order[H.i],my:H.i>=0&&H.mys[H.i]?1:0,p:H.p.map(p=>[p.id,p.n,p.c,p.m]),bid:H.bid|0,by:H.by??-1,log:H.ph=='lot'?H.log:[],out:H.out||[],sl:Object.keys(H.seal||{}).map(Number),turn:H.turn??-1,tie:H.tie|0,res,left:H.end?Math.max(0,(H.paused?H.left:H.end-now())):0,dur:H.dur|0,ts:H.ts,pa:H.paused,vo:Object.entries(H.votes).map(([a,b])=>[+a,b]),gid:H.gid,sec:H.sec,ai:H.ai,cap:H.cap|0,fr:H.free|0};
 for(let k=12;k>2&&new TextEncoder().encode(JSON.stringify(o)).length>3500;k-=2)o.res=o.res.map(r=>[r[0],r[1],r[2],r[3].slice(-k)]);
 return o;
}
/* A view may come from another device: force every field to the expected shape */
function clean(o){
 const I=x=>Number.isFinite(+x)?Math.trunc(+x):0,A=x=>Array.isArray(x)?x:[],pair=x=>A(x).slice(0,40).map(y=>[I(A(y)[0]),I(A(y)[1])]);
 const p=A(o.p).slice(0,MAXP).map(x=>[String(x[0]),String(x[1]).slice(0,14),Math.abs(I(x[2]))%6,I(x[3])]),ok=x=>x>=-1&&x<p.length,cat=Math.min(CATS.length-1,Math.max(0,I(o.cat))),IT=CATS[cat].items.length;
 const inp=l=>pair(l).filter(x=>x[0]>=0&&x[0]<p.length);
 return{ph:['spin','lot','sold','final'].includes(o.ph)?o.ph:'spin',mode:MODES[o.mode]?o.mode:'live',cat,n:I(o.n),i:I(o.i),it:Math.min(IT-1,Math.max(-2,I(o.it))),my:I(o.my),p,bid:I(o.bid),by:ok(I(o.by))?I(o.by):-1,log:inp(o.log),out:A(o.out).map(I),sl:A(o.sl).map(I),turn:ok(I(o.turn))?I(o.turn):-1,tie:I(o.tie),res:A(o.res).slice(0,12).filter(r=>A(r)[0]>=0&&r[0]<IT&&ok(I(r[1]))).map(r=>[I(r[0]),I(r[1]),I(r[2]),inp(r[3])]),left:I(o.left),dur:I(o.dur)||1,ts:I(o.ts),pa:I(o.pa),vo:inp(o.vo).filter(x=>p[x[1]]),gid:String(o.gid).slice(0,12),sec:I(o.sec),ai:I(o.ai),cap:I(o.cap),fr:I(o.fr)};
}

/* ---------- this device ---------- */
let V=null,dl=0,lastTs=-1,seen={};
const ui={scr:'home',cfg:Object.assign({mode:'live',lots:8,sec:6,mys:true,cat:-1,play:true,ai:true,even:true},st('cfg')||{}),names:st('names')||['',''],me:st('name')||'',hand:false,sv:0,lot:-1,msg:'',quit:false,hero:[rnd(CATS.length-1),0]};
ui.hero[1]=shuf([...Array(10).keys()]).slice(0,7);
const mine=i=>V&&(role=='shared'||(V.p[i]&&V.p[i][0]===myId));
let role='';// shared | host | guest
function changed(){ // engine state moved on
 st('save',{H,role,t:now()});
 const o=pub();show(o);
 if(role=='host')room?.presence({g:o});
}
function show(raw){
 const o=clean(raw),old=V;
 if(o.ts!==lastTs){dl=now()+o.left;lastTs=o.ts}
 V=o;ui.scr='game';
 if(o.i!==ui.lot||o.gid!==ui.gid){ui.lot=o.i;ui.gid=o.gid;ui.hand=false;ui.sv=0}
 if(old){if(o.bid>old.bid&&o.ph=='lot')snd.bid(o.bid);if(o.ph=='sold'&&old.ph!='sold')snd.sold();if(o.ph=='final'&&old.ph!='final')snd.win()}
 if(o.ph=='final')record(o);
 const scroll=!old||old.ph!==o.ph;draw();if(scroll)scrollTo(0,0);
}
function send(pi,a){a.l=V.i;if(role=='guest'){seqN++;room?.presence({a:{k:seqN,g:V.gid,...a}})}else act(pi,a)}

/* ---------- rooms ---------- */
let lobby=null,room=null,peers=[],open=[],seqN=now(),off=[],lostAt=0,netState='wait';
const netP=(async()=>{try{lobby=await window.claude?.use('room')}catch{}
 if(!lobby){netState='none';return draw1()}
 netState='ok';lobby.onPeers(c=>{const m=new Map;c.peers.forEach(p=>{const o=p.presence?.open;if(!p.sameTab&&o&&/^[a-z]{4}$/.test(o.code))m.set(o.code,{code:o.code,n:String(o.n).slice(0,14)})});const n=[...m.values()];if(JSON.stringify(n)!=JSON.stringify(open)){open=n;draw1()}},()=>{netState='none';draw1()});
 draw1()})();
const draw1=()=>{if(['home','join'].includes(ui.scr))draw()};
const leave=()=>{off.forEach(f=>f());off=[];try{room?.leave()}catch{}room=null;peers=[];lobby?.presence({open:null});st('live',null,'sessionStorage')};
const people=()=>{const s=new Set,o=[];peers.forEach(p=>{const q=p.presence;if(q?.id&&typeof q.id=='string'&&!q.host&&!s.has(q.id)&&q.n){s.add(q.id);o.push({id:q.id.slice(0,12),n:String(q.n).slice(0,14)})}});return o};
const roster=()=>{const a=people();if(ui.cfg.play)a.unshift({id:myId,n:ui.me||'Host'});return a.slice(0,MAXP).map((p,i)=>({...p,c:i}))};
async function hostRoom(code){
 await netP;if(!lobby)throw 0;
 room=await lobby.join('game-'+code);role='host';ui.code=code;
 const last={};
 room.presence({host:bootAt,id:myId,n:ui.me,g:H?pub():{lobby:1}});
 if(!H)lobby.presence({open:{code,n:ui.me}});
 off.push(room.onPeers(c=>{
  peers=c.peers;
  c.peers.forEach(p=>{const q=p.presence,a=q?.a;if(!a||!q.id||p.sameTab)return;const k=q.id+p.peer;if(!(last[k]>=a.k)){last[k]=a.k;if(H&&a.g===H.gid){const i=H.p.findIndex(x=>x.id===q.id);if(i>=0)act(i,a)}}});
  if(ui.scr=='lobby'&&(c.joined.length||c.left.length||c.updated.length))draw();
 }));
 st('live',{role,code},'sessionStorage');
}
const bootAt=now();
async function joinRoom(code){
 await netP;if(!lobby)throw Error('Rooms are not available here.');
 room=await lobby.join('game-'+code);role='guest';ui.code=code;V=null;lastTs=-1;
 room.presence({id:myId,n:ui.me});
 let got=false;
 off.push(room.onPeers(c=>{
  peers=c.peers;const h=c.peers.filter(p=>p.presence?.host&&p.presence.g).sort((a,b)=>b.presence.host-a.presence.host)[0];
  if(!h){if(got&&!lostAt){lostAt=now();draw()}return}
  const back=lostAt;got=true;lostAt=0;const g=h.presence.g,k=JSON.stringify(g);
  if(g.lobby){V=null;ui.scr='wait';ui.hostN=String(h.presence.n||'The host').slice(0,14);draw()}
  else if(k!==seen.k||back){seen.k=k;show(g)}
 },()=>{ui.msg='The connection ended. Reload the page to rejoin.';draw()}));
 st('live',{role,code},'sessionStorage');
 setTimeout(()=>{if(!got&&role=='guest'&&ui.code==code){leave();role='';ui.scr='join';ui.msg='No open game with the code '+code.toUpperCase()+'. Check it with the host.';draw()}},6000);
}

/* ---------- past games ---------- */
let past=null,store=null,chain=Promise.resolve();
(async()=>{try{const [db,us]=await Promise.all([window.claude?.use('db'),window.claude?.use('user')]);const id=db&&us&&await us.id();if(id)store={db,base:'data/users/'+id}}catch{}})();
function record(o){
 const k=JSON.stringify([o.gid,o.vo]);if(seen.rec===k)return;seen.rec=k;
 const g={t:now(),o:{...o,log:[]}};
 const loc=(st('past')||[]).filter(x=>x.o.gid!==o.gid);loc.unshift(g);st('past',loc.slice(0,15));past=null;
 if(store)chain=chain.then(()=>store.db.doc(store.base+'/'+o.gid).set({t:g.t,g:JSON.stringify(g)})).catch(()=>{});
}
async function loadPast(){
 const m=new Map;(st('past')||[]).forEach(x=>m.set(x.o.gid,x));
 past=[...m.values()];draw();
 if(store)try{const s=await store.db.collection(store.base).orderBy('t','desc').limit(30).get();s.docs.forEach(d=>{const x=JSON.parse(d.data().g);m.set(x.o.gid,x)});past=[...m.values()].sort((a,b)=>b.t-a.t);if(ui.scr=='past')draw()}catch{}
}

/* ---------- AI pictures: fetched once, then reused on every redraw ---------- */
const pics=new Map();
function getPic(url){
 let p=pics.get(url);if(p)return p;
 p={s:'wait'};pics.set(url,p);
 fetch(url).then(async r=>{if(!r.ok)throw Error((await r.json().catch(()=>({}))).error||'failed');p.src=URL.createObjectURL(await r.blob());p.s='ok'}).catch(e=>{p.s='bad';p.why=e.message}).finally(()=>{if(['game','view','past'].includes(ui.scr))draw()});
 return p;
}
const picUrl=(o,i,old)=>`/api/pic/${encodeURIComponent(o.gid)}/${o.cat}/${its(o,i).sort((a,b)=>a-b).join('-')||'none'}?c=${o.p[i][2]}${old?'&saved':''}`;
const resetAt=()=>{const d=new Date();d.setUTCHours(24,0,0,0);return d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})};
function creation(o,i,label,old){ // the finished thing: AI photo if this game uses them, drawing otherwise
 const drawn=()=>pic(o.cat,its(o,i),'scene',label);
 if(!o.ai)return drawn();
 const p=getPic(picUrl(o,i,old));
 if(p.s=='ok')return`<div class="ai"><img src="${p.src}" alt="${label}"></div>`;
 if(p.s=='wait')return`<div class="ai" role="status"><div><div class="sw"></div><b>${old?'Loading':'Painting '+esc(o.p[i][1])+'’s '+CATS[o.cat].n.toLowerCase()}…</b></div></div>`;
 return drawn()+(old?'':`<p class="sm">${p.why=='used-up'?`Today’s free AI pictures ran out, so here’s the drawn version. They refill at ${resetAt()}.`:p.why=='person-limit'?'You’ve hit today’s picture limit, so here’s the drawn version.':'The AI picture didn’t come through, so here’s the drawn version.'}</p>${p.why=='failed'||!/used-up|person-limit/.test(p.why)?`<button class="ghost" data-a="repaint" data-v="${i}">Try the picture again</button>`:''}`);
}
/* ---------- screens ---------- */
const pad=(c,t)=>`<span class="pd" style="--c:${COL[c]}">${t}</span>`;
const paddle=(c,t)=>`<svg viewBox="0 0 90 120" aria-hidden="true">${R(38,70,14,50,'#8a5a37',5)+C(45,42,41,'#fff')+C(45,42,36,COL[c])+T(t,45,54,32,'#fff')}</svg>`;
const won=(o,i)=>o.res.filter(r=>r[1]==i),its=(o,i)=>won(o,i).map(r=>r[0]);
const worth=(o,i)=>its(o,i).reduce((a,k)=>a+CATS[o.cat].items[k][2],0);
const seg=(k,opts,v)=>`<div class="seg" role="group">${opts.map(([a,b])=>`<button data-a="cfg" data-k="${k}" data-v='${JSON.stringify(a)}' aria-pressed="${a===v}">${b}</button>`).join('')}</div>`;
const msg=()=>ui.msg?`<p class="err" role="alert">${esc(ui.msg)}</p>`:'';
const settings=()=>{const c=ui.cfg;return`<div class="sheet stack"><div><span class="lb">Bidding</span>${seg('mode',Object.entries(MODES),c.mode)}<p class="sm" style="margin-top:6px">${{live:'Anyone can raise until the clock runs out. Each bid adds time.',turn:'Raise or pass, one player at a time. Pass and you are out for that lot.',seal:'Everyone picks a number in secret, then all are revealed. Ties are a coin flip.'}[c.mode]}</p></div>
${c.mode=='live'?`<div><span class="lb">Time after each bid</span>${seg('sec',[[4,'4 sec'],[6,'6 sec'],[10,'10 sec']],c.sec)}</div>`:''}
<div><span class="lb">Pictures</span>${seg('ai',[[true,'Realistic AI'],[false,'Drawn live']],!!c.ai)}<p class="sm" style="margin-top:6px">${c.ai?'Nobody sees any creation until the end, when AI paints them all.':'Each win shows up on your drawing right away.'}</p></div>
<div><span class="lb">Lots up for auction</span>${seg('lots',[[6,'6'],[8,'8'],[10,'10'],[12,'12']],c.lots)}</div>
<div><span class="lb">Same number of items each</span>${seg('even',[[true,'On'],[false,'Off']],c.even)}<p class="sm" style="margin-top:6px">${c.even?'Once you have your share you’re done bidding. Lots nobody bids on go free to whoever has the fewest. The lot count adjusts so it splits evenly.':'Win as many as you can afford, or none at all.'}</p></div>
<div><span class="lb">Mystery lots</span>${seg('mys',[[true,'On'],[false,'Off']],c.mys)}<p class="sm" style="margin-top:6px">Some lots stay hidden until they are sold.</p></div>
<div><label for="cat">Category</label><select id="cat"><option value="-1">Random</option>${CATS.map((k,i)=>`<option value="${i}" ${i===c.cat?'selected':''}>${k.n}</option>`).join('')}</select></div></div>`};
const back='<button class="ghost" data-a="home">Back</button>';
const SCR={
home(){const s=st('save'),can=s?.H&&s.H.ph!='final'&&s.role=='shared'&&now()-s.t<864e5;
 return`<div class="home"><div class="stack"><h1>Twenty dollar auction</h1><p style="font-size:19px;max-width:34em">Everyone gets $20. A category gets drawn. Outbid your friends for the good upgrades and end up with the best one.</p>
 <div class="menu">${can?`<button class="ink" data-a="resume">Resume ${esc(CATS[s.H.cat].n.toLowerCase())} game</button>`:''}<button class="go" data-a="to" data-v="setup">Play on this screen</button><button data-a="to" data-v="host">Host for separate devices</button><button data-a="to" data-v="join">Join a friend’s game</button><button class="ghost" data-a="past">Past games</button></div></div>
 <div class="stage">${pic(ui.hero[0],ui.hero[1],'scene',CATS[ui.hero[0]].n+' with upgrades')}<div class="pads">${paddle(0,'$7')+paddle(1,'$9')+paddle(3,'$12')+paddle(2,'$13')}</div></div></div>`},
setup(){return`<div class="stack"><div class="row sp"><h1 style="font-size:34px">Who’s bidding?</h1>${back}</div><div class="two"><div class="sheet stack">${ui.names.map((n,i)=>`<div class="pl">${pad(i,i+1)}<input type="text" id="nm${i}" data-i="${i}" maxlength="14" placeholder="Player ${i+1}" aria-label="Player ${i+1} name" value="${esc(n)}" autocomplete="off">${ui.names.length>2?`<button data-a="rm" data-v="${i}" aria-label="Remove player ${i+1}">×</button>`:'<span></span>'}</div>`).join('')}${ui.names.length<MAXP?'<button class="ghost" data-a="add">Add player</button>':''}</div>${settings()}</div><button class="go" data-a="start" style="min-height:60px;font-size:20px">Start the auction</button></div>`},
host(){return`<div class="stack"><div class="row sp"><h1 style="font-size:34px">Host a game</h1>${back}</div><div class="two"><div class="sheet stack"><div><label for="me">Your name</label><input type="text" id="me" maxlength="14" value="${esc(ui.me)}" autocomplete="off"></div><div><span class="lb">This device</span>${seg('play',[[true,'I’m playing'],[false,'Just the big screen']],ui.cfg.play)}</div><p class="sm">You’ll get a link to send. Friends open it on their own phone or computer, no account needed.</p>${netState=='none'?'<p class="err">Rooms can’t connect from this view. Check your internet, or play on one screen.</p>':''}${msg()}</div>${settings()}</div><button class="go" data-a="mkroom" ${netState=='none'||ui.busy?'disabled':''} style="min-height:60px;font-size:20px">${ui.busy?'Opening…':'Open the room'}</button></div>`},
join(){return`<div class="stack" style="max-width:560px;margin:auto"><div class="row sp"><h1 style="font-size:34px">Join a game</h1>${back}</div><div class="sheet stack"><div><label for="me">Your name</label><input type="text" id="me" maxlength="14" value="${esc(ui.me)}" autocomplete="off"></div><div><label for="code">Room code</label><div class="row" style="flex-wrap:nowrap"><input type="text" id="code" maxlength="4" autocapitalize="characters" autocomplete="off" value="${esc(ui.typed||'')}"><button class="ink" data-a="joincode" ${netState!='ok'||ui.busy?'disabled':''}>${ui.busy?'Joining…':'Join'}</button></div></div>${msg()}</div></div>`},
lobby(){const r=roster();return`<div class="stack"><div class="row sp"><h1 style="font-size:34px">Room open</h1><button class="ghost" data-a="home">Close room</button></div><div class="two"><div class="sheet stack" style="text-align:center"><p>Room code</p><div class="big code">${esc(ui.code.toUpperCase())}</div><button class="ink" data-a="copy">${ui.copied?'Link copied':'Copy invite link'}</button><p class="sm" style="overflow-wrap:anywhere">${esc(location.host)}/#join-${esc(ui.code)}</p></div><div class="sheet stack"><h3 style="font-size:22px">${r.length} of ${MAXP} seats taken</h3>${r.map(p=>`<div class="row">${pad(p.c,p.c+1)}<b>${esc(p.n)}</b></div>`).join('')}</div></div><button class="go" data-a="startroom" ${r.length<2?'disabled':''} style="min-height:60px;font-size:20px">${r.length<2?'Waiting for one more player':'Start the auction'}</button></div>`},
wait(){return`<div class="spin"><h1 style="font-size:40px">You’re in</h1><p>Waiting for ${esc(ui.hostN||'the host')} to start.</p>${paddle(1,'$20').replace('<svg','<svg width="130"')}<button class="ghost" data-a="home">Leave</button></div>`},
past(){return`<div class="stack"><div class="row sp"><h1 style="font-size:34px">Past games</h1>${back}</div>${!past?.length?`<div class="sheet"><p>Nothing here yet. Finish a game and everyone’s creation gets saved.</p></div>`:past.map((g,k)=>{const o=clean(g.o);return`<div class="sheet stack"><div class="row sp"><h2 style="font-size:24px">${CATS[o.cat].n}</h2><span class="sm">${new Date(+g.t).toLocaleDateString()}</span></div><div class="ps n${o.p.length}">${rank(o).map(i=>`<div>${creation(o,i,esc(o.p[i][1]),true)}<p style="margin-top:4px"><b>${esc(o.p[i][1])}</b> $${worth(o,i)}</p></div>`).join('')}</div><button class="ghost" data-a="view" data-v="${k}">See full results</button></div>`}).join('')}</div>`},
game(){return lostAt&&role=='guest'?`<div class="spin"><h1 style="font-size:40px">Host disconnected</h1><p>The game continues when they’re back.</p><button class="ghost" data-a="home">Leave</button></div>`:({spin:spinS,lot:lotS,sold:lotS,final:finalS})[V.ph](V)}
};
const hosty=()=>role!='guest';
function spinS(o){return`<div class="spin"><p style="font-size:20px;font-weight:800">Today’s category is</p><div class="big reel" id="reel" aria-live="polite">${CATS[o.cat].n}</div><p id="verb" style="font-size:20px;visibility:hidden">${CATS[o.cat].verb}.</p>${hosty()?'<button class="ghost" data-a="next">Skip ahead</button>':''}</div>`}
function bidBtns(o,i){const m=o.p[i][3];return`<div class="bids" style="--c:${COL[o.p[i][2]]}">${[1,2,5].map(d=>{const v=o.bid+d;return`<button data-b="${i}" data-v="${v}" ${v>m||o.by==i||o.pa||full(o,i)?'disabled':''} aria-label="${esc(o.p[i][1])} bids $${v}">$${v}</button>`}).join('')}</div>`}
function pcard(o,i,ctl){const p=o.p[i],s=o.ph=='lot'?(o.by==i?'Highest bid':full(o,i)?'All set':p[3]<1?'Broke':o.out.includes(i)?'Passed':o.turn==i?'Thinking…':o.mode=='seal'?(o.sl.includes(i)?'Locked in':'Choosing…'):''):'';
 return`<div class="pc ${o.by==i?'lead':''} ${o.ph=='lot'&&(!inIt(o,i)||o.out.includes(i))?'out':''}" style="--c:${COL[p[2]]}"><div class="top">${pad(p[2],i+1)}<b>${esc(p[1])}</b>${o.cap?`<span class="sm" aria-label="items won">${won(o,i).length}/${o.cap}</span>`:''}<span class="cash">$${p[3]}</span></div>${o.ai?`<ul class="got">${its(o,i).map(k=>`<li>${CATS[o.cat].items[k][0]}</li>`).join('')||'<li>Nothing yet</li>'}</ul>`:pic(o.cat,its(o,i),'scene',esc(p[1])+"'s creation so far")}${ctl&&!full(o,i)?bidBtns(o,i):`<span class="sm" style="min-height:20px">${s}</span>`}</div>`}
function lotPic(o){if(o.ai){const p=getPic(`/api/item/${o.cat}/${o.it}?v=2`);if(p.s=='ok')return`<img class="photo" src="${p.src}" alt="">`}return thumb(o.cat,o.it)}
function lotS(o){
 const sold=o.ph=='sold',K=CATS[o.cat],I=o.it>=0?K.items[o.it]:null,w=o.by>=0?o.p[o.by]:null,r=sold?o.res[o.res.length-1]:null;
 const my=o.p.map((_,i)=>i).filter(mine),liveAll=o.mode=='live'&&!sold&&my.length>1;
 let ctl='';
 if(!sold){
  if(o.mode=='live'&&my.length==1){const i=my[0];ctl=`<div class="ctl"><div class="row sp"><b>${o.by==i?'You’re winning':full(o,i)?'You have your '+o.cap+' items':o.p[i][3]<1?'You’re out of money':'Your bid'}</b><span class="cash">$${o.p[i][3]} left</span></div>${bidBtns(o,i)}</div>`}
  if(o.mode=='turn'&&o.turn>=0){const t=o.turn;ctl=mine(t)?`<div class="ctl"><div class="row sp"><div class="row">${pad(o.p[t][2],t+1)}<b>${my.length>1?esc(o.p[t][1])+'’s turn':'Your turn'}</b></div><span class="cash">$${o.p[t][3]} left</span></div>${bidBtns(o,t)}<button class="ghost" data-a="pass" data-v="${t}" ${o.pa?'disabled':''}>Pass</button></div>`:`<div class="ctl"><b>Waiting for ${esc(o.p[t][1])}</b></div>`}
  if(o.mode=='seal'){const q=my.find(i=>inIt(o,i)&&!o.sl.includes(i));
   if(q===undefined)ctl='<div class="ctl"><b>Waiting for the other bids</b></div>';
   else if(my.length>1&&!ui.hand)ctl=`<div class="ctl"><b>Pass the device to ${esc(o.p[q][1])}. Everyone else, look away.</b><button class="go" data-a="hand">I’m ${esc(o.p[q][1])}</button></div>`;
   else ctl=`<div class="ctl"><div class="row sp"><b>${my.length>1?esc(o.p[q][1])+', pick':'Pick'} your secret bid</b><span class="cash">$${o.p[q][3]} left</span></div><div class="nums">${[...Array(o.p[q][3]+1).keys()].map(v=>`<button data-a="num" data-v="${v}" aria-pressed="${v===ui.sv}">$${v}</button>`).join('')}</div><button class="go" data-a="seal" data-v="${q}" ${o.pa?'disabled':''}>${ui.sv?'Lock in $'+ui.sv:'Skip this lot'}</button></div>`}
 }
 const waitBtn=!sold&&o.mode!='live'&&role=='host'?'<button class="ghost" data-a="skip">Skip whoever’s stuck</button>':'';
 return`<div class="lot"><div class="head row sp"><div><b>Lot ${o.i+1} of ${o.n}</b><p class="sm">${K.verb}</p></div><div class="row" style="gap:6px"><button class="ghost" data-a="mute" aria-pressed="${mute}">${mute?'Unmute':'Mute'}</button>${hosty()?`<button class="ghost" data-a="pause">${o.pa?'Resume':'Pause'}</button>`:''}<button class="ghost" data-a="quit">${ui.quit?'Sure?':'Quit'}</button></div></div>
 <div class="stack"><div class="card">${I?lotPic(o):`<svg class="thumb" viewBox="0 0 100 90" aria-hidden="true">${R(14,26,72,54,'#b5793f',4)+R(14,26,72,12,'#8a5a37',4)+R(44,26,12,54,'#8a5a37')+T('?',50,72,40,'#ffc928')}</svg>`}
 <div class="stack" style="gap:8px"><h2>${I?I[0]:'Mystery lot'}</h2><p>${I?I[1]:'Could be amazing. Could be junk.'}</p>
 ${sold?(w&&o.fr?`<div class="big stamp">Free</div><p>Goes to ${esc(w[1])} to keep things even. It’s worth <b>$${I[2]}</b>.</p>`:w?`<div class="big stamp">Sold, $${o.bid}</div><p>${esc(w[1])} gets it. It’s worth <b>$${I[2]}</b>${o.tie?', after winning a tie by coin flip':''}.</p>`:`<div class="big stamp">No sale</div><p>Nobody wanted it. It was worth <b>$${I[2]}</b>.</p>`):o.mode=='seal'?`<p><b>${o.sl.length} of ${o.p.filter((_,i)=>inIt(o,i)).length}</b> bids locked in</p>`:`<div class="row"><span class="big price">$${o.bid}</span><b>${w?esc(w[1]):'No bids yet'}</b></div>`}</div>
 ${o.dur&&(sold||o.mode=='live')?'<div class="bar" id="bar"><i></i></div>':''}</div>
 ${(sold?r[3]:o.log).length?`<div class="chips" aria-label="Bids so far">${(sold?r[3]:o.log).map(chip(o)).join('')}</div>`:''}${ctl}${sold&&hosty()?`<button class="go" data-a="next">${o.i+1>=o.n?'See the results':'Next lot'}</button>`:''}${waitBtn}</div>
 <div class="ps n${o.p.length} ${liveAll?'tap':''}">${o.p.map((_,i)=>pcard(o,i,liveAll)).join('')}</div></div>`}
const chip=o=>([p,a])=>`<span class="chip ${a?'':'no'}" style="--c:${COL[o.p[p][2]]}">${esc(o.p[p][1])} $${a}</span>`;
const full=(o,i)=>o.cap>0&&won(o,i).length>=o.cap,inIt=(o,i)=>o.p[i][3]>0&&!full(o,i);
const rank=o=>o.p.map((_,i)=>i).sort((a,b)=>worth(o,b)-worth(o,a)||o.p[b][3]-o.p[a][3]);
function finalS(o,old){
 const K=CATS[o.cat],k=rank(o),W=k[0],tie=k.length>1&&worth(o,k[1])==worth(o,W)&&o.p[k[1]][3]==o.p[W][3],buys=o.res.filter(r=>r[1]>=0),d=r=>K.items[r[0]][2]-r[2];
 const best=[...buys].sort((a,b)=>d(b)-d(a))[0],bad=[...buys].sort((a,b)=>d(a)-d(b))[0],me=o.p.findIndex((_,i)=>mine(i));
 const votes=i=>o.vo.filter(v=>v[1]==i).length,canV=i=>!old&&(role=='shared'||(me>=0&&me!=i)),myV=o.vo.find(v=>role=='shared'||v[0]==me)?.[1];
 return`<div class="stack"><div class="win"><h1>${tie?'It’s a tie':esc(o.p[W][1])+' wins'}</h1><p>${tie?'Same value, same cash left. Settle it with the crowd vote below.':`The best ${K.n.toLowerCase()} of the night, worth $${worth(o,W)}.`}</p>${best&&d(best)>0?`<p>Best bargain: ${esc(o.p[best[1]][1])} got ${K.items[best[0]][0]} for ${best[2]?'$'+best[2]:'free'}, worth $${K.items[best[0]][2]}.</p>`:''}${bad&&d(bad)<0?`<p>Biggest overpay: ${esc(o.p[bad[1]][1])} paid $${bad[2]} for ${K.items[bad[0]][0]}, worth $${K.items[bad[0]][2]}.</p>`:''}</div>
 <div class="fin">${k.map(i=>{const p=o.p[i],w=won(o,i),v=votes(i);return`<section class="fc">${creation(o,i,esc(p[1])+"'s "+K.n.toLowerCase(),old)}<div class="row" style="flex-wrap:nowrap">${pad(p[2],i+1)}<h2>${esc(p[1])}</h2><span class="big" style="font-size:30px">$${worth(o,i)}</span></div><p class="sm">Spent $${START-p[3]}, $${p[3]} left over</p>${w.length?`<ul class="up">${w.map(r=>`<li><b>${K.items[r[0]][0]}</b><span>${r[2]?'paid $'+r[2]:'free'}</span><span>worth $${K.items[r[0]][2]}</span></li>`).join('')}</ul>`:'<p>Won nothing. Went home with the basic model.</p>'}${o.ai&&getPic(picUrl(o,i,old)).s=='ok'?`<a class="btn" download="${esc(p[1]).replace(/[^\w ]/g,'')||'player'} ${K.n}.jpg" href="${getPic(picUrl(o,i,old)).src}">Save picture</a>`:''}${canV(i)?`<button class="${myV===i?'ink':'ghost'}" data-a="vote" data-v="${i}" aria-pressed="${myV===i}">${role=='shared'?(myV===i?'Crowd favorite':'Crown as crowd favorite'):'Vote for this one'+(v?` (${v})`:'')}</button>`:v?`<p><b>${role=='shared'||(old&&o.vo.length==1)?'Crowd favorite':v+(v==1?' vote':' votes')}</b></p>`:''}</section>`}).join('')}</div>
 <section class="sheet"><h2 style="font-size:26px;margin-bottom:10px">Bidding history</h2><ol class="hist">${o.res.map((r,j)=>`<li><div><b>${j+1}. ${K.items[r[0]][0]}</b><p class="sm">${r[1]<0?'No sale':esc(o.p[r[1]][1])+(r[2]?' for $'+r[2]:', free')}, worth $${K.items[r[0]][2]}</p></div><div class="chips" style="align-items:center">${r[3].map(chip(o)).join('')||'<span class="sm">No bids</span>'}</div></li>`).join('')}</ol></section>
 <div class="row">${old?'<button class="ghost" data-a="past">Back to past games</button>':`${hosty()?'<button class="go" data-a="again">Play again, same players</button>':'<p>The host can start a rematch.</p>'}<button class="ghost" data-a="home">Home</button>`}</div></div>`}
SCR.view=()=>finalS(ui.old,true);

let pv='';
function draw(){
 const f=document.activeElement,fk=f&&app.contains(f)?(f.id?'#'+f.id:f.dataset.a?`[data-a="${f.dataset.a}"]${f.dataset.v!==undefined?`[data-v='${f.dataset.v}']`:''}${f.dataset.k?`[data-k="${f.dataset.k}"]`:''}`:''):'',sel=f?.type=='text'?[f.selectionStart,f.selectionEnd]:0;
 let h;try{h=SCR[ui.scr]()}catch(e){console.error(e);h='<p>Something broke on this screen.</p><button data-a="home">Home</button>'}
 if(h===pv)return;pv=h;app.innerHTML=h;fitThumbs();
 if(fk){const n=$(fk);if(n){n.focus({preventScroll:true});if(sel)try{n.setSelectionRange(...sel)}catch{}}}
}
let lt=0;
(function tick(){
 if(ui.scr=='game'&&V){
  const left=Math.max(0,(V.pa?V.left:dl-now()));
  const b=$('#bar');if(b){b.firstChild.style.width=Math.min(100,left/V.dur*100)+'%';const hurry=V.ph=='lot'&&left<3000;b.classList.toggle('hurry',hurry);const s=Math.ceil(left/1000);if(hurry&&!V.pa&&s!=lt&&s>0)snd.tick();lt=s}
  const r=$('#reel');if(r){const e=V.dur-left;if(e<2400&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const q=Math.floor(Math.sqrt(e/2400)*16);const t=CATS[(V.cat+16-q+CATS.length*2)%CATS.length].n;if(r.textContent!==t){r.textContent=t;snd.tick()}}else{r.textContent=CATS[V.cat].n;$('#verb').style.visibility='visible'}}
 }requestAnimationFrame(tick)})();

/* ---------- input ---------- */
const saveN=()=>{st('names',ui.names);st('name',ui.me);st('cfg',ui.cfg)};
const needName=()=>{ui.me=ui.me.trim();ui.msg=ui.me?'':'Type your name first.';if(ui.msg)draw();return!ui.me};
async function tryJoin(code){if(needName())return;saveN();ui.busy=1;ui.msg='';draw();try{await joinRoom(code)}catch(e){ui.msg='Couldn’t reach that room. Try again in a moment.'}ui.busy=0;draw()}
const A={
 home(){const r=role;leave();if(r=='host')st('save',null);H=null;V=null;role='';lastTs=-1;lostAt=0;ui.msg='';ui.quit=false;ui.scr='home'},
 to(v){ui.msg='';ui.scr=v},past(){ui.scr='past';loadPast()},view(v){ui.old=clean(past[v].o);ui.scr='view';scrollTo(0,0)},
 resume(){const s=st('save');H=s.H;role='shared';V=null;if(!H.paused&&H.end)H.end=now()+H.dur;if(H.end)H.ts++;changed();return 1},
 copy(){const l=location.origin+'/#join-'+ui.code;navigator.clipboard?.writeText(l).then(()=>{ui.copied=1;draw();setTimeout(()=>{ui.copied=0;draw()},2000)},()=>{});return 1},repaint(v){pics.delete(picUrl(V,v))},
 add(){ui.names.push('');draw();$('#nm'+(ui.names.length-1)).focus();return 1},rm(v){ui.names.splice(v,1)},
 cfg(v,b){ui.cfg[b.dataset.k]=JSON.parse(b.dataset.v);saveN()},
 start(){role='shared';saveN();newGame({...ui.cfg,online:false},ui.names.map((n,i)=>({id:'s'+i,n:n.trim()||'Player '+(i+1),c:i})));return 1},
 async mkroom(){if(needName())return 1;saveN();ui.busy=1;ui.msg='';draw();H=null;const code=[...Array(4)].map(()=>'bcdfghjkmnpqrstvwxz'[rnd(19)]).join('');try{await hostRoom(code);ui.scr='lobby'}catch{ui.msg='Couldn’t open a room. Try again in a moment.'}ui.busy=0;draw();return 1},
 join(v){tryJoin(v);return 1},joincode(){const c=(ui.typed||'').trim().toLowerCase();if(!/^[a-z]{4}$/.test(c)){ui.msg='Room codes are 4 letters.';return}tryJoin(c);return 1},
 startroom(){lobby.presence({open:null});newGame({...ui.cfg,online:true,code:ui.code},roster());return 1},
 again(){if(role=='host'){const r=roster();if(r.length<2){ui.scr='lobby';H=null;V=null;room.presence({g:{lobby:1}});lobby.presence({open:{code:ui.code,n:ui.me}});return}newGame({...ui.cfg,online:true,code:ui.code},r)}else newGame({...ui.cfg,online:false},H.p.map(({id,n,c})=>({id,n,c})));return 1},
 next(){hostDo.next();return 1},pause(){hostDo.pause();return 1},skip(){hostDo.skip();return 1},
 pass(v){send(v,{t:'pass'});return 1},hand(){ui.hand=true},num(v){ui.sv=v},
 seal(v){const a=ui.sv;ui.sv=0;ui.hand=false;send(v,{t:'seal',v:a});return 1},
 vote(v){send(role=='shared'?0:V.p.findIndex((_,i)=>mine(i)),{t:'vote',v});return 1},
 mute(){mute=!mute;st('mute',mute)},
 quit(){if(ui.quit)return A.home();ui.quit=true;setTimeout(()=>{if(ui.quit){ui.quit=false;if(ui.scr=='game')draw()}},3000)}
};
const bid=b=>{if(!b.disabled)send(+b.dataset.b,{t:'bid',v:+b.dataset.v})};
app.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-b]');if(b&&e.button==0)bid(b)});
app.addEventListener('click',e=>{const k=e.target.closest('[data-b]');if(k){if(e.detail===0)bid(k);return}const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const r=A[b.dataset.a](b.dataset.v===undefined?undefined:isNaN(b.dataset.v)||b.dataset.v===''?b.dataset.v:+b.dataset.v,b);if(!r)draw()});
app.addEventListener('input',e=>{const t=e.target;if(t.dataset.i)ui.names[t.dataset.i]=t.value;if(t.id=='me')ui.me=t.value;if(t.id=='code')ui.typed=t.value;saveN()});
app.addEventListener('change',e=>{if(e.target.id=='cat'){ui.cfg.cat=+e.target.value;saveN()}});
app.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='code')A.joincode()});

/* ---------- start, or pick up after a reload ---------- */
const lv=st('live',undefined,'sessionStorage');
if(lv&&/^[a-z]{4}$/.test(lv.code)){
 const s=st('save');
 if(lv.role=='host'&&s?.role=='host'&&s.H?.code==lv.code){H=s.H;role='host';if(H.end&&!H.paused){H.end=now()+H.dur;H.ts++}hostRoom(lv.code).then(changed,()=>{H=null;role='';draw()})}
 else if(lv.role=='guest')joinRoom(lv.code).catch(()=>{});
 else st('live',null,'sessionStorage');
}
const inv=/^#join-([a-z]{4})$/i.exec(location.hash);
if(inv){if(!role){ui.scr='join';ui.typed=inv[1].toUpperCase()}history.replaceState(null,'',location.pathname)}
addEventListener('hashchange',()=>{const m=/^#join-([a-z]{4})$/i.exec(location.hash);if(m&&!role){ui.scr='join';ui.typed=m[1].toUpperCase();history.replaceState(null,'',location.pathname);draw()}});
draw();
}
