'use strict';
/* ---------- дані ---------- */
const KEY='miy-zal-1',E=Object.fromEntries(EX.map(e=>[e.id,e]));
const WD=['','Понеділок','Вівторок','Середа','Четвер','П’ятниця','Субота','Неділя'],WS=['','Пн','Вт','Ср','Чт','Пт','Сб','Нд'];
const MN=['Січень','Лютий','Березень','Квітень','Травень','Червень','Липень','Серпень','Вересень','Жовтень','Листопад','Грудень'],MG=['січня','лютого','березня','квітня','травня','червня','липня','серпня','вересня','жовтня','листопада','грудня'];
const p2=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),today=()=>iso(new Date());
const D=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c,12)},wd=s=>D(s).getDay()||7,addD=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
const fd=s=>D(s).getDate()+' '+MG[D(s).getMonth()],fs=s=>s.slice(8)+'.'+s.slice(5,7);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(v,max=9999)=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?Math.min(max,Math.max(0,Math.round(n*100)/100)):0};
const F=n=>String(n).replace('.',','),plu=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
const lvl=()=>db?.prof?.lv||'mid',isW=()=>db?.prof?.sex=='w',low=e=>/Ноги|Сідниці/.test(e.g);
/* відпочинок: для жінок приблизно на 15% коротший */
const rt=e=>isW()?Math.round(e.t*.85/15)*15:e.t;
/* підходи й повтори під досвід */
const item=id=>{const e=E[id],l=lvl();let{s,lo,hi}=e;if(l=='new'||l=='back'){if(!e.c)s=2;if(!e.u&&e.e!='власна вага'){lo=Math.max(lo,10);hi=Math.max(hi,12)}}if(l=='adv'&&e.c){s=4;if(e.e!='власна вага'){lo=Math.max(5,lo-2);hi=Math.max(lo+2,hi-2)}}
 /* жінкам: більше підходів на ноги й сідниці, менше ізоляції на верх, трохи більше повторів */
 if(isW()){if(low(e)){if(!e.c||l=='mid')s=Math.min(4,s+1)}else if(!e.c&&l!='adv')s=2;if(!e.u&&e.e!='власна вага'&&hi<15){lo+=2;hi=Math.min(15,hi+3)}}
 return{id,s,lo,hi,w:0}};
const fresh=()=>({v:1,start:today(),prof:null,plan:{},over:{},logs:[],body:[],active:null,timer:null,vid:{},note:{},hint:0,bk:null});
let db,okStore=true;
try{db=JSON.parse(localStorage.getItem(KEY))}catch{}
if(!db||db.v!==1)db=fresh();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db));okStore=true}catch{if(okStore)toast('Не вдалося зберегти запис на телефоні');okStore=false}};
const url={},ph=(id,i=0)=>{const k=id+i;if(url[k])return url[k];if(typeof PHOTOS==='undefined'||!PHOTOS[id])return'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
 const s=atob(PHOTOS[id][i]),a=new Uint8Array(s.length);for(let j=0;j<s.length;j++)a[j]=s.charCodeAt(j);return url[k]=URL.createObjectURL(new Blob([a],{type:'image/webp'}))};
const unit=e=>e.u||'',rng=x=>(x.lo==x.hi?x.lo:x.lo+'-'+x.hi)+(E[x.id].u?' с':''),setT=(id,s)=>(s.w?F(s.w)+' кг × ':'')+s.r+(E[id].u?' с':s.w?'':' '+plu(s.r,'раз','рази','разів'));
const planOf=d=>db.over[d]||db.plan[wd(d)]||{n:'',x:[]};
const logOf=d=>db.logs.filter(l=>l.d===d);
const hist=(id,skip)=>db.logs.filter(l=>l.k!==skip).flatMap(l=>l.x.filter(x=>x.id===id&&x.sets.length).map(x=>({d:l.d,sets:x.sets})));
const best=h=>h.flatMap(a=>a.sets.map(s=>({...s,d:a.d}))).reduce((m,s)=>!m||s.w>m.w||s.w==m.w&&s.r>m.r?s:m,null);
/* 5 хв розминки + 40 с на підхід (удвічі більше для однієї руки чи ноги) + відпочинок + перехід */
const secs=x=>300+x.reduce((a,i)=>{const e=E[i.id];return a+i.s*(e.note&&e.note.includes('одн')?80:e.u?i.hi:40)+(i.s-1)*rt(e)+75},0),mins=x=>x.length?Math.round(secs(x)/60):0;

/* ---------- стан екрана ---------- */
let tab='now',S=[],calM=today().slice(0,7),selD=wd(today()),fq='',fg='',rec={g:['Груди','Трицепс'],eq:[],x:null},pe='',pp='w',mini=false,A,ob={st:0,name:'',sex:'',lv:'',focus:'even',days:[1,3,5]};
const $=s=>document.querySelector(s);
const I={now:'<path d="M2 10v4M5 7v10M8 5v14M16 5v14M19 7v10M22 10v4M8 12h8"/>',plan:'<rect x="3" y="5" width="18" height="16" rx="4"/><path d="M3 10h18M8 2v5M16 2v5"/>',pr:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>',br:'<path d="M5 20v-7M12 20V5M19 20V10" stroke-width="4"/>',ho:'<path d="M3 11l9-8 9 8M5 9v11h14V9"/>',me:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',ge:'<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.5"/><circle cx="8" cy="17" r="2.5"/>',cl:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',fl:'<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-4 2-5 0 2 1 3 2 3 1-3 0-6 2-9z"/>',ch:'<path d="M9 5l7 7-7 7"/>',ar:'<path d="M4 12h16M14 6l6 6-6 6"/>',pl:'<path d="M7 4l13 8-13 8z" fill="currentColor"/>',dn2:'<path d="M5 9l7 7 7-7"/>',ed:'<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>',sv:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',rs:'<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',in:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7v.5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',del:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',sw:'<path d="M4 8h14l-4-4M20 16H6l4 4"/>',bk:'<path d="M15 5l-7 7 7 7"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const ib=(a,i,t)=>`<button class="ib" ${a} aria-label="${t}">${ic(i)}</button>`;
let tt;const toast=t=>{$('#ts').textContent=t;clearTimeout(tt);tt=setTimeout(()=>$('#ts').textContent='',3200)};

/* ---------- штанга ---------- */
function barbell(w){
 const col={25:'#6b8f71',20:'#a9a59d',15:'#ddd3c7',10:'#6f6d68',5:'#f7f7f5',2.5:'#8fae94',1.25:'#c9c5bd'},h={25:66,20:66,15:58,10:50,5:40,2.5:32,1.25:26};
 let r=(w-20)/2,p=[];for(const k of[25,20,15,10,5,2.5,1.25])while(r>=k-.001){p.push(k);r-=k}
 let s='',x=92;for(const k of p.slice(0,8)){const t=k>9?15:10;for(const m of[1,0])s+=`<rect x="${m?170+x-20:170-x+20-t}" y="${37-h[k]/2}" width="${t}" height="${h[k]}" rx="3" fill="${col[k]}" stroke="var(--line)"/>`;x+=t+2}
 const txt=w<20?'Гриф зазвичай важить 20 кг':p.length?`На кожен бік: ${p.map(F).join(' + ')}${r>.01?`, лишок ${F(Math.round(r*100)/100)}`:''} кг`:'Порожній гриф 20 кг';
 return `<svg class="bar" viewBox="0 0 340 74" aria-hidden="true"><rect x="6" y="34" width="328" height="6" rx="3" fill="var(--mut)"/><rect x="92" y="29" width="6" height="16" rx="2" fill="var(--mut)"/><rect x="242" y="29" width="6" height="16" rx="2" fill="var(--mut)"/>${s}</svg><p class="sm mut" style="text-align:center">${txt}</p>`}

/* ---------- частини ---------- */
const chev=ic('ch');
const exRow=(id,sub,a,cls='')=>`<button class="ex ${cls}" ${a||`data-a="open" data-i="${id}"`}><img src="${ph(id)}" alt="" loading="lazy"><span class="g"><b>${E[id].n}</b><span class="mut">${sub}</span></span>${chev}</button>`;
const lastT=id=>{const h=hist(id).at(-1);return h?`${fs(h.d)}: ${h.sets.map(s=>setT(id,s)).join(', ')}`:''};
function up(x){const h=hist(x.id,db.active?.k).at(-1),e=E[x.id];if(!h||h.sets.length<x.s||!h.sets.every(s=>s.r>=x.hi))return'';
 const w=Math.max(...h.sets.map(s=>s.w));return e.u?`Минулого разу всі підходи по ${x.hi} с. Спробуй довше.`:w?`Минулого разу всі підходи по ${x.hi}+. Спробуй ${F(w+(/Ноги|Сідниці/.test(e.g)&&e.c?5:e.e=='гантелі'?2:2.5))} кг.`:`Минулого разу всі підходи по ${x.hi}+. Спробуй більше повторів або додай вагу.`}
const head=(t,r='')=>`<div class="wrap hd"><h1>${t}</h1>${r}</div>`;
const sec=(t,a='')=>`<div class="sec"><h2>${t}</h2>${a}</div>`;
const ring=(p,size,w,a,b,fs)=>{const R=50-w/2,c=2*Math.PI*R;return`<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${R}" stroke="var(--line)" stroke-width="${w}"/><circle class="arc" data-c="${c}" cx="50" cy="50" r="${R}" stroke="var(--acc)" stroke-width="${w}" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-Math.min(1,Math.max(0,p)))}" ${p<=0?'opacity="0"':''}/></svg><div><span class="num" style="font-size:${fs}px">${a}</span>${b?`<span class="mut lab">${b}</span>`:''}</div></div>`};
const cnt=(n,a,b,c)=>n+' '+plu(n,a,b,c),nEx=n=>cnt(n,'вправа','вправи','вправ');
const setsOf=l=>l.x.reduce((a,x)=>a+x.sets.length,0),kgOf=l=>l.x.reduce((a,x)=>a+(E[x.id].u?0:x.sets.reduce((b,s)=>b+s.w*s.r,0)),0);
const sumT=l=>`${nEx(l.x.length)}, ${cnt(setsOf(l),'підхід','підходи','підходів')}${l.m?`, ${l.m} хв`:''}${kgOf(l)?`, ${Math.round(kgOf(l)).toLocaleString('uk')} кг`:''}`;
const standalone=()=>navigator.standalone||matchMedia('(display-mode:standalone)').matches;
const names=x=>[...new Set(x.map(i=>E[i.id].g))].join(' • ');

/* ---------- знайомство ---------- */
const op=(f,v,t,s)=>`<button class="op" data-a="ob" data-f="${f}" data-v="${v}" aria-pressed="${ob[f]===v}"><b>${t}</b>${s?`<span class="mut">${s}</span>`:''}</button>`;
const SEX={m:'Чоловік',w:'Жінка'},FOC={even:['Рівномірно','Усі групи порівну'],up:['Верх тіла','Більше плечей, рук і грудей'],low:['Ноги й сідниці','Більше вправ на низ тіла']};
const q1=()=>`<label for="on" class="mut">Ім’я (можна пропустити)</label><input id="on" data-c="on" maxlength="30" autocomplete="off" value="${esc(ob.name)}"><h3>Хто тренується?</h3><div class="st" style="grid-template-columns:1fr 1fr">${op('sex','m',SEX.m)}${op('sex','w',SEX.w)}</div>`;
const q2=()=>Object.entries(LEVEL).map(([k,[t,s]])=>op('lv',k,t,s)).join('');
const q3=()=>`<h3>На що зробити акцент?</h3>${Object.entries(FOC).map(([k,[t,s]])=>op('focus',k,t,s)).join('')}<h3>У які дні тренуєшся?</h3><div class="days">${[1,2,3,4,5,6,7].map(i=>`<button data-a="obd" data-n="${i}" aria-pressed="${ob.days.includes(i)}">${WS[i]}</button>`).join('')}</div><p class="mut">${ob.days.length?ob.days.length>3?'Поділимо на верх і низ тіла.':'Кожне тренування буде на все тіло.':'Вибери хоча б один день.'} Кожне триватиме 30-40 хвилин разом із розминкою.</p>`;
function vOb(){const old=db.logs.length||Object.keys(db.plan).length||db.active;
 return`<div class="wrap ob" style="text-align:center"><div style="margin:auto"><svg width="104" height="72" viewBox="0 0 104 72" style="margin:0 auto 18px" fill="#e6ddd2" aria-hidden="true"><rect x="38" y="31" width="28" height="10" rx="4"/><rect x="22" y="4" width="13" height="64" rx="6"/><rect x="69" y="4" width="13" height="64" rx="6"/><rect x="8" y="13" width="11" height="46" rx="5"/><rect x="85" y="13" width="11" height="46" rx="5"/></svg><h1 style="font-size:40px">Marked</h1><p class="mut" style="margin-top:8px">Вибери м’язи, а вправи підберемо</p></div><div class="st" style="text-align:left"><h3 style="text-align:center">Хто тренується?</h3><div class="st" style="grid-template-columns:1fr 1fr;text-align:center">${op('sex','m',SEX.m)}${op('sex','w',SEX.w)}</div><button class="b y" style="${ob.sex?'':'opacity:.45'}" data-a="own">Скласти самостійно</button></div>${old?'<button class="b" data-a="obk">Лишити мій теперішній план</button>':''}</div>`;}

/* ---------- головна ---------- */
function vNow(){const a=db.active;if(a&&!mini)return vActive();
 const d=today(),pl=planOf(d),done=logOf(d);let H,n='';
 const hero=(t,s,m,img,act)=>`<button class="hero" ${act}><img src="${img}" alt=""><span class="ar">${ic('ar')}</span><div><h2>${t}</h2><b style="font-weight:550;margin-top:14px">${s}</b><span class="meta">${m}</span></div></button>`,clk=t=>`<span>${ic('cl')}${t}</span>`;
 if(a)H=hero('Тренування триває',esc(a.n),clk('Повернутися'),ph(a.x[0]?.id||'bench'),'data-a="max"');
 else if(done.length){const l=done.at(-1);H=hero('Сьогодні зроблено',esc(l.n),clk(l.m?l.m+' хв':cnt(setsOf(l),'підхід','підходи','підходів')),ph(l.x[0].id),`data-a="log" data-i="${l.k}"`)}
 else if(pl.x.length)H=hero('Твоє тренування сьогодні',esc(pl.n),clk(mins(pl.x)+' хв'),ph(pl.x[0].id),`data-a="wo" data-d="${d}"`);
 else{for(let i=1;i<15&&!n;i++){const q=addD(d,i);if(planOf(q).x.length)n=q}H=n?hero('Сьогодні відпочинок',`Далі: ${esc(planOf(n).n)}`,clk(`${WD[wd(n)].toLowerCase()}, ${fd(n)}`),ph(planOf(n).x[0].id),`data-a="wo" data-d="${n}"`):hero('План порожній','Скласти самостійно',clk('30-40 хв'),ph('bench'),'data-a="own"')}
 const mon=addD(d,1-wd(d));let P=0,W=0;for(let i=0;i<7;i++){const q=addD(mon,i),l=logOf(q).length;if(l)W++;if(l||planOf(q).x.length&&(q>=d||db.miss?.[q]))P++}
 const l=db.logs.at(-1),pc=P?Math.round(W/P*100):0;
 return head(db.prof.name?'Привіт, '+esc(db.prof.name):'Привіт',ib('data-a="tab" data-t="me"','ge','Профіль'))+`<main class="wrap st">
 ${!db.hint&&!standalone()?`<div class="card st"><p><b>Постав на екран телефону.</b> iPhone: у Safari «Поділитися» → «На початковий екран». Android: меню Chrome → «Додати на головний екран». Записуй тренування вже там, бо в браузера й апки окремі дані.</p><button class="b s" data-a="hint">Зрозуміло</button></div>`:''}
 ${H}${sec('Прогрес','<button data-a="tab" data-t="pr">Дивитись усе</button>')}<div class="row" style="gap:28px;justify-content:center">${ring(P?W/P:0,124,8,pc+'%','',24)}<div><p>Цього тижня</p><b style="font-size:26px;font-weight:650">${W} / ${P}</b><p class="mut">тренувань</p></div></div>
 ${l?`<button class="li" data-a="log" data-i="${l.k}">${ic('fl')}<span class="g">${kgOf(l)?Math.round(kgOf(l)).toLocaleString('uk')+' кг піднято':cnt(setsOf(l),'підхід','підходи','підходів')}<br><span class="mut" style="font-weight:400">${fd(l.d)}, останнє тренування</span></span>${ic('pr')}</button>`:''}
 ${sec('Вправи','<button data-a="grp" data-g="">Дивитись усе</button>')}<div class="tiles">${GROUPS.map(g=>`<button data-a="grp" data-g="${g}"><img src="${ph(BEST[g][0][0],1)}" alt="">${g}</button>`).join('')}</div>
 ${a?'':'<button class="b" data-a="recs">Підібрати тренування за м’язами</button><button class="b" data-a="empty">Почати порожнє тренування</button>'}</main>`}

function vActive(){const a=db.active,x=a.x[a.o],all=a.x.reduce((n,q)=>n+q.sets.length,0),ok=a.x.reduce((n,q)=>n+q.sets.filter(s=>s.ok).length,0);
 let h=`<div class="wrap hd" style="padding-top:calc(12px + env(safe-area-inset-top))"><button data-a="fin" style="min-height:44px;font-weight:600">Завершити</button><span class="g mut" style="text-align:center" id="el"></span>${ib('data-a="min"','dn2','Згорнути')}</div><main class="wrap st" style="padding-bottom:calc(40px + env(safe-area-inset-bottom));padding-top:6px">`;
 if(x){const e=E[x.id],cur=x.sets[a.c],l=hist(x.id,a.k).at(-1),u=up(x),dn=x.sets.filter(s=>s.ok).length,t=db.timer;
  h+=`<div id="rg">${ring(all?ok/all:0,164,5,cur&&!cur.ok?a.c+1+' / '+x.sets.length:dn+' / '+x.sets.length,cur&&!cur.ok?'Підхід':'Зроблено',36)}</div><div id="rb" class="row" style="justify-content:center" ${t?'':'hidden'}><button class="b s" data-a="tm" data-v="-15">−15 с</button><button class="b s" data-a="tm" data-v="0">Досить</button><button class="b s" data-a="tm" data-v="15">+15 с</button></div>
  <div style="text-align:center"><h2 style="font-size:22px">${e.n}</h2><p class="mut" style="margin-top:4px">${x.s} × ${rng(x)}${l?`. Минулого разу ${l.sets.map(s=>setT(x.id,s)).join(', ')}`:''}</p>${u?`<p style="margin-top:6px;color:var(--act);font-weight:600">${u}</p>`:!l?`<p class="mut">Почни з ваги, після якої в запасі ще 2-3 повтори.</p>`:''}${e.note?`<p class="mut">${e.note}</p>`:''}</div>`;
  if(cur)h+=`<div class="pad"><div><label for="iw">${e.e=='власна вага'?'Дод. вага, кг':'Вага, кг'}</label><button class="ib" data-a="st" data-f="w" data-v="-2.5" aria-label="Менше ваги">−</button><input id="iw" data-c="w" inputmode="decimal" autocomplete="off" value="${F(cur.w)}"><button class="ib" data-a="st" data-f="w" data-v="2.5" aria-label="Більше ваги">+</button></div><div><label for="ir">${e.u?'Секунди':'Повтори'}</label><button class="ib" data-a="st" data-f="r" data-v="${e.u?-5:-1}" aria-label="Менше">−</button><input id="ir" data-c="r" inputmode="numeric" autocomplete="off" value="${cur.r}"><button class="ib" data-a="st" data-f="r" data-v="${e.u?5:1}" aria-label="Більше">+</button></div></div>
  <button class="b y" data-a="wok">${cur.ok?'Зберегти зміни':`Підхід ${a.c+1} зроблено`}</button>`;
  h+=`<div class="sets">${x.sets.map((s,j)=>`<button class="set ${s.ok?'ok':''} ${j===a.c?'cur':''}" data-a="wcur" data-n="${j}" aria-label="Підхід ${j+1}">${s.ok?setT(x.id,s):'Підхід '+(j+1)}</button>`).join('')}<button class="set" data-a="wadd" aria-label="Додати підхід">+</button></div>
  <div id="bb">${cur&&e.e=='штанга'&&!['preacher','skull'].includes(x.id)?barbell(cur.w):''}</div>
  ${!ok?'<div class="card"><h3>Спершу розминка, 5 хвилин</h3><p class="mut" style="margin-top:6px">3 хвилини доріжки або велосипеда, кола плечима й тазом. Потім 1-2 легкі підходи першої вправи.</p></div>':''}
  <button data-a="open" data-i="${x.id}" aria-label="Техніка: ${e.n}"><span class="ph"><img src="${ph(x.id,0)}" alt=""><img src="${ph(x.id,1)}" alt=""></span><span class="mut" style="display:block;text-align:center;padding-top:10px">Відкрити техніку</span></button>
  <div class="row"><button class="ib" style="width:54px;height:54px" data-a="wgo" data-v="-1" aria-label="Попередня вправа" ${a.o?'':'disabled'}>${ic('bk')}</button><button class="b y" data-a="${a.o<a.x.length-1?'wgo':'fin'}" data-v="1">${a.o<a.x.length-1?'Наступна вправа':'Завершити тренування'}${ic('ar')}</button></div>
  <div class="sets"><button class="b s" data-a="swap" data-k="a" data-n="${a.o}">Замінити</button>${cur?`<button class="b s" data-a="wdels">${cur.ok?'Скасувати підхід':'Прибрати підхід'}</button>`:''}<button class="b s d" data-a="wdel" data-n="${a.o}">Прибрати вправу</button></div>`}
 else h+='<h2 style="margin-top:40px;text-align:center">Додай першу вправу</h2>';
 return h+`${a.x.length?sec('Усе тренування'):''}<div class="ls">${a.x.map((q,i)=>exRow(q.id,`${q.sets.filter(s=>s.ok).length} з ${q.sets.length} підходів`,`data-a="wopen" data-n="${i}"`,i===a.o?'on':'')).join('')}</div><button class="b" data-a="pick" data-k="a">Додати вправу</button><button class="b d" data-a="cancel">Скасувати тренування</button></main>`}

/* ---------- план ---------- */
const getP=k=>k[0]=='w'?db.plan[k.slice(2)]||{n:'',x:[]}:planOf(k.slice(2));
const mutP=k=>{const i=k.slice(2);if(k[0]=='w')return db.plan[i]||(db.plan[i]={n:'Тренування',x:[]});return db.over[i]||(db.over[i]=structuredClone(planOf(i).x.length?planOf(i):{n:'Тренування',x:[]}))};
function tmL(k){const x=getP(k).x,m=mins(x);return x.length?m>40?`<div class="card st"><p>Виходить ${m} хв, більше за 40.</p><button class="b s" data-a="fit" data-k="${k}">Вкластися в 40 хв</button></div>`:`<p class="mut">≈ ${m} хв разом із розминкою</p>`:''}
function editor(k){const p=getP(k);let h='';
 if(p.x.length)h+=`<input id="pn" data-c="pn" data-k="${k}" maxlength="40" aria-label="Назва тренування" value="${esc(p.n)}"><div id="ml">${tmL(k)}</div><div class="ls">`+p.x.map((x,i)=>`<div class="card ed"><div class="row"><button class="g" data-a="open" data-i="${x.id}"><b style="font-weight:600">${E[x.id].n}</b><br><span class="mut">${E[x.id].g}</span></button>${i?ib(`data-a="mv" data-k="${k}" data-n="${i}"`,'up','Вище'):''}${ib(`data-a="swap" data-k="${k}" data-n="${i}"`,'sw','Замінити')}${ib(`data-a="rm" data-k="${k}" data-n="${i}"`,'del','Прибрати')}</div>
  <div class="f">${[['s','Підходи'],['lo',E[x.id].u?'Від, с':'Повт. від'],['hi',E[x.id].u?'До, с':'Повт. до'],['w','Вага, кг']].map(([f,t])=>`<label>${t}<input id="f-${f}-${i}" data-c="pf" data-k="${k}" data-n="${i}" data-f="${f}" inputmode="decimal" autocomplete="off" value="${f=='w'&&!x.w?'':F(x[f])}" ${f=='w'?'placeholder="як був"':''}></label>`).join('')}</div></div>`).join('')+'</div>';
 else h+='<p class="mut">На цей день вправ немає: відпочинок.</p>';
 return h+`<button class="b" data-a="pick" data-k="${k}">Додати вправу</button><button class="b" data-a="recs" data-k="${k}">Готовий набір за м’язами</button>${p.x.length?`<button class="b d" data-a="clr" data-k="${k}">Зробити вихідним</button>`:''}`}
function vPlan(){const[y,m]=calM.split('-').map(Number),f=new Date(y,m-1,1,12),off=(f.getDay()||7)-1,n=new Date(y,m,0).getDate(),t=today();
 let c=WS.slice(1).map(x=>`<span>${x}</span>`).join('')+'<i></i>'.repeat(off);
 for(let i=1;i<=n;i++){const d=calM+'-'+p2(i),L=logOf(d).length,P=planOf(d).x.length,k=L?'ok':P&&d>=t?'pl':d<t&&db.miss?.[d]?'ms':'';c+=`<button class="${k} ${d===t?'td':''}" data-a="day" data-d="${d}" aria-label="${fd(d)}${L?', зроблено':k=='pl'?', заплановано':k=='ms'?', пропущено':''}">${i}</button>`}
 return head('План')+`<main class="wrap st"><div class="row"><h2 class="g">${MN[m-1]} ${y}</h2>${ib('data-a="mon" data-v="-1"','bk','Попередній місяць')}${ib('data-a="mon" data-v="1"','ch','Наступний місяць')}</div>
 <div class="card st"><div class="cal">${c}</div><p class="key"><span><i style="background:var(--acc)"></i>зроблено</span><span><i style="background:var(--sand)"></i>заплановано</span><span><i style="border:1px dashed #777"></i>пропущено</span></p></div>
 ${sec('Щотижня','<button data-a="own">Скласти за м’язами</button>')}<div class="days">${[1,2,3,4,5,6,7].map(i=>`<button class="${db.plan[i]?.x.length?'has':''}" data-a="wday" data-n="${i}" aria-pressed="${i===selD}">${WS[i]}<small>${db.plan[i]?.x.length||'–'}</small></button>`).join('')}</div>
 <h3 style="margin-top:6px">${WD[selD]}</h3>${editor('w:'+selD)}</main>`}

/* ---------- вправи ---------- */
let fe='';const EQ=[['','Усе'],['тренажер','Тренажери'],['блок','Блок'],['гантелі','Гантелі'],['штанга','Штанга'],['власна','Власна вага']];
const found=()=>EX.filter(e=>e.e.startsWith(fe)&&(!fg||e.g===fg||e.g2===fg)&&(!fq||(e.n+' '+e.g+' '+(e.g2||'')+' '+e.also+' '+e.e).toLowerCase().includes(fq.toLowerCase())));
const easy=()=>/new|back/.test(lvl()),hard=id=>lvl()=='new'?HARD.includes(id):lvl()=='back'&&['deadlift','sumo','dips','pullup','skull','leg_raise'].includes(id);
const bestL=g=>[...BEST[g]].sort((a,b)=>hard(a[0])-hard(b[0]));
const addA=(k,i)=>k?`data-a="add" data-k="${k}" data-i="${i}"`:'';
function list(k){const f=found(),B=fg&&!fq?bestL(fg).filter(b=>f.some(e=>e.id===b[0])):[],ids=B.map(b=>b[0]);if(!f.length)return'<p class="mut">Нічого не знайшлося. Спробуй іншу назву.</p>';
 const r=e=>exRow(e.id,`${e.g}, ${e.e}`,addA(k,e.id)),o=f.filter(e=>!ids.includes(e.id));
 return(B.length?`<h2>Найкращі: ${fg.toLowerCase()}</h2><p class="mut" style="margin:-2px 0 4px">${lvl()=='new'?'Першими йдуть простіші в техніці.':'Від найкориснішої.'}</p>${B.map(([i,w])=>exRow(i,`${E[i].e}${hard(i)?', складна техніка':''}<span class="why">${w}</span>`,addA(k,i))).join('')}${o.length?'<h2 style="margin-top:12px">Інші варіанти</h2>':''}`:'')+o.map(r).join('')}
const filt=k=>`<input id="q" type="search" data-c="q" data-k="${k||''}" placeholder="Пошук вправ" aria-label="Пошук вправ" value="${esc(fq)}"><div class="chips">${['',...GROUPS].map(g=>`<button class="chip" data-a="grp" data-g="${g}" aria-pressed="${fg===g}">${g||'Усі'}</button>`).join('')}</div><div class="chips eq">${EQ.map(([v,t])=>`<button class="chip" data-a="eq" data-v="${v}" aria-pressed="${fe===v}">${t}</button>`).join('')}</div><div id="ls" class="ls">${list(k)}</div>`;
const vEx=()=>head('База вправ')+`<main class="wrap st">${filt()}</main>`;

/* ---------- прогрес ---------- */
function area(v,lb,u){const W=340,n=v.length,m=Math.max(...v,1),x=i=>30+i*(W-52)/(n-1||1),y=q=>140-q/m*110,P=v.map((q,i)=>[x(i),y(q)]);
 let p=`M${P[0]}`;for(let i=1;i<n;i++){const h=(P[i][0]-P[i-1][0])/2;p+=`C${P[i-1][0]+h},${P[i-1][1]} ${P[i][0]-h},${P[i][1]} ${P[i]}`}
 const k=v.indexOf(Math.max(...v)),tx=Math.min(W-34,Math.max(34,P[k][0]));
 return`<svg viewBox="0 0 340 172" role="img" aria-label="${v.map((q,i)=>lb[i]+': '+q).join(', ')}"><defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#6b8f71" stop-opacity=".45"/><stop offset="1" stop-color="#6b8f71" stop-opacity=".03"/></linearGradient></defs>${[30,85,140].map(q=>`<path d="M30 ${q}H318" stroke="var(--line)"/>`).join('')}<path d="${p}L${x(n-1)},140L30,140Z" fill="url(#gr)"/><path d="${p}" fill="none" stroke="#6b8f71" stroke-width="2.5"/>${P.map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="3.5" fill="var(--card)" stroke="#6b8f71" stroke-width="2"/>`).join('')}${v[k]?`<rect x="${tx-30}" y="${P[k][1]-31}" width="60" height="23" rx="8" fill="#1f1f1f"/><text x="${tx}" y="${P[k][1]-15}" text-anchor="middle" style="fill:#fff">${v[k]}</text>`:''}${lb.map((t,i)=>t?`<text x="${x(i)}" y="162" text-anchor="middle">${t}</text>`:'').join('')}</svg>`}
function chart(p,u){if(!p.length)return'';if(p.length<2)return`<p class="mut">Поки один запис: ${F(p[0].v)} ${u}, ${fd(p[0].d)}. Графік з’явиться після другого.</p>`;
 let a=Math.min(...p.map(q=>q.v)),b=Math.max(...p.map(q=>q.v));if(a===b){a-=1;b+=1}const t0=D(p[0].d),t1=D(p.at(-1).d),X=i=>44+(t1-t0>0?(D(p[i].d)-t0)/(t1-t0):i/(p.length-1))*276,y=v=>126-(v-a)/(b-a)*100;
 return`<svg viewBox="0 0 340 160" role="img" aria-label="Від ${F(p[0].v)} до ${F(p.at(-1).v)} ${u}"><path d="M44 26H322M44 126H322" stroke="var(--line)"/><text x="38" y="30" text-anchor="end">${F(Math.round(b*10)/10)}</text><text x="38" y="130" text-anchor="end">${F(Math.round(a*10)/10)}</text><polyline fill="none" stroke="#6b8f71" stroke-width="2.5" stroke-linejoin="round" points="${p.map((q,i)=>X(i)+','+y(q.v)).join(' ')}"/>${p.map((q,i)=>i==p.length-1||p.length<13?`<circle cx="${X(i)}" cy="${y(q.v)}" r="${i==p.length-1?5.5:3.5}" fill="${i==p.length-1?'#6b8f71':'var(--card)'}" stroke="#6b8f71" stroke-width="2"/>`:'').join('')}<text x="44" y="152">${fs(p[0].d)}</text><text x="322" y="152" text-anchor="end">${fs(p.at(-1).d)}</text></svg>`}
const exPts=id=>{const h=hist(id),w=h.some(a=>a.sets.some(s=>s.w));return{u:w?'кг':E[id].u?'с':'повторів',p:h.map(a=>({d:a.d,v:Math.max(...a.sets.map(s=>w?s.w:s.r))}))}};
const exProg=id=>{const{u,p}=exPts(id),b=best(hist(id));return p.length?`${chart(p,u)}<p style="margin-top:8px">Рекорд: <b>${setT(id,b)}</b>, ${fd(b.d)}</p>`:'<p class="mut">Записів ще немає. Вони з’являться після першого тренування з цією вправою.</p>'};
function vPr(){const t=today(),mon=addD(t,1-wd(t));let from,v,lb;const S_=(a,b)=>db.logs.filter(l=>l.d>=a&&l.d<b).reduce((n,l)=>n+setsOf(l),0);
 if(pp=='w'){from=mon;v=[0,1,2,3,4,5,6].map(i=>S_(addD(mon,i),addD(mon,i+1)));lb=WS.slice(1)}
 else if(pp=='m'){from=addD(mon,-28);v=[0,1,2,3,4].map(i=>S_(addD(from,i*7),addD(from,i*7+7)));lb=[0,1,2,3,4].map(i=>fs(addD(from,i*7)))}
 else{const y=+t.slice(0,4),m=+t.slice(5,7),M=Array.from({length:13},(_,i)=>iso(new Date(y,m-12+i,1,12)));from=M[0];v=M.slice(0,12).map((q,i)=>S_(q,M[i+1]));lb=M.slice(0,12).map((q,i)=>i%2?MN[+q.slice(5,7)-1].slice(0,3).toLowerCase():'')}
 const L=db.logs.filter(l=>l.d>=from),done=EX.filter(e=>hist(e.id).length),bw=db.body.at(-1),h=L.reduce((a,l)=>a+(l.m||0),0)/60,kg=L.reduce((a,l)=>a+kgOf(l),0);if(!done.some(e=>e.id===pe))pe=done[0]?.id||'';
 const pop=done.map(e=>({e,n:hist(e.id).length})).sort((a,b)=>b.n-a.n).slice(0,3);
 return head('Прогрес')+`<main class="wrap st"><div class="seg">${[['w','Тиждень'],['m','5 тижнів'],['y','Рік']].map(([k,n])=>`<button data-a="per" data-v="${k}" aria-pressed="${pp===k}">${n}</button>`).join('')}</div><div class="card"><p class="mut">Зроблено підходів ${pp=='w'?'за день':pp=='m'?'за тиждень':'за місяць'}</p>${area(v,lb)}</div>
 <div class="stats"><div class="card">${ic('now')}<b>${L.length}</b><span class="mut">${plu(L.length,'тренування','тренування','тренувань')}</span></div><div class="card">${ic('cl')}<b>${F(Math.round(h*10)/10)} год</b><span class="mut">у залі</span></div><div class="card">${ic('fl')}<b>${F(Math.round(kg/100)/10)} т</b><span class="mut">піднято</span></div></div>
 ${sec('Вага за вправами')}${done.length?`<select id="pe" data-c="pe" aria-label="Вправа">${done.map(e=>`<option value="${e.id}" ${e.id===pe?'selected':''}>${e.n}</option>`).join('')}</select><div class="card">${exProg(pe)}</div>${sec('Найчастіші вправи')}<div class="ls">${pop.map(({e,n})=>exRow(e.id,cnt(n,'раз','рази','разів'))).join('')}</div>${sec('Рекорди')}<div class="ls">${done.map(e=>{const b=best(hist(e.id));return exRow(e.id,`${setT(e.id,b)}, ${fd(b.d)}`)}).join('')}</div>`:'<p class="mut">Заверши перше тренування, і тут з’явиться графік найбільшої ваги за кожен день.</p>'}
 ${sec('Вага тіла')}<form class="row" data-s="body"><input id="bw" class="g" inputmode="decimal" autocomplete="off" placeholder="${bw?'Минулого разу '+F(bw.w)+' кг':'Вага, кг'}" aria-label="Вага тіла, кг"><button class="b s p">Записати</button></form>${db.body.length?`<div class="card">${chart(db.body.map(b=>({d:b.d,v:b.w})),'кг')}</div>`:''}
 ${db.logs.length?`${sec('Історія')}<div class="ls">${db.logs.slice(-20).reverse().map(l=>`<button class="ex" data-a="log" data-i="${l.k}"><span class="g"><b>${fd(l.d)}: ${esc(l.n)}</b><span class="mut">${sumT(l)}</span></span>${chev}</button>`).join('')}</div>`:''}</main>`}

/* ---------- профіль ---------- */
const li=(a,i,t,s='')=>`<button class="li" data-a="${a}">${ic(i)}<span class="g">${t}${s?`<br><span class="mut" style="font-weight:400">${s}</span>`:''}</span>${chev}</button>`;
function vMe(){const p=db.prof,n=Object.values(db.plan).filter(q=>q.x.length).length;
 return`<div class="prof"><div class="av">${p.name?esc(p.name.split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase()):ic('me')}</div><h2>${esc(p.name)||'Твій профіль'}</h2><p style="color:#c3c1bb;margin-top:4px">${LEVEL[p.lv][0]}, ${cnt(n,'тренування','тренування','тренувань')} на тиждень</p></div><main class="wrap st" style="gap:8px">
 ${li('prof','ed','Ім’я, досвід, автоплан',`${p.sex?SEX[p.sex]+', ':''}акцент: ${FOC[p.focus][0].toLowerCase()}`)}<button class="li" data-a="tab" data-t="plan">${ic('plan')}<span class="g">Мої тренування</span>${chev}</button>${li('recs','now','Підібрати за м’язами')}
 ${li('exp','sv','Зберегти резервну копію',db.bk?'Остання: '+fd(db.bk):'Копії ще не було')}<label class="li" for="imp">${ic('rs')}<span class="g">Відновити з копії</span>${chev}</label><input id="imp" data-c="imp" type="file" accept=".json,application/json" style="position:absolute;width:1px;height:1px;min-height:0;opacity:0;padding:0">${li('about','in','Про програму')}
 <p class="mut" style="margin-top:8px">Записи є лише на цьому телефоні. Раз на місяць збережи копію у «Файли» або надішли собі.</p></main>`}

/* ---------- вікна поверх ---------- */
const yt=e=>db.vid[e.id]||(e.v?'https://www.youtube.com/watch?v='+e.v:'https://www.youtube.com/results?search_query='+encodeURIComponent(e.q));
const sent=s=>s.split(/(?<=\.)\s+(?=[А-ЯІЇЄҐ])/),ul=(a,t='ul')=>`<${t}>${a.map(x=>`<li>${x}</li>`).join('')}</${t}>`,cap=s=>s[0].toUpperCase()+s.slice(1);
const loadT=(e,x)=>e.u?'Тримай стільки, скільки лінія тіла рівна. Додавай по 5 секунд.':e.e=='власна вага'?`Якщо не виходить ${x.lo} чистих повторів, візьми легший варіант. Якщо легко ${x.hi} у всіх підходах, ускладни.`:`Вибери вагу, з якою робиш ${rng(x)} повторів і ще ${easy()?'2-3':'1-2'} лишаються в запасі. Коли в усіх підходах виходить ${x.hi}, додай ${e.e=='гантелі'?'1-2 кг на гантель':'2,5 кг'}${/Ноги|Сідниці/.test(e.g)&&e.c&&e.e!='гантелі'?' або 5 кг':''}.${e.e=='штанга'&&!['preacher','skull'].includes(e.id)?' Порожній гриф зазвичай важить 20 кг: якщо це забагато, візьми легший гриф або гантелі.':''}`;
const miss=()=>{const m=rec.eq.length?rec.g.filter(g=>!EX.some(e=>(e.g===g||e.g2===g)&&eqOk(e.id))):[];return m.length?`<p class="why">З таким обладнанням немає вправ для: ${m.join(', ').toLowerCase()}. Додай інше обладнання.</p>`:''};
const SH={
 ex({i}){const e=E[i],T=TECH[i],x=item(i);return[e.n,`<div class="ph"><img src="${ph(i,0)}" alt="${e.n}: перше положення"><img src="${ph(i,1)}" alt="${e.n}: друге положення"></div>
  <div><p><b>${e.g}${e.g2?', '+e.g2.toLowerCase():''}</b> + ${e.also}</p><p class="mut">${cap(e.e)}. ${x.s} × ${rng(x)}, відпочинок ${rt(e)} с</p>${hard(i)?'<p class="why">Складна техніка: почни з простішого варіанта або попроси тренера подивитися.</p>':''}</div>
  <a class="b y" href="${esc(yt(e))}" target="_blank" rel="noopener">${ic('pl')}${db.vid[i]||e.v?'Відео техніки':'Знайти відео на YouTube'}</a>
  <section class="card tx"><h3>Вихідне положення</h3>${ul([...sent(e.a),...T[0]])}</section>
  <section class="card tx"><h3>Рух крок за кроком</h3>${ul(e.b,'ol')}</section>
  <section class="card tx"><h3>На що звертати увагу</h3>${ul(T[1])}</section>
  <section class="card tx"><h3>Дихання</h3><p>${e.d}</p></section>
  <section class="card tx"><h3>Що маєш відчувати</h3><p>${T[2]}</p></section>
  <section class="card tx"><h3>Помилки та як виправити</h3><ul>${e.x.map((q,j)=>`<li><b style="font-weight:600">${cap(q)}</b><p>${cap(T[3][j])}.</p></li>`).join('')}</ul></section>
  <section class="card tx"><h3>Яку вагу брати</h3><p>${loadT(e,x)}</p>${e.note?`<p style="margin-top:8px">${e.note}</p>`:''}</section>
  <section class="card tx"><h3>Легше або складніше</h3><p>Легше: ${T[4][0].toLowerCase()+T[4].slice(1)}.</p><p style="margin-top:6px">Складніше: ${T[5][0].toLowerCase()+T[5].slice(1)}.</p></section>
  <p class="mut">Якщо з’являється гострий біль, зупинись.</p>
  ${sec('Твоя історія')}<div class="card">${exProg(i)}</div>
  <label>Нотатка для себе<textarea id="nt" data-c="note" data-i="${i}" rows="2" maxlength="300" placeholder="Наприклад: сидіння на 4, вузький хват">${esc(db.note[i])}</textarea></label>
  <label>Своє відео<input id="vd" data-c="vid" data-i="${i}" type="url" placeholder="https://youtu.be/…" value="${esc(db.vid[i])}"></label>
  <button class="b p" data-a="to" data-i="${i}">Додати в тренування</button>`]},
 wo({d}){const p=planOf(d),t=d===today();if(!p.x.length)return['Тренування','<p>На цей день вправ немає.</p>'];
  return[p.n,`<h2>Вправи (${p.x.length})</h2><div class="ls">${p.x.map(x=>exRow(x.id,`${x.s} × ${rng(x)}${x.w?`, ${F(x.w)} кг`:''}${lastT(x.id)?`<br>${lastT(x.id)}`:''}`)).join('')}</div><button class="b" data-a="day" data-d="${d}">Змінити або перенести</button>`,
  `<div class="big dk"><img src="${ph(p.x[0].id)}" alt=""><div class="wrap">${ib('data-a="back"','bk','Назад')}<h1>${esc(p.n)}</h1><p class="mut">${names(p.x)}</p><p class="meta" style="margin:14px 0 18px"><span>${ic('cl')}${mins(p.x)} хв</span><span>${ic('br')}${LEVEL[lvl()][0]}</span>${t?'':`<span>${ic('plan')}${fd(d)}</span>`}</p>${db.active?'':`<button class="b y" data-a="${t?'start':'pull'}" data-d="${d}">${ic('pl')}${t?'Почати тренування':'Зробити сьогодні'}</button>`}</div></div>`]},
 prof(){return['Ім’я, досвід, автоплан',`${q1()}<h3>Досвід</h3>${q2()}${q3()}<button class="b p" data-a="obs" data-v="1" ${ob.days.length?'':'disabled style="opacity:.45"'}>Скласти план автоматично</button><button class="b" data-a="obs">Лише зберегти, план не міняти</button>`]},
 about(){return['Про програму',`<p>Щоденник тренувань, який працює без інтернету. Відео відкриваються на YouTube.</p><p>Час рахується так: 5 хвилин розминки, близько 40 секунд на підхід, відпочинок між підходами й трохи часу на перехід. Готові тренування вкладаються в 30-40 хвилин.</p><p>Стать змінює підбір: жінкам більше підходів на ноги й сідниці, трохи більше повторів, коротший відпочинок і частіше гантелі або тренажери замість штанги для верху. Це усереднені налаштування, їх можна змінити в плані. Техніка однакова для всіх.</p><p>Поради загальні. Якщо є травма чи хвороба, узгодь вправи з лікарем або тренером.</p><p class="mut">Фото: Free Exercise DB, суспільне надбання. Шрифт: Inter, ліцензія OFL.</p>`]},
 to({i}){return['Куди додати',`<p>${E[i].n}</p>${db.active?`<button class="b p" data-a="add" data-k="a" data-i="${i}">У поточне тренування</button>`:''}${[1,2,3,4,5,6,7].map(n=>`<button class="b" data-a="add" data-k="w:${n}" data-i="${i}">${WD[n]}${db.plan[n]?.x.length?': '+esc(db.plan[n].n):''}</button>`).join('')}`]},
 pick({k}){return['Додати вправу',filt(k)]},
 swap({k,n}){const x=(k=='a'?db.active:getP(k)).x[n],e=E[x.id],o=EX.filter(q=>q.id!==e.id&&(q.p===e.p||q.g===e.g)).sort((a,b)=>(b.p===e.p)-(a.p===e.p)||hard(a.id)-hard(b.id));return['Замінити',`<p>Замість «${e.n}». Першими йдуть найближчі за рухом.</p><div class="ls">${o.map(q=>exRow(q.id,`${q.g}, ${q.e}`,`data-a="doswap" data-k="${k}" data-n="${n}" data-i="${q.id}"`)).join('')}</div>`]},
 rec({k,first}){const x=rec.x||(rec.x=build()),fl=[1,2,3,4,5,6,7].filter(n=>db.plan[n]?.x.length);return[first?'Склади свій тиждень':'Підібрати вправи',`${first?'<p>Вибери групи м’язів, потім день. Так само додай інші дні.</p>':''}<div class="chips w">${GROUPS.map(g=>`<button class="chip" data-a="rg" data-g="${g}" aria-pressed="${rec.g.includes(g)}">${g}</button>`).join('')}</div>
  <div class="st" style="gap:8px"><p>Обладнання <span class="mut">(можна кілька)</span></p><div class="chips w eq">${[['','Будь-яке'],...EQ.slice(1)].map(([v,t])=>`<button class="chip" data-a="re" data-v="${v}" aria-pressed="${v?rec.eq.includes(v):!rec.eq.length}">${t}</button>`).join('')}</div></div>
  <label>Твій досвід<select id="rl" data-c="rl">${Object.entries(LEVEL).map(([q,[t]])=>`<option value="${q}" ${q===lvl()?'selected':''}>${t}</option>`).join('')}</select></label>
  ${x.length?`<p class="mut">${nEx(x.length)}, ≈ ${mins(x)} хв разом із розминкою.</p>${miss()}<div class="ls">${x.map((q,i)=>`<div class="row" style="gap:6px"><div class="g">${exRow(q.id,`${q.s} × ${rng(q)}`)}</div>${ib(`data-a="rsw" data-n="${i}"`,'sw','Інша вправа')}${ib(`data-a="rrm" data-n="${i}"`,'x','Прибрати')}</div>`).join('')}</div>
  ${k?`<button class="b p" data-a="rput" data-k="${k}">Поставити на цей день</button>`:`${db.active||first?'':'<button class="b p" data-a="rgo">Почати зараз</button>'}<h3>Поставити щотижня на</h3><div class="days">${[1,2,3,4,5,6,7].map(n=>`<button class="${db.plan[n]?.x.length?'has':''}" data-a="rput" data-k="w:${n}">${WS[n]}</button>`).join('')}</div><p class="mut">Бежеві дні вже мають вправи, набір їх замінить.</p>`}`:rec.g.length?miss():first?'':'<p>Вибери хоча б одну групу м’язів.</p>'}${first&&fl.length?`${sec('Твій тиждень')}<div class="ls">${fl.map(n=>`<div class="li"><span class="g">${WD[n]}<br><span class="mut" style="font-weight:400">${esc(db.plan[n].n)}, ${mins(db.plan[n].x)} хв</span></span></div>`).join('')}</div><button class="b p" data-a="done">Готово</button>`:''}`]},
 log({i}){const l=db.logs.find(q=>q.k===i);if(!l)return['Запис','<p>Запис видалено.</p>'];return[fd(l.d),`<h2>${esc(l.n)}</h2><p class="mut">${sumT(l)}</p><div class="ls">${l.x.map(x=>exRow(x.id,x.sets.map(s=>setT(x.id,s)).join(', '))).join('')}</div>${db.active?'':`<button class="b" data-a="relog" data-i="${i}">Виправити запис</button>`}<button class="b d" data-a="dlog" data-i="${i}">Видалити запис</button>`]},
 day({d}){const L=logOf(d),t=today(),P=planOf(d);let h=L.map(l=>`<button class="ex" data-a="log" data-i="${l.k}"><span class="g"><b>Зроблено: ${esc(l.n)}</b><span class="mut">${sumT(l)}</span></span>${chev}</button>`).join('');
  if(d<t){if(!L.length&&!db.active)h+=`<p>${db.miss?.[d]?'Тренування було заплановане, але запису немає.':'Записів за цей день немає.'}</p>${P.x.length?`<button class="b p" data-a="start" data-d="${d}">Записати тренування за цей день</button>`:`<button class="b" data-a="empty" data-d="${d}">Записати тренування за цей день</button>`}`}
  else{if(P.x.length&&!L.length)h+=`<div class="card st"><label for="mvd">Перенести на інший день</label><div class="row"><input id="mvd" class="g" type="date" min="${t}" value="${addD(d,1)}"><button class="b s p" data-a="move" data-d="${d}">Перенести</button></div></div>`;
   h+=`<p class="mut">Зміни тут діють лише на ${fd(d)}. Щотижневий план лишається.</p>${editor('d:'+d)}${db.over[d]?`<button class="b" data-a="unov" data-d="${d}">Повернути як у щотижневому плані</button>`:''}`}
  return[WD[wd(d)]+', '+fd(d),h]},
 ask({t,b}){return['Підтвердь',`<p style="font-size:18px">${t}</p><button class="b p" data-a="yes">${b}</button><button class="b" data-a="back">Ні, назад</button>`]}
};
/* ---------- складання тренувань на 30-40 хвилин ---------- */
const SUBW={bench:'db_bench',pullup:'pulldown',dips:'chest_machine',ohp:'db_press',bb_curl:'db_curl',skull:'pushdown',cg_bench:'pushdown'},PICKW={'Ноги':['rdl','squat','hip_thrust','leg_curl','leg_ext'],'Спина':['pulldown','cable_row','db_row','hyperext','straight_pd'],'Плечі':['db_press','lateral','facepull','rear_machine','sh_machine']};
const sub=id=>{const i=SUB[lvl()][id]||id;return isW()&&lvl()!='adv'?SUBW[i]||i:i};
const pickG=g=>isW()&&PICKW[g]||bestL(g).map(b=>b[0]);
function fill(ids){const u=[];for(let i of ids){i=sub(i);if(u.includes(i)){const g=E[i].g;i=(bestL(g).map(b=>b[0]).filter(q=>!hard(q)&&sub(q)==q&&!u.includes(q)))[0]}if(i&&!u.includes(i))u.push(i)}return u}
function fit(x){x=x.map(i=>({...i}));const last=f=>x.findLastIndex(f);
 while(secs(x)>2400){let i=last(q=>!E[q.id].c&&q.s>2);if(i<0)i=last(q=>q.s>3);if(i>=0)x[i].s--;else if(x.length>3)x.pop();else if((i=last(q=>q.s>2))>=0)x[i].s--;else break}
 while(secs(x)<1800){let i=x.findIndex(q=>q.s<3);if(i<0)i=x.findIndex(q=>q.s<4);if(i<0)break;x[i].s++}return x}
function makePlan(p){const T=p.days.length>3?SPLIT:FULL,o={};p.days.forEach((d,i)=>{const[n,ids]=T[i%T.length],f=FOCUS[p.focus][n]||{};o[d]={n,x:fit(fill(ids.map((q,j)=>f[j]||q)).map(item))}});return o}
/* підбір з обраним обладнанням: спершу найкращі для групи, не більше двох схожих рухів, якщо є інші */
const eqOk=id=>!rec.eq.length||rec.eq.some(q=>E[id].e.startsWith(q));
function pickEq(g,per,used){let c=[...new Set([...pickG(g),...EX.filter(e=>e.g===g).map(e=>e.id),...EX.filter(e=>e.g2===g).map(e=>e.id)])].filter(i=>eqOk(i)&&!used.includes(i));
 const soft=c.filter(i=>!hard(i));if(soft.length)c=soft;const o=[],n={};for(const i of c){const p=E[i].p;if((n[p]||0)<2){n[p]=(n[p]||0)+1;o.push(i)}}return[...o,...c.filter(i=>!o.includes(i))].slice(0,per)}
function build(){const g=GROUPS.filter(x=>rec.g.includes(x));if(!g.length)return[];const per=g.length==1?5:g.length==2?3:2;
 if(rec.eq.length){const u=[],by=g.map(q=>{const p=pickEq(q,per,u);u.push(...p);return p});let L=by.flatMap((p,gi)=>p.map((id,i)=>({id,i,gi})));if(g.length>3)L=L.sort((a,b)=>a.i-b.i||a.gi-b.gi).slice(0,6);
  return L.length?fit(L.map(q=>q.id).sort((a,b)=>(E[b].c||0)-(E[a].c||0)).map(item)):[]}
 let L=g.flatMap((q,gi)=>pickG(q).slice(0,per).map((id,i)=>({id,i,gi})));if(g.length>3)L=L.sort((a,b)=>a.i-b.i||a.gi-b.gi).slice(0,6);
 return fit(fill(L.map(q=>q.id)).sort((a,b)=>(E[b].c||0)-(E[a].c||0)).map(item))}

function draw(){const obn=!db.prof,act=!obn&&tab=='now'&&db.active&&!mini;
 document.body.className=obn||act?'dk':'';$('nav').hidden=obn||act;
 $('#app').innerHTML=obn?vOb():{now:vNow,plan:vPlan,ex:vEx,pr:vPr,me:vMe}[tab]();
 $('#nav').innerHTML=[['now','Головна','ho'],['plan','План','plan'],['ex','Вправи','now'],['pr','Прогрес','br'],['me','Профіль','me']].map(([k,t,i])=>`<button data-a="tab" data-t="${k}" ${k===tab?'aria-current="page"':''}>${ic(i)}${t}</button>`).join('');
 const s=S.at(-1),o=$('.sh'),key=s&&S.length+s.f,y=o&&o.dataset.k===key?o.scrollTop:0;
 document.body.style.overflow=s?'hidden':'';
 if(s){const[t,h,big]=SH[s.f](s);$('#sheet').innerHTML=`<div class="sh" role="dialog" aria-label="${esc(t)}" data-k="${key}">${big||`<div class="top"><div class="wrap row">${ib('data-a="back"','bk','Назад')}<h2 class="g">${esc(t)}</h2></div></div>`}<div class="wrap st" style="padding-top:${big?18:6}px">${h}</div></div>`;$('.sh').scrollTop=y}else $('#sheet').innerHTML='';
 tick()}
const push=o=>{S.push(o);draw()},ask=(t,b,fn)=>push({f:'ask',t,b,fn});

/* ---------- тренування ---------- */
function sets(x){const h=hist(x.id,db.active?.k).at(-1)?.sets||[];return Array.from({length:x.s},(_,i)=>{const l=h[i]||h.at(-1);return{w:x.w||l?.w||0,r:l?Math.max(1,l.r):x.lo,ok:0}})}
function begin(d,n,x){db.active={k:Date.now().toString(36),d,n:n||'Тренування',t0:Date.now(),o:0,c:0,x:x.map(i=>({...i,sets:sets(i)}))};save();S=[];tab='now';mini=false;draw();scrollTo(0,0);wake()}
const next=()=>{const a=db.active,x=a.x[a.o],j=x.sets.findIndex(s=>!s.ok);if(j>=0){a.c=j;return}const i=a.x.findIndex(q=>q.sets.some(s=>!s.ok));if(i>=0){a.o=i;a.c=a.x[i].sets.findIndex(s=>!s.ok)}else a.c=-1};
function finish(){const a=db.active,x=a.x.map(q=>({id:q.id,sets:q.sets.filter(s=>s.ok).map(s=>({w:s.w,r:s.r}))})).filter(q=>q.sets.length);
 db.active=null;db.timer=null;if(x.length){const m=a.m??(a.d===iso(new Date(a.t0))?Math.min(300,Math.round((Date.now()-a.t0)/6e4)):0);db.logs=db.logs.filter(l=>l.k!==a.k);db.logs.push({k:a.k,d:a.d,n:a.n,m,x});db.logs.sort((p,q)=>p.d<q.d?-1:p.d>q.d?1:0);toast('Тренування збережено')}
 else toast('Жодного підходу не записано, тренування не збережено');save();S=[];draw();scrollTo(0,0)}
let wl;async function wake(){try{if(db.active&&document.visibilityState=='visible')wl=await navigator.wakeLock.request('screen')}catch{}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'){wake();tick()}});

/* ---------- таймер ---------- */
const snd=()=>{try{A=A||new(window.AudioContext||window.webkitAudioContext)();A.resume()}catch{}};
const beep=()=>{try{[0,.25,.5].forEach(t=>{const o=A.createOscillator(),g=A.createGain();o.frequency.value=880;g.gain.value=.25;o.connect(g).connect(A.destination);o.start(A.currentTime+t);o.stop(A.currentTime+t+.15)})}catch{}navigator.vibrate?.([200,100,200])};
function tick(){const t=db.timer,m=$('#tm'),rg=$('#rg'),full=rg&&!S.length,el=$('#el'),a=db.active;if(el&&a)el.textContent=a.d===iso(new Date(a.t0))&&!a.back?Math.floor((Date.now()-a.t0)/6e4)+' хв':fd(a.d);
 if(!t){if(m.innerHTML)m.innerHTML='';return}const l=Math.ceil((t.end-Date.now())/1000);
 if(l<=0){db.timer=null;save();m.innerHTML='';if(l>-3)beep();toast('Відпочинок закінчився, наступний підхід');if(full&&!/^i[wr]$/.test(document.activeElement?.id))draw();return}
 const tx=Math.floor(l/60)+':'+p2(l%60);
 if(full){m.innerHTML='';rg.querySelector('.num').textContent=tx;rg.querySelector('.lab').textContent='Відпочинок';const c=rg.querySelector('.arc');c.removeAttribute('opacity');c.setAttribute('stroke-dashoffset',c.dataset.c*(1-Math.min(1,l/t.all)));$('#rb').hidden=false;return}
 if(!m.innerHTML)m.innerHTML='<div class="row"><span class="num g"></span><button data-a="tm" data-v="15">+15 с</button><button data-a="tm" data-v="0">Досить</button></div>';m.querySelector('.num').textContent=tx}
setInterval(tick,250);

/* ---------- дії ---------- */
const ACT={
 tab({t}){if(t=='now'&&db.active)mini=true;tab=t;S=[];draw();scrollTo(0,0)},back(){S.pop();draw()},hint(){db.hint=1;save();draw()},
 open({i}){push({f:'ex',i})},to({i}){push({f:'to',i})},log({i}){push({f:'log',i})},day({d}){push({f:'day',d})},editd({d}){push({f:'day',d})},
 pick({k}){fq='';fg='';fe='';push({f:'pick',k})},recs({k}){rec.x=null;rec.eq=[];push({f:'rec',k})},swap({k,n}){push({f:'swap',k,n:+n})},
 grp({g}){fg=g;const y=$('.sh .chips,#app .chips')?.scrollLeft||0;if(tab=='now'&&!S.length){tab='ex';fq='';fe='';draw();scrollTo(0,0)}else draw();const c=$('.sh .chips')||$('#app .chips'),p=c?.querySelector('[aria-pressed=true]');if(c){c.scrollLeft=y;const q=p.offsetLeft-c.offsetLeft;if(q<c.scrollLeft||q+p.offsetWidth>c.scrollLeft+c.clientWidth)c.scrollLeft=q-40}},
 re({v}){rec.eq=!v?[]:rec.eq.includes(v)?rec.eq.filter(q=>q!==v):[...rec.eq,v];rec.x=null;draw()},
 eq({v}){fe=v;const q=()=>$('.sh .eq')||$('#app .eq'),y=q().scrollLeft,z=q().previousElementSibling.scrollLeft;draw();q().scrollLeft=y;q().previousElementSibling.scrollLeft=z},
 wo({d}){push({f:'wo',d})},about(){push({f:'about'})},per({v}){pp=v;draw()},min(){mini=true;draw();scrollTo(0,0)},max(){mini=false;draw();scrollTo(0,0)},
 ob({f,v}){ob[f]=v;if(f=='sex')ob.focus=v=='w'?'low':'even';draw()},obd({n}){n=+n;if(ob.days.includes(n))ob.days=ob.days.filter(d=>d!==n);else if(ob.days.length>5)return toast('Лиши хоча б один день на відпочинок');else ob.days=[...ob.days,n].sort();draw()},
 own(){if(!db.prof){if(!ob.sex)return toast('Вибери: чоловік чи жінка');db.prof={name:'',sex:ob.sex,lv:'mid',focus:ob.focus,days:[]}}rec.g=[];rec.eq=[];rec.x=null;tab='plan';S=[{f:'rec',first:1}];save();draw();scrollTo(0,0)},rl({v}){db.prof.lv=v;rec.x=null;save();draw()},done(){S=[];tab='now';draw();scrollTo(0,0)},
 obk(){db.prof={name:'',sex:'',lv:'mid',focus:'even',days:Object.keys(db.plan).filter(k=>db.plan[k].x.length).map(Number)};save();draw();toast('План лишився')},
 obs({v}){const go=()=>{db.prof={name:ob.name.trim(),sex:ob.sex,lv:ob.lv||'mid',focus:ob.focus,days:ob.days};if(v){db.plan=makePlan(db.prof);for(const d in db.over)if(d>=today())delete db.over[d];selD=ob.days[0]}S=[];rec.x=null;toast(v?'План готовий':'Збережено')};if(v&&db.prof&&Object.values(db.plan).some(p=>p.x.length))ask('Замінити щотижневий план новим? Записи тренувань лишаться.','Так, замінити',go);else{go();save();draw();scrollTo(0,0)}},
 prof(){const p=db.prof;ob={st:0,name:p.name,sex:p.sex,lv:p.lv,focus:p.focus,days:p.days?.length?[...p.days]:[1,3,5]};push({f:'prof'})},
 fit({k}){const p=mutP(k);p.x=fit(p.x);save();draw();toast('Тепер '+mins(p.x)+' хв')},wgo({v}){const a=db.active;a.o=Math.min(a.x.length-1,Math.max(0,a.o+ +v));a.c=a.x[a.o].sets.findIndex(s=>!s.ok);save();draw();scrollTo(0,0)},
 start({d}){const p=planOf(d);begin(d,p.n,p.x)},empty({d}){begin(d||today(),'Своє тренування',[])},
 pull({d}){const p=structuredClone(planOf(d));db.over[d]={n:'',x:[]};db.over[today()]=p;begin(today(),p.n,p.x)},
 add({k,i}){if(k=='a'){const a=db.active;a.x.push({...item(i),sets:sets(item(i))});a.o=a.x.length-1;a.c=0;S=[];tab='now'}else{const p=mutP(k);if(!p.x.length&&!p.n)p.n='Тренування';p.x.push(item(i));S.pop();if(S.at(-1)?.f=='ex')S.pop()}save();draw();toast('Додано: '+E[i].n)},
 doswap({k,n,i}){const p=k=='a'?db.active:mutP(k),o=p.x[n],x={...item(i),s:o.s};if(k=='a'){const ok=o.sets.filter(s=>s.ok);if(ok.length){o.sets=ok;x.s=Math.max(1,o.s-ok.length);x.sets=sets(x);p.x.splice(+n+1,0,x);p.o=+n+1}else{x.sets=sets(x);p.x[n]=x;p.o=+n}p.c=0}else p.x[n]=x;S.pop();save();draw()},
 mv({k,n}){const x=mutP(k).x;[x[n-1],x[n]]=[x[n],x[n-1]];save();draw()},rm({k,n}){mutP(k).x.splice(n,1);save();draw()},
 clr({k}){ask(k[0]=='w'?'Прибрати всі вправи з цього дня щотижня?':'Зробити цей день вихідним?','Так, вихідний',()=>{if(k[0]=='w')delete db.plan[k.slice(2)];else db.over[k.slice(2)]={n:'',x:[]}})},
 unov({d}){delete db.over[d];save();draw()},
 move({d}){const v=$('#mvd').value;if(!v||v<today()||v===d)return toast('Вибери іншу дату, не раніше за сьогодні');const go=()=>{db.over[v]=structuredClone(planOf(d));db.over[d]={n:'',x:[]};S=[];toast('Перенесено на '+fd(v))};if(planOf(v).x.length)ask(`На ${fd(v)} вже є тренування. Замінити його?`,'Так, замінити',go);else{go();save();draw()}},
 mon({v}){const[y,m]=calM.split('-').map(Number);calM=iso(new Date(y,m-1+ +v,1,12)).slice(0,7);draw()},wday({n}){selD=+n;draw()},
 rg({g}){rec.g=rec.g.includes(g)?rec.g.filter(x=>x!==g):[...rec.g,g];rec.x=null;draw()},
 rrm({n}){rec.x.splice(n,1);draw()},rsw({n}){const e=E[rec.x[n].id],u=rec.x.map(x=>x.id),o=EX.filter(q=>(q.g===e.g||rec.eq.length&&q.g2===e.g)&&(q.id===e.id||!u.includes(q.id)&&!hard(q.id)&&eqOk(q.id)));rec.x[n]=item(o[(o.indexOf(e)+1)%o.length].id);draw()},
 rgo(){begin(today(),rec.g.join(' + '),rec.x)},
 rput({k}){const p={n:GROUPS.filter(g=>rec.g.includes(g)).join(' + ').slice(0,40),x:structuredClone(rec.x)},go=()=>{if(k[0]=='w'){db.plan[k.slice(2)]=p;selD=+k.slice(2)}else db.over[k.slice(2)]=p;const w=S.find(q=>q.f=='rec'&&q.first);if(w){S=[w];rec.g=[];rec.x=null;toast(WD[k.slice(2)]+': '+p.n);return}S=S.filter(s=>s.f=='day');if(!S.length)tab='plan';toast('Додано в план')};if(getP(k).x.length)ask('У цей день уже є вправи. Замінити їх новим набором?','Так, замінити',go);else{go();save();draw()}},
 wopen({n}){const a=db.active;a.o=+n;a.c=a.x[n].sets.findIndex(s=>!s.ok);save();draw();scrollTo(0,0)},wcur({n}){db.active.c=+n;save();draw()},
 wadd(){const a=db.active,x=a.x[a.o],l=x.sets.at(-1)||{w:x.w||0,r:x.lo};x.sets.push({w:l.w,r:l.r,ok:0});a.c=x.sets.length-1;save();draw()},
 wdels(){const a=db.active,x=a.x[a.o];if(x.sets[a.c].ok)x.sets[a.c].ok=0;else{x.sets.splice(a.c,1);a.c=x.sets.findIndex(s=>!s.ok)}save();draw()},
 wdel({n}){const a=db.active,go=()=>{a.x.splice(n,1);a.o=Math.max(0,Math.min(+n,a.x.length-1));a.c=a.x[a.o]?a.x[a.o].sets.findIndex(s=>!s.ok):0};if(a.x[n].sets.some(s=>s.ok))ask('Прибрати вправу разом із записаними підходами?','Так, прибрати',go);else{go();save();draw()}},
 st({f,v}){const a=db.active,s=a.x[a.o].sets[a.c];s[f]=f=='w'&&v>0&&!s.w&&E[a.x[a.o].id].e=='штанга'?20:num(s[f]+ +v);if(f=='r')s.r=Math.max(1,Math.round(s.r));$(f=='w'?'#iw':'#ir').value=F(s[f]);bar();save()},
 wok(){snd();const a=db.active,x=a.x[a.o],s=x.sets[a.c],was=s.ok;if(!s.r)return toast('Впиши кількість повторів');
  const old=best([...hist(x.id,a.k),{sets:x.sets.filter(q=>q.ok&&q!==s)}]),prev=hist(x.id,a.k).length;s.ok=1;
  if(!was){x.sets.forEach((q,i)=>{if(i>a.c&&!q.ok)q.w=s.w});if(prev&&old&&(s.w>old.w||s.w==old.w&&s.r>old.r))toast('Новий рекорд: '+setT(x.id,s));const t=rt(E[x.id]);const o0=a.o;next();if(a.o!==o0)scrollTo(0,0);if(a.c>=0)db.timer={end:Date.now()+t*1000,all:t};else{db.timer=null;toast('Усі підходи зроблено. Можна завершувати.')}}
  save();draw();tick()},
 fin(){const a=db.active,l=a.x.reduce((n,x)=>n+x.sets.filter(s=>!s.ok).length,0);if(l)ask(`Лишилося ${l} ${plu(l,'підхід','підходи','підходів')}. Завершити й зберегти зроблене?`,'Так, завершити',finish);else finish()},
 cancel(){const a=db.active;ask(a.back?'Скасувати виправлення? Попередній запис залишиться.':'Скасувати тренування? Підходи не збережуться.','Так, скасувати',()=>{if(a.back)db.logs.push(a.back),db.logs.sort((p,q)=>p.d<q.d?-1:1);db.active=null;db.timer=null;S=[]})},
 relog({i}){const l=db.logs.find(q=>q.k===i);db.logs=db.logs.filter(q=>q.k!==i);db.active={k:l.k,d:l.d,n:l.n,m:l.m,t0:Date.now(),o:0,c:0,back:l,x:l.x.map(x=>({...item(x.id),s:x.sets.length,sets:x.sets.map(s=>({...s,ok:1}))}))};save();S=[];tab='now';draw();scrollTo(0,0)},
 dlog({i}){ask('Видалити цей запис назавжди?','Так, видалити',()=>{db.logs=db.logs.filter(l=>l.k!==i);S=S.filter(s=>s.f!='log')})},
 yes(){const s=S.pop();s.fn();save();draw()},
 tm({v}){if(+v)db.timer.end+=v*1000,db.timer.all=Math.max(db.timer.all,(db.timer.end-Date.now())/1000);else db.timer=null;save();tick()},
 async exp(){const n='marked-'+today()+'.json',f=new File([JSON.stringify(db)],n,{type:'application/json'}),ok=()=>{db.bk=today();save();draw()};
  if(navigator.canShare?.({files:[f]})&&/iPhone|iPad|Android/.test(navigator.userAgent)){try{await navigator.share({files:[f]});return ok()}catch(e){if(e.name=='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=n;a.click();ok()}
};
const bar=()=>{const a=db.active,x=a.x[a.o];if($('#bb')?.innerHTML)$('#bb').innerHTML=barbell(x.sets[a.c].w)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const c=document.activeElement;if(c&&c!==b&&c.matches?.('input,textarea'))c.blur();ACT[b.dataset.a](b.dataset)});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.c=='q'){fq=t.value;(t.closest('.sh')||document).querySelector('#ls').innerHTML=list(t.dataset.k)}
 if(t.dataset.c=='w'||t.dataset.c=='r'){const a=db.active,s=a.x[a.o].sets[a.c];s[t.dataset.c]=t.dataset.c=='w'?num(t.value):Math.round(num(t.value));bar();save()}});
document.addEventListener('focusin',e=>{if(/^i[wr]$/.test(e.target.id))e.target.select()});
document.addEventListener('change',async e=>{const t=e.target,{c,k,n,f,i}=t.dataset;
 if(c=='on')ob.name=t.value;
 if(c=='pn'){mutP(k).n=t.value.trim()||'Тренування';save()}
 if(c=='pf'){const x=mutP(k).x[n];let v=num(t.value);if(f!='w')v=Math.max(1,Math.round(v));if(f=='s')v=Math.min(12,v);x[f]=v;if(x.lo>x.hi)f=='lo'?x.hi=v:x.lo=v;save();const M=t.closest('.st').querySelector('#ml');if(M)M.innerHTML=tmL(k);for(const q of['s','lo','hi','w'])(t.closest('.f').querySelector(`[data-f=${q}]`)).value=q=='w'&&!x.w?'':F(x[q])}
 if(c=='rl')ACT.rl({v:t.value});
 if(c=='pe'){pe=t.value;draw()}
 if(c=='note'){db.note[i]=t.value.trim();save()}
 if(c=='vid'){const v=t.value.trim();if(v&&!/^https:\/\/[^\s]+$/.test(v))return toast('Посилання має починатися з https://');if(v)db.vid[i]=v;else delete db.vid[i];save();draw()}
 if(c=='imp'&&t.files[0]){let o;try{o=JSON.parse(await t.files[0].text())}catch{}
  if(!o||o.v!==1||!Array.isArray(o.logs)||!o.plan||!okData(o))return toast('Це не схоже на копію з цієї програми');
  ask(`У копії ${o.logs.length} ${plu(o.logs.length,'тренування','тренування','тренувань')}. Замінити нею всі записи на цьому телефоні?`,'Так, відновити',()=>{db={...fresh(),...o};roll();toast('Записи відновлено')})}});
/* перевірка копії: лише відомі вправи й числа */
function okData(o){try{const X=(x,s)=>{x=x.filter(i=>E[i.id]);for(const i of x){for(const f of['s','lo','hi','w'])if(f in i)i[f]=num(i[f]);if(i.sets)i.sets=i.sets.map(q=>({w:num(q.w),r:num(q.r),ok:q.ok?1:0}))}return x},dt=/^\d{4}-\d\d-\d\d$/;
 for(const g of['plan','over'])for(const k in o[g]||{}){if(!(g=='plan'?/^[1-7]$/:dt).test(k))delete o[g][k];else o[g][k]={n:String(o[g][k].n||''),x:X(o[g][k].x)}}
 o.logs=o.logs.filter(l=>dt.test(l.d)).map(l=>({k:String(l.k).replace(/\W/g,''),d:l.d,n:String(l.n||''),m:num(l.m),x:X(l.x).map(x=>({id:x.id,sets:x.sets.map(({w,r})=>({w,r}))}))}));o.body=(o.body||[]).filter(b=>dt.test(b.d)).map(b=>({d:b.d,w:num(b.w)}));
 o.active=null;o.timer=null;const P=o.prof;o.prof=P&&LEVEL[P.lv]&&FOC[P.focus]?{name:String(P.name||'').slice(0,30),sex:SEX[P.sex]?P.sex:'',lv:P.lv,focus:P.focus,days:(P.days||[]).map(Number).filter(d=>d>0&&d<8)}:{name:'',sex:'',lv:'mid',focus:'even',days:[1,3,5]};if(!dt.test(o.start))o.start=today();if(o.seen&&!dt.test(o.seen))o.seen=today();if(o.bk&&!dt.test(o.bk))o.bk=null;for(const k in o.vid||{})if(!/^https:\/\/\S+$/.test(o.vid[k]))delete o.vid[k];return true}catch{return false}}
document.addEventListener('submit',e=>{e.preventDefault();const v=num($('#bw').value,400);if(v<20)return toast('Впиши вагу в кілограмах');db.body=db.body.filter(b=>b.d!==today());db.body.push({d:today(),w:v});save();draw();toast('Вагу записано')});
window.addEventListener('photos',()=>draw());

/* запам'ятовує, що було заплановано в минулі дні, щоб зміни плану не міняли історію */
function roll(){const t=today();db.miss=db.miss||{};for(let d=db.seen||db.start,i=0;d<t&&i<400;d=addD(d,1),i++)if(planOf(d).x.length)db.miss[d]=1;db.seen=t;save()}
roll();draw();wake();
let lastDay=today();setInterval(()=>{if(today()!==lastDay){lastDay=today();roll();if(!S.length)draw()}},60000);
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
