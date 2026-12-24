'use strict';
{
const $=i=>document.getElementById(i), MAX=9999999999;
const OUT=['식비','카페·간식','교통','생활용품','주거·통신','의료','쇼핑','문화·여가','경조사','기타'], PAY=['신용카드','체크카드','간편결제','현금','계좌이체'], IN=['월급','부수입','용돈','정산·환급','투자수익','기타'], SAVE=['투자','ISA','청년도약','주택청약','예·적금','연금','비상금','기타 저축'];
const ty=t=>t==='in'||t==='save'?t:'out', TY={out:'지출',in:'수입',save:'저축'}, KL=()=>({in:IN,save:SAVE});
const SUB={'식비':['외식','배달','장보기','편의점','술'],'카페·간식':['커피','빵·디저트','간식'],'교통':['대중교통','택시','유류비','주차·통행료','기차·항공','차량 관리'],'생활용품':['생필품','화장품','세탁','가구·가전'],'주거·통신':['월세·이자','관리비','전기·가스·수도','휴대폰·인터넷'],'의료':['병원','약국','치과','영양제'],'쇼핑':['옷·신발','온라인쇼핑','전자기기','미용'],'문화·여가':['구독료','영화·공연','운동','여행','취미','책'],'경조사':['축의금','부의금','선물','가족 용돈'],'기타':['보험','세금·수수료','교육','반려동물']};
const p2=n=>String(n).padStart(2,'0'), iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()), today=()=>iso(new Date());
const shift=(ym,k)=>{const[y,m]=ym.split('-').map(Number);return iso(new Date(y,m-1+k,1)).slice(0,7)};
const days=ym=>{const[y,m]=ym.split('-').map(Number);return new Date(y,m,0).getDate()};
const won=n=>n.toLocaleString('ko-KR')+'원';
const trim=n=>String(+n.toFixed(1));
const short=n=>n>=1e8?trim(n/1e8)+'억':n>=1e5?Math.round(n/1e4).toLocaleString('ko-KR')+'만':n>=1e4?trim(n/1e4)+'만':n>=1e3?trim(n/1e3)+'천':String(n);
const num=s=>Math.min(MAX,Number(String(s).replace(/\D/g,'').slice(0,12))||0), fmt=n=>n?n.toLocaleString('ko-KR'):'';
const el=(t,p={},...k)=>{const e=document.createElement(t);for(const[a,v]of Object.entries(p))a in e?e[a]=v:e.setAttribute(a,v);e.append(...k.filter(x=>x!=null&&x!==false));return e};
// 카테고리 아이콘: 그림 값은 모두 코드에 적힌 상수이고, 사용자가 만든 카테고리는 첫 글자를 글자로 보여준다.
const IC={'식비':['#b8653f','M7 3v7a2.5 2.5 0 0 0 5 0V3M9.5 12.5V21M17.5 21V3c-2.2 1-3.3 3.6-3.3 6.8 0 2.1 1 3.2 3.3 3.2'],'카페·간식':['#8a6a4c','M5 9h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 10.5h1.3a2.5 2.5 0 0 1 0 5H17M9 3v2.5M13 3v2.5'],'교통':['#3f6db3','M6 4h12a2 2 0 0 1 2 2v11H4V6a2 2 0 0 1 2-2zM4 11.5h16M7.5 17v2.8M16.5 17v2.8M8 14.3h.01M16 14.3h.01'],'생활용품':['#36857c','M9.5 3h5M10 3v4L7.6 9.8A3 3 0 0 0 7 11.6V19a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-7.4a3 3 0 0 0-.6-1.8L14 7V3M7 14h10'],'주거·통신':['#6a669f','M4 11l8-7 8 7v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM10 21v-6h4v6'],'의료':['#b05560','M12 8v8M8 12h8M6 4h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z'],'쇼핑':['#9a5b86','M6 8h12l1 12H5zM9 11V7a3 3 0 0 1 6 0v4'],'문화·여가':['#98752f','M4 7h16v3.2a1.8 1.8 0 0 0 0 3.6V17H4v-3.2a1.8 1.8 0 0 0 0-3.6zM10.3 9.8l3.8 2.2-3.8 2.2z'],'경조사':['#55815a','M4 9h16v4H4zM6 13h12v7H6zM12 9v11M12 9C9 9 7.5 7.9 7.5 6.4 7.5 4 11 4 12 9zM12 9c3 0 4.5-1.1 4.5-2.6C16.5 4 13 4 12 9z'],'데이트':['#b0587a','M12 20C6 15.800 3.500 12.600 3.500 9.200A4.400 4.400 0 0 1 12 7.600a4.400 4.400 0 0 1 8.500 1.600c0 3.400-2.500 6.600-8.500 10.800z'],'기타':['#697586','M6 12h.01M12 12h.01M18 12h.01']};
const UI={inc:['#3f6db3','M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14'],card:['#6a669f','M5 5.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zM3 10h18M7 15h3'],bank:['#3f6db3','M4 10l8-5.5 8 5.5zM6 10v7M10 10v7M14 10v7M18 10v7M4 20h16'],cash:['#55815a','M3 7h18v10H3zM12 14.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8M6.5 12h.01M17.5 12h.01'],save:['#36857c','M12 21v-8M12 13c0-4.2-3-6.5-7.5-6.5 0 4.300 3 6.500 7.500 6.500zM12 15.500c0-4.200 3-6.500 7.500-6.500 0 4.200-3 6.500-7.500 6.500z'],goal:['#9a5b86','M6 21V4M6 5h11l-2.5 4L17 13H6'],bill:['#2b4c86','M5 6h14v14H5zM5 10.5h14M9 3.5V8M15 3.5V8M9 15l2 2 4-4'],paste:['#2b4c86','M9 5H6v16h12V5h-3M9 3h6v4H9zM9 12h6M9 16h4']};
const NS='http://www.w3.org/2000/svg', se=(t,a,...k)=>{const e=document.createElementNS(NS,t);for(const[n,v]of Object.entries(a))e.setAttribute(n,v);e.append(...k);return e};
const COL=['#3f6db3','#9a5b86','#36857c','#98752f','#6a669f','#55815a','#b8653f'], hue=c=>IC[c]?.[0]||COL[[...c].reduce((a,x)=>a+x.codePointAt(0),0)%COL.length];
const tile=(col,d,t)=>{const s=el('span',{className:'ic','aria-hidden':'true'},d?se('svg',{viewBox:'0 0 24 24'},se('path',{d})):t);s.style.setProperty('--c','light-dark('+col+',color-mix(in srgb,'+col+' 62%,#fff))');return s};
const ico=k=>tile(...UI[k]), cico=(c,type)=>type==='in'?ico('inc'):type==='save'?ico('save'):IC[c]?tile(...IC[c]):tile(hue(c),'',[...c][0]||'?');
const pico=v=>/현금/.test(v)?ico('cash'):/계좌/.test(v)?ico('bank'):ico('card');
const sum=a=>a.reduce((s,e)=>s+e.amount,0);
const validDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&!isNaN(new Date(s+'T00:00:00'))&&iso(new Date(s+'T00:00:00'))===s;

let ym=today().slice(0,7), tab='book', day=null, E=[], S=clean({}), setOK=false, edit=null, form={type:'out',cat:''};
let B=[], bOK=false, offB=null, fromB='', d2=null, draft='';
let db=null, base=null, mem=null, off=null, timer=0, dl=null, tick=0, busy=false;

// 저장소에서 읽은 값도 외부 입력으로 보고 형식을 검사한다.
function clean(d){const o=d&&typeof d==='object'?d:{};const L=(a,f)=>Array.isArray(a)?a.filter(f):[];
  const cats=L(o.cats,c=>typeof c==='string'&&c&&c.length<=12).slice(0,40);
  const lim=new Map(L(o.limits,x=>x&&typeof x.cat==='string'&&Number.isFinite(x.amount)&&x.amount>0).map(x=>[x.cat,x.amount]));
  const id=x=>x&&/^[\w-]{1,60}$/.test(x.id)&&typeof x.name==='string',dom=n=>Number.isInteger(n)&&n>=1&&n<=31,fin=Number.isFinite,pay=r=>({...r,pay:PAY.includes(r.pay)?r.pay:'계좌이체',card:typeof r.card==='string'?r.card:'',sub:typeof r.sub==='string'?r.sub.slice(0,12):''});
  return{subs:new Map(L(o.subs,x=>x&&typeof x.cat==='string'&&Array.isArray(x.list)).map(x=>[x.cat,x.list.filter(n=>typeof n==='string'&&n&&n.length<=12).slice(0,20)])),
    cards:L(o.cards,c=>id(c)&&(c.kind==='check'||c.kind==='credit'&&dom(c.payDay)&&dom(c.close))),
    accts:L(o.accts,a=>id(a)&&fin(a.amount)&&validDate(a.date)&&fin(a.at)),main:typeof o.main==='string'?o.main:'',
    goals:L(o.goals,g=>id(g)&&fin(g.target)&&g.target>0&&fin(g.saved)),
    quick:L(o.quick,q=>id(q)&&fin(q.amount)&&q.amount>0&&typeof q.cat==='string').map(q=>({...pay(q),type:ty(q.type)})),
    budget:Number.isFinite(o.budget)&&o.budget>0?o.budget:0,cats:cats.length?cats:[...OUT],lim,
    rec:L(o.rec,r=>r&&/^[\w-]{1,60}$/.test(r.id)&&typeof r.name==='string'&&Number.isFinite(r.amount)&&r.day>=1&&r.day<=31&&typeof r.cat==='string').map(r=>({...pay(r),type:ty(r.type)})),
    done:L(o.done,x=>typeof x==='string')}}
function entry(id,d){return d&&validDate(d.date)&&Number.isFinite(d.amount)&&d.amount>0?{id,date:d.date,type:ty(d.type),amount:d.amount,cat:String(d.cat||'기타'),pay:String(d.pay||''),memo:String(d.memo||''),at:Number(d.at)||0,card:typeof d.card==='string'?d.card:'',inst:inst(d.inst),sub:typeof d.sub==='string'?d.sub.slice(0,12):''}:null}
function inst(i){return i&&/^[\w-]{1,60}$/.test(i.g)&&Number.isInteger(i.n)&&i.n>1&&i.n<=36&&Number.isInteger(i.k)&&i.k>=0&&i.k<i.n&&Number.isFinite(i.total)&&validDate(i.d)?{g:i.g,k:i.k,n:i.n,total:i.total,d:i.d}:null}

// 결제 수단: 등록한 카드는 'c:카드ID', 나머지는 이름 그대로 쓴다.
const subsOf=c=>S.subs.get(c)||SUB[c]||[], SEP='\u001f';
const catName=e=>e.cat+(e.sub?' > '+e.sub:''), catV=e=>e.cat+(e.sub?SEP+e.sub:''), fromCatV=v=>{const[cat,sub='']=v.split(SEP);return{cat,sub}};
const catOpts=keep=>{const L=S.cats.flatMap(c=>[[c,c],...subsOf(c).map(b=>[c+SEP+b,c+' > '+b])]);if(keep?.cat&&!L.some(x=>x[0]===catV(keep)))L.push([catV(keep),catName(keep)]);return L};
const card=i=>S.cards.find(c=>c.id===i), live=k=>S.cards.filter(c=>!c.off&&(!k||c.kind===k));
const toPV=e=>e.card&&card(e.card)?'c:'+e.card:e.pay;
const fromPV=v=>{const c=v.startsWith('c:')&&card(v.slice(2));return c?{pay:c.kind==='credit'?'신용카드':'체크카드',card:c.id}:{pay:v,card:''}};
const payName=e=>card(e.card)?.name||(e.pay==='카드'?'카드(구분 전)':e.pay);
const payOpts=()=>[...live().map(c=>['c:'+c.id,c.name+(c.kind==='credit'?' (신용)':' (체크)')]),...PAY.filter(x=>!(x==='신용카드'&&live('credit').length)&&!(x==='체크카드'&&live('check').length)).map(x=>[x,x])];
const opts=(sel,L,v)=>{sel.replaceChildren(...L.map(([a,b])=>el('option',{value:a},b)));sel.value=v!=null&&L.some(x=>x[0]===v)?v:L[0]?.[0]??''};

// 한 번의 구매(P)를 저장할 문서들로 바꾼다. 할부는 달마다 한 건씩 나눈다.
const later=(d,k)=>{const m=shift(d.slice(0,7),k);return m+'-'+p2(Math.min(+d.slice(8),days(m)))};
function expand(P){const c={type:P.type,cat:P.cat,pay:P.pay,memo:P.memo,at:P.at,...(P.card?{card:P.card}:{}),...(P.sub&&P.type==='out'?{sub:P.sub}:{})};
  if(P.n<2)return[[P.g,{...c,date:P.date,amount:P.amount}]];const x=Math.floor(P.amount/P.n);
  return Array.from({length:P.n},(_,k)=>['i-'+P.g+'-'+k,{...c,date:later(P.date,k),amount:k?x:P.amount-x*(P.n-1),inst:{g:P.g,k,n:P.n,total:P.amount,d:P.date}}])}
const toP=e=>({g:e.inst?.g||e.id,n:e.inst?.n||1,date:e.inst?.d||e.date,amount:e.inst?.total||e.amount,type:e.type,cat:e.cat,sub:e.sub,pay:e.pay,card:e.card,memo:e.memo,at:e.at});
const batch=async(L,f)=>{for(let i=0;i<L.length;i+=5)await Promise.all(L.slice(i,i+5).map(f))};
async function putP(P,old){const N=expand(P),k=new Set(N.map(x=>x[0]));await batch(N,([i,d])=>put(i,d));if(old)await batch(expand(old).filter(x=>!k.has(x[0])),([i])=>drop(i))}
const dropP=P=>batch(expand(P),([i])=>drop(i));

// 카드값: 이용 기간 마감일 다음에 처음 오는 결제일에 나간다.
function bills(){const M=new Map();for(const e of B){const c=e.type==='out'&&card(e.card);if(!c||c.kind!=='credit')continue;
    const d=e.inst?.d||e.date,m0=d.slice(0,7),end=m=>m+'-'+p2(Math.min(c.close,days(m)));
    const m=shift(m0,(d>end(m0)?1:0)+(e.inst?.k||0)),close=end(m),same=m+'-'+p2(Math.min(c.payDay,days(m))),nx=shift(m,1),pay=same>close?same:nx+'-'+p2(Math.min(c.payDay,days(nx)));
    const pv=new Date(end(shift(m,-1))+'T00:00:00');pv.setDate(pv.getDate()+1);
    const k=c.id+pay,b=M.get(k)||{card:c,pay,close,from:iso(pv),amount:0};b.amount+=e.amount;M.set(k,b)}
  return[...M.values()].sort((a,b)=>a.pay<b.pay?-1:a.pay>b.pay?1:0)}
const mainId=()=>(S.accts.find(a=>a.id===S.main)||S.accts.find(a=>a.kind!=='cash'&&a.kind!=='save'))?.id;
const cardAcct=c=>S.accts.some(a=>a.id===c?.acct)?c.acct:mainId();
function acctOf(e){return e.type!=='out'?mainId():e.pay==='현금'?S.accts.find(a=>a.kind==='cash')?.id:e.pay==='신용카드'||e.pay==='카드'?null:e.pay==='체크카드'?cardAcct(card(e.card)):mainId()}
// 잔액을 맞춘 시점 뒤의 기록만 더하고 뺀다.
function balances(bl){const T=today(),R=new Map(S.accts.map(a=>[a.id,a.amount])),A=new Map(S.accts.map(a=>[a.id,a]));
  for(const e of B){const a=e.date<=T&&A.get(acctOf(e));if(a&&(e.date>a.date||e.date===a.date&&e.at>a.at))R.set(a.id,R.get(a.id)+(e.type==='in'?e.amount:-e.amount));
    if(e.type==='save'&&e.date<=T)for(const v of S.accts)if(v.kind==='save'&&v.link===e.cat&&(e.date>v.date||e.date===v.date&&e.at>v.at)){R.set(v.id,R.get(v.id)+e.amount);break}}
  for(const b of bl){const a=b.pay<=T&&A.get(cardAcct(b.card));if(a&&b.pay>a.date)R.set(a.id,R.get(a.id)-b.amount)}return R}
const md=d=>+d.slice(5,7)+'월 '+ +d.slice(8)+'일';

const col=()=>db.collection(base+'/lists/entries');
const retry=async f=>{try{return await f()}catch(e){if(e?.code!=='unavailable')throw e;await new Promise(r=>setTimeout(r,500+Math.random()*700));return f()}};
const why=e=>e?.code==='quota_exceeded'?'저장 공간이 가득 찼어요. 오래된 기록을 지워 주세요.':'저장하지 못했어요. 앱을 닫았다가 다시 열어 주세요.';
async function put(id,d){await ready;if(mem){mem.set(id,d);watch()}else await retry(()=>col().doc(id).set(d))}
async function drop(id){await ready;if(mem){mem.delete(id);watch()}else await retry(()=>col().doc(id).delete())}
let chain=Promise.resolve();
const pack=()=>({budget:S.budget,cats:[...S.cats],limits:[...S.lim].map(([cat,amount])=>({cat,amount})),rec:S.rec,done:S.done.slice(-400),cards:S.cards,accts:S.accts,main:S.main,goals:S.goals,quick:S.quick,subs:[...S.subs].map(([cat,list])=>({cat,list}))});
function saveSet(ch){S={...S,...ch};draw();
  const d=pack();
  if(mem)return Promise.resolve();
  const p=chain.then(()=>retry(()=>db.doc(base+'/settings').set(d)));chain=p.catch(()=>{});return p.catch(e=>{toast(why(e));throw e})}
const quiet=p=>p.catch(()=>{}); // 실패 안내는 saveSet에서 이미 화면에 띄운다.

function note(t){$('note').hidden=!t;$('note').textContent=t||''}
function wait(){clearTimeout(timer);timer=setTimeout(()=>note('아직 불러오지 못했어요. 앱을 닫았다가 다시 열어 주세요.'),10000)}
function watch(){const from=shift(ym,-5)+'-01',to=ym+'-31';
  if(mem){E=[...mem].map(([i,d])=>entry(i,d)).filter(e=>e&&e.date>=from&&e.date<=to);B=[...mem].map(([i,d])=>entry(i,d)).filter(Boolean);bOK=true;draw();return}
  if(!db)return;
  off?.();const my=++tick;wait();
  off=col().where('date','>=',from).where('date','<=',to).onSnapshot(s=>{if(my!==tick)return;
    E=s.docs.map(d=>entry(d.id,d.data())).filter(Boolean);
    if(!s.metadata.fromCache){clearTimeout(timer);note('')}draw()},
    ()=>{clearTimeout(timer);note('기록을 불러오지 못했어요. 페이지를 닫았다가 다시 열어 주세요.')})}

// 카드값과 잔액 계산용: 보고 있는 달과 상관없이 최근 기록을 따로 구독한다.
function watchB(){if(!db)return;const c=today().slice(0,7),m=S.accts.map(a=>a.date.slice(0,7)).concat(c).sort()[0],f=shift(m,-3)+'-01';if(f===fromB)return;fromB=f;offB?.();
  offB=col().where('date','>=',f).where('date','<=',shift(c,3)+'-31').onSnapshot(s=>{if(fromB!==f)return;B=s.docs.map(d=>entry(d.id,d.data())).filter(Boolean);bOK=true;draw()},()=>note('카드값과 잔액을 계산하지 못했어요. 페이지를 닫았다가 다시 열어 주세요.'))}

const ready=(async()=>{const use=window.claude?.use;
  const[d,u,w]=use?await Promise.all(['db','user','downloads'].map(n=>use(n).catch(()=>null))):[];
  const id=u?await u.id():null;
  if(!d||!id){mem=new Map();setOK=true;$('priv').textContent='지금은 이 기기에 저장할 수 없는 상태예요.';note('이 기기에 저장할 수 없어 창을 닫으면 사라져요. 개인정보 보호 브라우징을 끄거나 저장 공간을 확인해 주세요.');return}
  db=d;base='data/users/'+id;dl=w;$('csv').hidden=$('bku').hidden=!w;$('rst').hidden=false;
  db.doc(base+'/settings').onSnapshot(s=>{if(s.metadata.hasPendingWrites)return;S=clean(s.data());if(!s.metadata.fromCache)setOK=true;watchB();draw()},()=>{setOK=false;draw()})
})();

function hero(){const as=tab==='asset';$('prev').hidden=$('next').hidden=as||tab==='set';$('hero').hidden=tab==='stat'||tab==='set';$('find').hidden=tab!=='stat';if(as)return assetHero();if(tab==='set'){$('ymT').textContent='설정';$('now').hidden=true;return}const cur=today().slice(0,7),M=E.filter(e=>e.date.startsWith(ym)),o=sum(M.filter(e=>e.type==='out')),i=sum(M.filter(e=>e.type==='in')),sv=sum(M.filter(e=>e.type==='save')),b=S.budget,n=days(ym),dn=+today().slice(8);
  const[y,m]=ym.split('-');$('ymT').textContent=y+'년 '+(+m)+'월';$('now').hidden=ym===cur;if(tab==='stat'&&yr){$('ymT').textContent=y+'년';$('now').hidden=y===cur.slice(0,4)}
  $('sOut').textContent=won(o);$('sIn').textContent=won(i);$('sSav').textContent=won(sv);$('sNet').textContent=won(i-o-sv);
  $('setb').hidden=!!b;$('bar').hidden=!b;
  if(!b){$('heroL').textContent='쓴 돈';$('heroN').textContent=won(o);$('heroS').textContent='예산을 정하면 남은 돈을 보여 드려요.';return}
  const r=b-o;$('heroL').textContent=r<0?'예산을 넘긴 돈':'남은 예산';$('heroN').textContent=won(Math.abs(r));
  const left=n-dn+1;$('heroS').textContent='예산 '+won(b)+(ym===cur&&r>0?', 남은 '+left+'일 동안 하루 '+won(Math.floor(r/left))+'씩 쓸 수 있어요':'');
  $('barI').style.width=Math.min(100,o/b*100)+'%';
  const t=(dn-.5)/n*100,sh=ym===cur;$('barT').hidden=$('barL').hidden=!sh;$('barT').style.left=t+'%';$('barL').style.left=Math.min(96,Math.max(4,t))+'%'}

function calendar(){const[y,m]=ym.split('-').map(Number),pad=new Date(y,m-1,1).getDay(),o=new Map(),inn=new Set();
  for(const e of E)if(e.date.startsWith(ym)){if(e.type==='out')o.set(e.date,(o.get(e.date)||0)+e.amount);else if(e.type==='in')inn.add(e.date)}
  const mx=Math.max(1,...o.values()),T=today(),last=ym===T.slice(0,7)?+T.slice(8):ym<T.slice(0,7)?days(ym):0;let z=0;for(let k=1;k<=last;k++)if(!o.has(ym+'-'+p2(k)))z++;
  $('nz').hidden=!o.size||!last;$('nz').textContent='무지출 '+z+'일'+(ym===T.slice(0,7)?', 오늘까지 '+last+'일 중':', '+last+'일 중');
  $('cal').replaceChildren(...Array.from({length:pad},()=>el('span')),...Array.from({length:days(ym)},(_,k)=>{const d=ym+'-'+p2(k+1),v=o.get(d)||0;
    return el('button',{type:'button',className:'n','aria-pressed':String(day===d),'aria-label':(k+1)+'일 지출 '+won(v)+(inn.has(d)?', 수입 있음':''),style:'--h:'+(v?12+Math.sqrt(v/mx)*50:0)+'%',onclick(){day=day===d?null:d;$('q').value='';draw()}},
      el('span',{className:d===T?'td':''},String(k+1)),v?el('small',{},short(v)):null,inn.has(d)?el('span',{className:'inc'}):null)}))}

const DW='일월화수목금토';
function list(){const q=$('q').value.trim().toLowerCase();
  const A=E.filter(e=>q?(e.memo+' '+catName(e)+' '+e.pay+' '+payName(e)).toLowerCase().includes(q):day?e.date===day:e.date.startsWith(ym)).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:b.at-a.at);
  $('all').hidden=!day||!!q;$('lt').textContent=q?'검색 결과 '+A.length+'건':day?+day.slice(5,7)+'월 '+ +day.slice(8)+'일':'전체 내역';
  if(!A.length){$('list').replaceChildren(el('div',{className:'empty'},el('h2',{},q?'찾는 내역이 없어요':day?'이날은 기록이 없어요':'아직 기록이 없어요'),el('p',{className:'mut'},q?'다른 낱말로 검색해 보세요.':'금액과 카테고리만 고르면 돼요.'),q?null:el('button',{type:'button',className:'pri',onclick:()=>open()},day?'이날 기록하기':'첫 기록 남기기')));return}
  const out=[];let last='';
  for(const e of A){if(e.date!==last){last=e.date;const d=new Date(e.date+'T00:00:00'),D=A.filter(x=>x.date===last&&x.type==='out');out.push(el('div',{className:'day'},el('span',{},(q?d.getFullYear()+'년 ':'')+(d.getMonth()+1)+'월 '+d.getDate()+'일 '+DW[d.getDay()]+'요일'),D.length?el('span',{className:'n'},won(sum(D))):null))}
    out.push(el('button',{type:'button',className:'row',onclick:()=>open(e)},cico(e.cat,e.type),el('span',{},el('b',{},e.memo||e.sub||e.cat),el('small',{},[e.memo||e.sub?catName(e):'',e.type==='out'?payName(e):TY[e.type],e.inst?'할부 '+(e.inst.k+1)+'/'+e.inst.n:''].filter(Boolean).join(', '))),el('span',{className:'n '+e.type},(e.type==='in'?'+':'')+won(e.amount))))}
  $('list').replaceChildren(...out)}

const SO=new Map();
function donut(R,t){let a=0;const g=R.filter(x=>x[1]).map(([c,v])=>{const w=v/t*100,p=se('circle',{cx:60,cy:60,r:48,pathLength:100,'stroke-width':17,'stroke-dasharray':Math.max(.4,w-(w<99?.8:0))+' 100','stroke-dashoffset':-a});p.style.stroke='light-dark('+hue(c)+',color-mix(in srgb,'+hue(c)+' 75%,#fff))';a+=w;return p});
  return el('div',{className:'do',role:'img','aria-label':'카테고리별 지출 비중, 가장 큰 것은 '+R[0][0]+' '+Math.round(R[0][1]/t*100)+'%'},se('svg',{viewBox:'0 0 120 120'},...g),el('div',{},R[0][0]+' '+Math.round(R[0][1]/t*100)+'%',el('b',{className:'n'},won(t))))}
function catRows(box0,M,t,lim){
  const g=new Map();for(const e of M)g.set(e.cat,(g.get(e.cat)||0)+e.amount);
  for(const c of lim.keys())if(!g.has(c)&&S.cats.includes(c))g.set(c,0);
  const R=[...g].sort((a,b)=>b[1]-a[1]);
  box0.replaceChildren(...(t?[donut(R,t)]:[]),...(R.length?R.map(([c,v],ci)=>{const l=lim.get(c),ov=l&&v>l,box=el('div',{className:'hb'+(ov?' ov':''),style:'--c:'+hue(c)},cico(c),el('span',{},c),el('span',{className:'n'},won(v)),el('div',{className:'tr'},el('i',{style:'width:'+Math.min(100,l?v/l*100:v/t*100)+'%'})),el('small',{},l?(ov?'한도 '+won(l)+'에서 '+won(v-l)+' 넘었어요':'한도 '+won(l)+' 중 '+Math.round(v/l*100)+'%'):'전체 지출의 '+Math.round(v/t*100)+'%'));
    const m=new Map();for(const e of M)if(e.cat===c)m.set(e.sub,(m.get(e.sub)||0)+e.amount);if(![...m.keys()].some(Boolean))return box;
    return el('details',{className:'sd',open:SO.has(c)?SO.get(c):ci===0,ontoggle(ev){SO.set(c,ev.target.open)}},el('summary',{'aria-label':c+' 세부 항목 보기'},box),el('div',{className:'sb'},...[...m].sort((a,b)=>b[1]-a[1]).map(([k,x])=>el('div',{className:'sr'},el('span',{},k||'나누지 않음'),el('span',{className:'mut'},Math.round(x/v*100)+'%'),el('span',{className:'n'},won(x))))))}):[el('p',{className:'mut',style:'padding:20px 0'},'아직 지출이 없어요.')]));}
let yr=false,Y=[],offY=null,yKey='',yOK=false;
function watchY(){const k=ym.slice(0,4);if(mem){Y=[...mem].map(([i,d])=>entry(i,d)).filter(e=>e&&e.date.startsWith(k));yOK=true;return}if(!db||k===yKey)return;yKey=k;Y=[];yOK=false;offY?.();
  offY=col().where('date','>=',k+'-01-01').where('date','<=',k+'-12-31').onSnapshot(s=>{if(yKey!==k)return;Y=s.docs.map(d=>entry(d.id,d.data())).filter(Boolean);yOK=true;if(tab==='stat'&&yr)draw()},()=>note('연간 기록을 불러오지 못했어요. 페이지를 닫았다가 다시 열어 주세요.'))}
const sh=n=>n<0?'-'+short(-n):short(n);
function year(){watchY();const k=ym.slice(0,4),T=t=>Y.filter(e=>e.type===t),O=T('out'),I=T('in'),V=T('save'),o=sum(O),i=sum(I),v=sum(V);
  $('find').textContent=!yOK?'한 해 기록을 모으는 중이에요.':!Y.length?k+'년 기록이 아직 없어요.':v?'쓰고 모은 돈의 '+Math.round(v/(o+v)*100)+'%를 저축했어요.':k+'년에 '+won(o)+'을 썼어요.';
  $('yF').replaceChildren(...[['지출',o],['수입',i],['저축',v],['남은 돈',i-o-v]].map(([l,n])=>el('div',{},l,el('b',{className:'n'},won(n)))));
  const by=(L,m)=>sum(L.filter(e=>e.date.slice(5,7)===m)),R=Array.from({length:12},(_,x)=>{const m=p2(x+1),a=by(O,m),b=by(I,m),c=by(V,m);return{m,a,b,c,d:b-a-c}}),mx=Math.max(1,...R.map(r=>r.a+r.c));
  $('yB').replaceChildren(...R.map(r=>el('div',{title:+r.m+'월'},el('i',{className:'sv',style:'height:'+r.c/mx*130+'px'}),el('i',{style:'height:'+r.a/mx*130+'px'}),el('span',{},String(+r.m)))));
  $('yT').replaceChildren(el('div',{className:'yr hd'},...['월','수입','지출','저축','남은 돈'].map(x=>el('span',{},x))),...R.filter(r=>r.a||r.b||r.c).map(r=>el('button',{type:'button',className:'yr n','aria-label':+r.m+'월 보기, 수입 '+won(r.b)+', 지출 '+won(r.a)+', 저축 '+won(r.c),onclick(){yr=false;go(k+'-'+r.m);scrollTo(0,0)}},...[+r.m+'월',sh(r.b),sh(r.a),sh(r.c),sh(r.d)].map((x,n)=>el('span',{className:n===4&&r.d<0?'neg':''},x)))));
  catRows($('yC'),O,o,new Map());
  const rows=(L,t,type)=>{const g=new Map();for(const e of L)g.set(e.cat,(g.get(e.cat)||0)+e.amount);const tot=sum(L);return g.size?[...g].sort((a,b)=>b[1]-a[1]).map(([c,x])=>el('div',{className:'hb',style:'--c:'+UI[type][0]},ico(type),el('span',{},c),el('span',{className:'n'},won(x)),el('div',{className:'tr'},el('i',{style:'width:'+x/tot*100+'%'})),el('small',{},'전체 '+t+'의 '+Math.round(x/tot*100)+'%'))):[none('아직 '+t+' 기록이 없어요.')]};
  $('yS').replaceChildren(...rows(V,'저축','save'));$('yI').replaceChildren(...rows(I,'수입','inc'))}
function stat(){$('yM').hidden=yr;$('yY').hidden=!yr;$('yr').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.y==='1')===yr)));if(yr)return year();const O=E.filter(e=>e.type==='out'),M=O.filter(e=>e.date.startsWith(ym)),t=sum(M),pm=shift(ym,-1),cur=ym===today().slice(0,7),dn=today().slice(8);
  const P=O.filter(e=>e.date.startsWith(pm)&&(!cur||e.date.slice(8)<=dn)),C=cur?sum(M.filter(e=>e.date.slice(8)<=dn)):t,pt=sum(P),df=C-pt;
  $('find').textContent=!t?'이달 지출을 적으면 여기서 흐름을 볼 수 있어요.':!pt?'이달에 '+won(t)+'을 썼어요.':df===0?'지난달'+(cur?' 이맘때':'')+'와 똑같이 썼어요.':'지난달'+(cur?' 이맘때':'')+'보다 '+won(Math.abs(df))+(df>0?' 더 썼어요.':' 덜 썼어요.');
  catRows($('cats'),M,t,S.lim);
  const w=new Map();for(const e of M){const k=payName(e)||'기타';w.set(k,(w.get(k)||0)+e.amount)}
  $('pays').replaceChildren(...(w.size?[...w].sort((a,b)=>b[1]-a[1]).map(([k,v])=>el('div',{className:'hb',style:'--c:'+(/현금/.test(k)?UI.cash:/계좌/.test(k)?UI.bank:UI.card)[0]},pico(k),el('span',{},k),el('span',{className:'n'},won(v)),el('div',{className:'tr'},el('i',{style:'width:'+v/t*100+'%'})),el('small',{},'전체 지출의 '+Math.round(v/t*100)+'%'))):[el('p',{className:'mut',style:'padding:20px 0'},'아직 지출이 없어요.')]));
  const Y=Array.from({length:6},(_,k)=>{const x=shift(ym,k-5);return[x,sum(O.filter(e=>e.date.startsWith(x)))]}),my=Math.max(1,...Y.map(x=>x[1]));
  $('mo').replaceChildren(...Y.map(([x,v])=>el('div',{className:x===ym?'cu':''},el('span',{className:'n'},v?short(v):'0'),el('i',{style:'height:'+v/my*150+'px'}),el('span',{},+x.slice(5)+'월'))))}

function assetHero(){const bl=bills(),T=today(),R=balances(bl),has=S.accts.length||S.goals.length,tot=[...R.values()].reduce((a,b)=>a+b,0)+S.goals.reduce((a,g)=>a+g.saved,0);
  $('ymT').textContent='자산';$('now').hidden=$('setb').hidden=$('bar').hidden=true;
  const nx=new Map();for(const b of bl)if(b.pay>T&&!nx.has(b.card.id))nx.set(b.card.id,b.amount);const due=[...nx.values()].reduce((a,b)=>a+b,0);
  $('heroL').textContent=has?'지금 가진 돈':'다음에 나갈 카드값';$('heroN').textContent=!bOK?'계산 중':won(has?tot:due);
  $('heroS').textContent=!has?'통장을 넣으면 가진 돈도 함께 보여 드려요.':due?'다음 카드값 '+won(due)+'을 빼면 '+won(tot-due):'통장, 현금, 저축을 모두 더한 돈이에요.'}

const line=(i,a,b,n,f,lab)=>el(f?'button':'div',{className:'row',...(f?{type:'button',onclick:f}:{}),...(lab?{'aria-label':lab}:{})},i,el('span',{},el('b',{},a),el('small',{},b)),n==null?null:el('span',{className:'n'},n));
const none=t=>el('p',{className:'mut',style:'padding:10px 0'},t);
function asset(){const T=today(),bl=bills(),R=balances(bl),cnt=new Map(),up=bl.filter(b=>b.pay>=T&&(cnt.set(b.card.id,(cnt.get(b.card.id)||0)+1),cnt.get(b.card.id)<=2));
  $('bl').replaceChildren(...(up.length?up.map(b=>line(ico('bill'),md(b.pay)+(b.pay===T?' (오늘)':''),b.card.name+', '+md(b.from)+'부터 '+md(b.close)+'까지 쓴 돈'+(b.close>=T?' (아직 늘 수 있어요)':''),won(b.amount))):[none(live('credit').length?'앞으로 나갈 카드값이 없어요.':'신용카드를 추가하면 언제 얼마가 나갈지 보여 드려요.')]),up.length?none('결제일이 주말이나 공휴일이면 다음 영업일에 나가요. 할부 수수료는 넣지 않았어요.'):'');
  const U=loose(),C=live('credit');$('un').hidden=!U.length||!C.length;$('unT').textContent='어느 카드인지 정하지 않은 신용카드 기록 '+U.length+'건, '+won(sum(U))+'이 빠져 있어요.';
  if(document.activeElement!==$('unC'))opts($('unC'),C.map(c=>[c.id,c.name]),$('unC').value);
  const cm=T.slice(0,7);$('cl').replaceChildren(...(live().length?live().map(c=>line(ico('card'),c.name,c.kind==='credit'?'신용카드, 매달 '+c.payDay+'일 결제, '+(c.close===31?'말일':c.close+'일')+' 마감':'체크카드',won(sum(B.filter(e=>e.card===c.id&&e.date.startsWith(cm)))),()=>sheet('card',c.id))).concat(none('금액은 이달에 쓴 돈이에요. 카드를 누르면 고칠 수 있어요.')):[none('갖고 있는 카드를 이름으로 나눠 적을 수 있어요.')]));
  $('mv').hidden=S.accts.length+S.goals.length<2;
  $('al').replaceChildren(...(S.accts.length?S.accts.map(a=>line(ico(a.kind==='cash'?'cash':a.kind==='save'?'save':'bank'),a.name,(a.kind==='cash'?'현금':a.kind==='save'?(a.link?a.link+' 저축이 더해져요':'저축·투자 계좌'):a.id===mainId()?'주로 쓰는 통장':'통장')+', '+md(a.date)+'에 맞춤',bOK?won(R.get(a.id)):'계산 중',()=>sheet('acct',a.id))).concat(none('적은 수입과 지출, 카드값이 자동으로 반영돼요. 실제와 다르면 눌러서 잔액을 다시 맞추세요.')):[none('지금 잔액만 넣으면 그다음부터는 기록에 맞춰 자동으로 바뀌어요.')]));
  $('gl').replaceChildren(...(S.goals.length?S.goals.map(g=>{const r=g.target-g.saved,c=T.slice(0,7),m=g.due?(+g.due.slice(0,4)-+c.slice(0,4))*12+ +g.due.slice(5)-+c.slice(5)+1:0;
    return el('div',{className:'hb',style:'--c:'+UI.goal[0]},ico('goal'),el('span',{},g.name),el('span',{className:'n'},Math.floor(g.saved/g.target*100)+'%'),el('div',{className:'tr'},el('i',{style:'width:'+Math.max(0,Math.min(100,g.saved/g.target*100))+'%'})),el('small',{},won(g.saved)+' / '+won(g.target)+(r<=0?', 다 모았어요':m>0?', 매달 '+won(Math.ceil(r/m))+'씩 모으면 '+g.due.slice(0,4)+'년 '+ +g.due.slice(5)+'월에 채워요':g.due?', 정한 기한이 지났어요':', '+won(r)+' 남았어요')),
      el('div',{className:'act'},el('button',{type:'button',className:'sec',onclick:()=>sheet('move',g.id)},'돈 넣기'),el('button',{type:'button',className:'sec',onclick:()=>sheet('goal',g.id)},'고치기')))}):[none('여행, 비상금처럼 모으고 싶은 돈을 정해 보세요.')]))}
const loose=()=>B.filter(e=>e.type==='out'&&e.pay==='신용카드'&&!card(e.card));

// 카드·통장·목표·이체 입력창. 항목 정의만 다르고 창은 하나를 같이 쓴다.
const ups=(L,x)=>L.some(y=>y.id===x.id)?L.map(y=>y.id===x.id?x:y):[...L,x];
const dayO=Array.from({length:31},(_,k)=>[String(k+1),(k+1)+'일']);
const SH={
  subs(c){return{t:c+' 세부 항목',F:[{k:'list',l:'쉼표로 나눠 적으세요',v:subsOf(c).join(', '),ph:'예: 외식, 배달, 술',max:280,h:'한 항목은 12자, 20개까지예요. 여기서 빼도 이미 적은 기록은 그대로 남아요.'}],
    save(v){const L=[...new Set(v.list.split(/[,\n]/).map(x=>x.replaceAll(SEP,'').trim()).filter(Boolean))];const b=L.find(x=>x.length>12);if(b)return'"'+b+'"가 너무 길어요. 12자까지 적어 주세요.';if(L.length>20)return'20개까지 적을 수 있어요.';return{subs:new Map(S.subs).set(c,L)}}}},
  card(id){const c=card(id),cr=v=>(c?.kind||v.kind)==='credit';return{t:c?'카드 고치기':'카드 추가',F:[{k:'name',l:'카드 이름',v:c?.name,ph:'예: 국민 신용',max:16},...(c?[]:[{k:'kind',l:'종류',o:[['credit','신용카드'],['check','체크카드']]}]),
      {k:'payDay',l:'결제일',o:dayO,v:String(c?.payDay||14),w:cr},{k:'close',l:'이용 기간 마지막 날',o:dayO.map(([a,b])=>[a,a==='31'?'말일':b]),v:String(c?.close||31),w:cr,h:'카드사 앱의 "결제일별 이용 기간"에서 확인할 수 있어요. 14일 결제는 말일인 경우가 많아요.'},
      ...(S.accts.length?[{k:'acct',l:'돈이 나가는 통장',o:S.accts.map(a=>[a.id,a.name]),v:cardAcct(c)}]:[])],
    save(v){if(!v.name)return'카드 이름을 적어 주세요.';const kind=c?.kind||v.kind;return{cards:ups(S.cards,{id:c?.id||crypto.randomUUID(),name:v.name,kind,...(kind==='credit'?{payDay:+v.payDay,close:+v.close}:{}),acct:v.acct||''})}},
    del:c&&(()=>({cards:S.cards.map(x=>x.id===c.id?{...x,off:true}:x)})),dt:c&&c.name+' 카드를 뺐어요. 적어 둔 기록은 그대로예요.'}},
  acct(id){const a=S.accts.find(x=>x.id===id),now=a?balances(bills()).get(a.id):0;return{t:a?'통장 고치기':'통장 추가',F:[{k:'name',l:'이름',v:a?.name,ph:'예: 월급 통장',max:16},...(a?[]:[{k:'kind',l:'종류',o:[['bank','통장'],['cash','현금'],['save','저축·투자 계좌']],h:'현금으로 낸 기록은 현금에서 빠지고, 저축 기록은 저축 계좌에 더해져요.'}]),
      {k:'amount',l:a?'실제 잔액(원)':'지금 잔액(원)',m:1,v:a&&now>=0?now.toLocaleString('ko-KR'):'',ph:'0',h:a?'금액을 바꾸면 지금부터 새로 계산해요.':'지금부터 적는 기록이 여기에 반영돼요.'},
      {k:'main',l:'주로 쓰는 통장',o:[['y','네, 월급과 생활비를 여기서 써요'],['n','아니요']],v:!mainId()||a?.id===mainId()?'y':'n',w:v=>(a?.kind||v.kind)==='bank'},{k:'link',l:'어떤 저축을 여기에 더할까요',o:[['','자동으로 더하지 않기'],...SAVE.map(c=>[c,c])],v:a?.link||'',w:v=>(a?.kind||v.kind)==='save'}],
    save(v){if(!v.name)return'이름을 적어 주세요.';const n=num(v.amount),ch=!a||v.amount!==''&&n!==now,i=a?.id||crypto.randomUUID(),x={id:i,name:v.name,kind:a?.kind||v.kind,...((a?.kind||v.kind)==='save'?{link:v.link}:{}),...(ch?{amount:n,date:today(),at:Date.now()}:{amount:a.amount,date:a.date,at:a.at})};
      return{accts:ups(S.accts,x),main:x.kind==='bank'&&v.main==='y'?i:S.main===i?'':S.main}},
    del:a&&(()=>({accts:S.accts.filter(x=>x.id!==a.id)})),dt:a&&a.name+'을 뺐어요.'}},
  goal(id){const g=S.goals.find(x=>x.id===id),c=today().slice(0,7),D=Array.from({length:60},(_,k)=>shift(c,k));if(g?.due&&!D.includes(g.due))D.unshift(g.due);return{t:g?'목표 고치기':'저축 목표 추가',F:[{k:'name',l:'무엇을 위해 모으나요',v:g?.name,ph:'예: 여름 여행',max:16},{k:'target',l:'목표 금액(원)',m:1,v:fmt(g?.target||0),ph:'예: 1,000,000'},{k:'saved',l:'지금까지 모은 돈(원)',m:1,v:fmt(g?.saved||0),ph:'0',h:'통장 잔액에 이미 들어 있는 돈이라면 0으로 두고 "돈 넣기"로 옮기세요. 그래야 두 번 더해지지 않아요.'},{k:'due',l:'언제까지',o:[['','기한 없음'],...D.map(m=>[m,m.slice(0,4)+'년 '+ +m.slice(5)+'월'])],v:g?.due||''}],
    save(v){if(!v.name)return'이름을 적어 주세요.';const target=num(v.target);if(!target)return'목표 금액을 적어 주세요.';return{goals:ups(S.goals,{id:g?.id||crypto.randomUUID(),name:v.name,target,saved:num(v.saved),due:v.due})}},
    del:g&&(()=>({goals:S.goals.filter(x=>x.id!==g.id)})),dt:g&&g.name+' 목표를 지웠어요.'}},
  rec(id){const r=S.rec.find(x=>x.id===id),t=r?.type||'out',inn=v=>v.type==='in',out=v=>v.type==='out',sv=v=>v.type==='save',cs=(L,k)=>(t===k&&r&&!L.includes(r.cat)?[...L,r.cat]:L).map(c=>[c,c]),P=payOpts(),pv=r&&toPV(r);if(pv&&t==='out'&&!P.some(x=>x[0]===pv))P.push([pv,payName(r)]);
    return{t:r?'고정 '+TY[t]+' 고치기':'고정 항목 추가',F:[{k:'type',l:'종류',o:[['out','지출'],['in','수입'],['save','저축']],v:t},{k:'name',l:'이름',v:r?.name,ph:'예: 월급, 월세',max:30},{k:'amount',l:'금액(원)',m:1,v:fmt(r?.amount||0),ph:'0',h:r?'바꾼 내용은 앞으로 넣을 때부터 쓰여요. 이미 넣은 기록은 가계부에서 고쳐 주세요.':''},{k:'day',l:'매달 며칠',o:dayO,v:String(r?.day||1),h:'31일로 두면 짧은 달에는 말일에 넣어요.'},
      {k:'cat',l:'카테고리',o:catOpts(t==='out'?r:null),v:t==='out'&&r?catV(r):null,w:out},{k:'cin',l:'카테고리',o:cs(IN,'in'),v:t==='in'?r?.cat:null,w:inn},{k:'csv',l:'어디에 모으나요',o:cs(SAVE,'save'),v:t==='save'?r?.cat:null,w:sv},{k:'pay',l:'결제 방법',o:P,v:pv||'계좌이체',w:out}],
    save(v){if(!v.name)return'이름을 적어 주세요.';const amount=num(v.amount);if(!amount)return'금액을 적어 주세요.';if(!r&&S.rec.length>=60)return'60개까지 넣을 수 있어요.';return{rec:ups(S.rec,{id:r?.id||crypto.randomUUID(),name:v.name,type:v.type,amount,day:+v.day,...(!out(v)?{cat:inn(v)?v.cin:v.csv,sub:'',pay:'계좌이체',card:''}:{...fromCatV(v.cat),...fromPV(v.pay)})})}},
    del:r&&(()=>({rec:S.rec.filter(x=>x.id!==r.id)})),dt:r&&r.name+'을(를) 지웠어요. 이미 넣은 기록은 그대로예요.'}},
  move(to){const P=[...S.accts,...S.goals].map(x=>[x.id,x.name]);return{t:'돈 옮기기',F:[{k:'from',l:'어디에서',o:[...P,['','통장 밖의 돈']],v:mainId()!==to&&mainId()||''},{k:'to',l:'어디로',o:P,v:to||S.goals[0]?.id||S.accts.find(a=>a.id!==mainId())?.id},{k:'amount',l:'금액(원)',m:1,ph:'0',h:'옮긴 돈은 지출로 세지 않아요.'}],
    save(v){const n=num(v.amount);if(!n)return'금액을 적어 주세요.';if(v.from===v.to)return'서로 다른 곳을 골라 주세요.';const g=S.goals.find(x=>x.id===v.from);if(g&&g.saved<n)return g.name+'에는 '+won(g.saved)+'만 있어요.';
      const f=x=>x.id===v.from?-n:x.id===v.to?n:0;return{accts:S.accts.map(a=>f(a)?{...a,amount:a.amount+f(a)}:a),goals:S.goals.map(x=>f(x)?{...x,saved:x.saved+f(x)}:x)}},ok:'돈을 옮겼어요.'}}};
const vals=()=>Object.fromEntries(d2.def.F.map(f=>[f.k,$('s-'+f.k).value.trim()]));
function sheet(kind,id,v){if(!setOK)return toast('아직 불러오는 중이에요. 잠시 뒤에 눌러 주세요.');const def=SH[kind](id);d2={kind,id,def};$('d2T').textContent=def.t;$('x2').hidden=!def.del;$('e2').hidden=true;
  $('d2F').replaceChildren(...def.F.map(f=>{const x=v?.[f.k]??f.v,i=f.o?el('select',{id:'s-'+f.k}):el('input',{id:'s-'+f.k,className:f.m?'n':'',inputMode:f.m?'numeric':'text',placeholder:f.ph||'',value:x||'',autocomplete:'off',maxLength:f.max||20});
    if(f.o)opts(i,f.o,x);if(f.m)i.oninput=()=>{i.value=/\d/.test(i.value)?num(i.value).toLocaleString('ko-KR'):''};return el('label',{id:'l-'+f.k},f.l,i,f.h?el('small',{},f.h):null)}));
  const vis=()=>{const w=vals();for(const f of def.F)if(f.w)$('l-'+f.k).hidden=!f.w(w)};$('d2F').onchange=vis;vis();if(!$('d2').open)$('d2').showModal()}

function money(i){i.addEventListener('input',()=>{i.value=fmt(num(i.value))})}
let force=false;
function settings(){$('fs1').disabled=$('fs2').disabled=!setOK;
  const a=document.activeElement;if(!force&&a?.matches?.('#p-set input,#p-set select'))return;force=false; // 입력 중인 칸은 다시 그리지 않는다.
  $('bud').value=fmt(S.budget);
  $('cb').replaceChildren(...S.cats.map(c=>{const i=el('input',{className:'n',inputMode:'numeric',placeholder:'한도 없음',value:fmt(S.lim.get(c)||0),'aria-label':c+' 한도',autocomplete:'off',onchange(){const l=new Map(S.lim),v=num(i.value);v?l.set(c,v):l.delete(c);quiet(saveSet({lim:l}))}});money(i);
    return el('div',{className:'cr'},el('button',{type:'button',className:'cb','aria-label':c+' 세부 항목 고치기',onclick:()=>sheet('subs',c)},cico(c),el('b',{},c),el('small',{},subsOf(c).join(', ')||'세부 항목 추가')),i,el('button',{type:'button',className:'x','aria-label':c+' 카테고리 빼기',onclick(){if(S.cats.length<2)return toast('카테고리는 하나 이상 있어야 해요.');const old={cats:S.cats,lim:S.lim},l=new Map(S.lim);l.delete(c);force=true;quiet(saveSet({cats:S.cats.filter(x=>x!==c),lim:l}));toast(c+' 카테고리를 뺐어요. 적어 둔 기록은 그대로예요.',()=>{force=true;quiet(saveSet(old))})}},'빼기'))}));
  $('ql').replaceChildren(...(S.quick.length?S.quick.map(q=>el('div',{className:'rr'},cico(q.cat,q.type),el('span',{},q.name,el('br'),el('small',{className:'mut'},catName(q)+(q.type!=='out'?', '+TY[q.type]:', '+payName(q)))),el('span',{className:'n'},won(q.amount)),el('button',{type:'button',className:'x','aria-label':q.name+' 빼기',onclick(){const old=S.quick;force=true;quiet(saveSet({quick:S.quick.filter(x=>x.id!==q.id)}));toast(q.name+'을(를) 뺐어요.',()=>{force=true;quiet(saveSet({quick:old}))})}},'빼기'))):[none('아직 없어요.')]));
  const RI=S.rec.filter(r=>r.type==='in'),RO=S.rec.filter(r=>r.type==='out'),RS=S.rec.filter(r=>r.type==='save');
  $('rl').replaceChildren(...(S.rec.length?[...RI,...RO,...RS].sort((a,b)=>a.day-b.day).map(r=>line(cico(r.cat,r.type),r.name,'매달 '+r.day+'일, '+catName(r)+', '+(r.type!=='out'?TY[r.type]:payName(r)),(r.type==='in'?'+':'')+won(r.amount),()=>sheet('rec',r.id))).concat(none('매달 들어오는 돈 '+won(sum(RI))+', 나가는 돈 '+won(sum(RO))+(RS.length?', 저축 '+won(sum(RS)):'')+'. 누르면 고칠 수 있어요.')):[none('아직 없어요.')]))}

const pend=()=>ym===today().slice(0,7)&&setOK?S.rec.filter(r=>!S.done.includes(r.id+'@'+ym)):[];
function draw(){hero();const R=pend();$('rec').hidden=!R.length;$('recT').textContent='이달 고정 '+[['in','수입'],['out','지출'],['save','저축']].map(([k,l])=>{const x=R.filter(r=>r.type===k);return x.length?l+' '+x.length+'건 '+won(sum(x)):''}).filter(Boolean).join(', ')+'을 아직 안 넣었어요.';
  for(const t of['book','stat','asset','set'])$('p-'+t).hidden=t!==tab;
  document.querySelectorAll('nav [data-t]').forEach(b=>b.dataset.t===tab?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  if(tab==='book'){calendar();list();home()}else if(tab==='stat')stat();else if(tab==='asset')asset();else settings()}

function home(){localCard();const T=today(),b=bills().find(x=>x.pay>=T);$('nb').hidden=!b;if(b){if(!$('nbI').firstChild)$('nbI').append(ico('bill'));const same=bills().filter(x=>x.pay===b.pay);$('nbT').textContent=md(b.pay)+(b.pay===T?' 오늘':'')+' 카드값, '+same.map(x=>x.card.name).join(', ');$('nbN').textContent=won(sum(same))}
  $('qs').hidden=false;$('qs').replaceChildren(el('button',{type:'button',className:'sec',onclick(){if(!setOK||!bOK)return toast('아직 불러오는 중이에요. 잠시 뒤에 눌러 주세요.');paste0();$('d3').showModal()}},ico('paste'),'알림 붙여넣기'),...S.quick.map(q=>el('button',{type:'button',className:'sec',onclick:()=>quickAdd(q)},cico(q.cat,q.type),q.name,el('span',{className:'n'},won(q.amount)))))}
async function quickAdd(q){if(busy)return;busy=true;const date=day||today(),P={g:crypto.randomUUID(),n:1,date,amount:q.amount,type:q.type,cat:q.cat,sub:q.sub,pay:q.pay,card:q.card,memo:String(q.memo||''),at:Date.now()};
  try{await putP(P);toast(md(date)+'에 '+q.name+' '+won(q.amount)+'을 적었어요.',()=>dropP(P).catch(x=>toast(why(x))))}catch(x){toast(why(x))}finally{busy=false}}

// ===알림 해석 시작===
// 붙여넣은 글은 외부 입력이다. 길이와 건수를 제한하고, 화면에는 글자로만 넣는다.
const CATS=[['식비','편의점',/GS25|씨유|\bCU\b|세븐일레븐|이마트24|미니스톱|편의점/i],['식비','배달',/쿠팡이츠|배달|배민|우아한형제|요기요|땡겨요/],['식비','술',/호프|포차|주점|맥주|와인|이자카야|술집|소주|막걸리|칵테일/],
  ['카페·간식','커피',/스타벅스|커피|카페|이디야|메가엠지씨|투썸|빽다방|컴포즈|할리스/],['카페·간식','빵·디저트',/베이커리|파리바게|뚜레쥬르|배스킨|던킨|디저트|빵집/],
  ['교통','기차·항공',/코레일|철도|SRT|고속버스|시외버스|항공/i],['교통','주차·통행료',/주차|하이패스|도로공사|통행료/],['교통','택시',/택시|카카오\s?T|우버/i],['교통','대중교통',/버스|지하철|티머니|캐시비|교통공사|후불교통/],['교통','유류비',/주유|오일뱅크|칼텍스|S-?OIL|에쓰오일|SK에너지|충전소/i],['교통','차량 관리',/정비|세차|타이어|카센터/],
  ['생활용품','생필품',/다이소/],['생활용품','화장품',/올리브영/],['생활용품','세탁',/세탁/],['주거·통신','휴대폰·인터넷',/SKT|SK텔레콤|\bKT\b|유플러스|통신/i],['주거·통신','관리비',/관리비/],['주거·통신','전기·가스·수도',/한국전력|도시가스|수도/],['주거·통신','월세·이자',/월세/],
  ['의료','치과',/치과/],['의료','약국',/약국/],['의료','병원',/병원|의원/],['문화·여가','구독료',/넷플릭스|유튜브|멜론|디즈니|티빙|웨이브/],['문화·여가','영화·공연',/CGV|씨지브이|롯데시네마|메가박스|공연/i],['문화·여가','운동',/헬스|필라테스|요가|수영/],['문화·여가','책',/문고|예스24|알라딘/],['문화·여가','여행',/호텔|야놀자|여기어때|펜션/],
  ['식비','장보기',/마트|홈플러스|슈퍼|정육|청과/],['식비','외식',/식당|김밥|국밥|치킨|피자|버거|맥도날드|롯데리아|푸드|반점|분식|국수|초밥|고기|갈비/],['쇼핑','옷·신발',/무신사|유니클로|나이키/],['쇼핑','온라인쇼핑',/쿠팡|네이버페이|11번가|지마켓/],['쇼핑','',/백화점|아울렛/]];
const AMT=/(?:^|[^\d,.*])(\d{1,3}(?:,\d{3})+|\d{1,10})\s*원/, SIDE=/(?:총?누적(?:금액)?|잔액|통장잔액|(?:이용|잔여|사용)?\s*(?:가능|한도)(?:금액|액)?|적립|할인|포인트|캐시백)[^\d\n]{0,10}-?[\d,]+\s*(?:원|P|점)?/gi;
const BANK=/^(?:KB|NH|BC|IBK|국민|신한|삼성|현대|롯데|우리|하나|농협|비씨|씨티|기업|카카오|케이|토스|스타뱅킹|쏠|슈퍼쏠|원큐|웰스|\s|(?:카카오|네이버|삼성|애플|토스|신한\s?쏠)?페이|체크|신용|카드|뱅크|은행)+$/i;
// 구분용 짧은 값일 뿐 보안용 해시가 아니다.
function key(t){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return'n-'+(b>>>0).toString(36)+(a>>>0).toString(36)+t.length.toString(36)}
// 정규식이 긴 글에서 느려지지 않도록 줄을 먼저 정리하고, 한 건은 500자까지만 해석한다.
function blocks(t){t=t.slice(0,60000).replace(/\r\n?/g,'\n').replace(/[\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff]/g,'').split('\n').map(x=>x.trim()).join('\n').replace(/\n{3,}/g,'\n\n');
  if(/^###/m.test(t))return t.split(/^(?=###)/m);
  return t.replace(/\[Web발신\]/g,'\n\n$&').split(/\n\n+/).flatMap(b=>{const L=b.split('\n').filter(x=>x.trim()),full=L.filter(x=>x.length<500&&/승인|결제|출금|입금|이체|취소/.test(x)&&AMT.test(x.replace(SIDE,' ')));return full.length>1&&full.length===L.length?L:[b]})}
function dateIn(t,T){let m=t.match(/(20\d\d)\s*[-.\/년]\s*(\d{1,2})\s*[-.\/월]\s*(\d{1,2})/);if(m){const d=m[1]+'-'+p2(+m[2])+'-'+p2(+m[3]);return validDate(d)?d:null}
  m=t.match(/(?:^|[^\d\/.,*-])(\d{1,2})(?:\/|월\s*)(\d{1,2})(?![\d\/,*])/);if(!m)return null;const f=y=>y+'-'+p2(+m[1])+'-'+p2(+m[2]);let d=f(+T.slice(0,4));if(validDate(d)&&d<=later1(T))return d;d=f(+T.slice(0,4)-1);return validDate(d)?d:null}
const later1=T=>{const d=new Date(T+'T00:00:00');d.setDate(d.getDate()+1);return iso(d)};
function timeIn(t){const m=t.match(/(오전|오후|AM|PM)?\s*(\d{1,2}):(\d{2})/i);if(!m||+m[2]>23||+m[3]>59)return null;let h=+m[2];if(/오후|PM/i.test(m[1]||'')&&h<12)h+=12;if(/오전|AM/i.test(m[1]||'')&&h===12)h=0;return h*60+ +m[3]}
function parse(raw,T){const ok=[],bad=[];
  for(const b0 of blocks(raw).slice(0,300)){const b=b0.trim();if(!b||/^###[^\n]*$/.test(b)&&!AMT.test(b))continue;
    const head=b.startsWith('###')?b.split('\n')[0]:'',body=(head?b.slice(head.length):b).trim()||b,no=w=>bad.push({t:b.slice(0,400),w});
    if(b.length>500){no('한 건으로 보기에는 너무 길어요. 알림 사이에 빈 줄을 넣어 주세요');continue}
    if(/\(광고\)|^광고/.test(body)){no('광고');continue}
    if(/거절|실패|한도\s?초과|잔액\s?부족|승인\s?불가/.test(body)){no('결제되지 않은 알림');continue}
    if(/결제\s?예정|출금\s?예정|이체\s?예정|명세서|청구|결제일\s?안내|결제하실/.test(body)){no('예정 안내');continue}
    if(/카드\s?(?:대금|값|결제\s?대금)|카드\s?자동\s?결제/.test(body)){no('카드값은 자산 탭에서 이미 계산해요');continue}
    if(/출금/.test(body)&&/카드/.test(body)&&!/체크/.test(body)){no('카드값이 빠져나간 알림 같아요. 카드값은 자산 탭에서 이미 계산해요');continue}
    const c=body.replace(SIDE,' ');let m=c.match(AMT)||c.match(/(?:출금|입금|승인|결제|이체)[^\d]{0,6}(\d{1,3}(?:,\d{3})+)/);
    if((c.match(new RegExp(AMT.source,'g'))||[]).length>1&&(c.match(/승인|출금|입금|이체|결제/g)||[]).length>1){no('알림 여러 건이 붙어 있어요. 사이에 빈 줄을 넣어 주세요');continue}
    const kw=/승인|결제|출금|입금|이체|송금|사용|환불|취소|납부|충전|보냈|받았/.test(c),amount=m?num(m[1]):0;
    if(!amount||!kw){no(/USD|JPY|EUR|\$|달러|해외/.test(body)?'외화 결제는 원화 금액을 알 수 없어요':'금액이나 결제 내용을 찾지 못했어요');continue}
    const kind=/취소|환불/.test(c)?'cancel':/받았/.test(c)||c.search(/입금/)>=0&&!/출금|승인|보냈/.test(c.slice(0,c.search(/입금/)))?'in':'out';
    const memo=shop(c),dt=dateIn(body,T)||dateIn(head,T)||T,time=timeIn(body)??timeIn(head),n=Math.min(36,+(c.match(/(\d{1,2})\s*개월/)?.[1]||1))||1;
    ok.push({raw:b,id:key(b.replace(/\s+/g,' ')),kind,amount,date:dt,time,memo,n:kind==='out'?n:1,check:/체크/.test(body),cardy:/카드|승인|일시불|개월/.test(body)||/결제/.test(c)&&!/출금|이체/.test(c),text:body})}
  return{ok,bad}}
function shop(c){const w=c.replace(/\[[^\]\n]{0,20}\]/g,'\n').replace(/20\d\d\s*[-.\/년]\s*\d{1,2}\s*[-.\/월]\s*\d{1,2}\s*[일.]?/g,'\n').replace(/\d{1,2}(?:\/|월\s*)\d{1,2}일?/g,'\n').replace(/(?:오전|오후|AM|PM)?\s*\d{1,2}:\d{2}(?::\d{2})?/gi,'\n').replace(/(?:\d{1,3}(?:,\d{3})+|\d+)\s*원(?:을|이)?/g,'\n').replace(/\d{1,3}(?:,\d{3})+/g,'\n').replace(/[가-힣]{1,2}[*○]+[가-힣]*\s*(?:고객)?님?/g,'\n').replace(/[\d*x-]*\*[\d*x-]*/gi,'\n').replace(/\(\s*\d{0,4}\s*\)/g,'\n').replace(/\d{2,6}-\d{2,6}-[\d-]+/g,'\n').replace(/\(?(?:일시불|할부|\d{1,2}\s*개월)\)?/g,'\n')
    .replace(/(?<![가-힣A-Za-z])(?:KB|NH|BC|IBK)?\s*(?:국민|신한|삼성|현대|롯데|우리|하나|농협|비씨|씨티|카카오뱅크|카카오페이|케이뱅크|토스뱅크|토스|기업|네이버페이)?\s*(?:체크|신용)?\s*(?:카드|뱅크|은행)\s*(?:\d{4})?/gi,'\n').replace(/^\s*(?:KB|NH|BC|국민|신한|삼성|현대|롯데|우리|하나|농협)\s*\d{4}/gim,'\n').replace(/(?:에서|으로|로|에게)?\s*(?:승인\s?취소|결제\s?취소|취소\s?완료|승인|결제|체크|출금|입금|이체|송금|사용|환불|취소|납부|충전|보냈|받았)(?:이|을|를)?\s*(?:되었|됐|했|하였|완료|완료되었|완료됐)?(?:습니다|어요|어요\.)?/g,'\n').replace(/국내|해외|스마트폰뱅킹|인터넷뱅킹|내\s?통장|→|←|➜|[|｜#•]/g,'\n').replace(/^\s*(?:안내|알림|금액|완료|님|내역)\s*$/gm,'\n');
  return(w.split(/\n|\s{2,}/).map(x=>x.replace(/^[\s.,:;/()~!-]+|[\s.,:;/(~!-]+$/g,'').replace(/(?:님)?(?:에서|에게)$/,'').trim()).filter(x=>/[가-힣A-Za-z]/.test(x)&&x.length>1&&!(x.length<15&&BANK.test(x)))[0]||'').slice(0,60)}
// ===알림 해석 끝===
let PL=[];
const ALIAS={국민:/국민|KB/i,농협:/농협|NH/i,기업:/기업|IBK/i,비씨:/비씨|BC/i};
function cardFor(x){const s=live().map(c=>[c,c.name.split(/\s+/).map(w=>w.replace(/신용|체크|카드/g,'')).filter(w=>w.length>1).filter(w=>ALIAS[w]?ALIAS[w].test(x.text):x.text.toLowerCase().includes(w.toLowerCase())).length*2+((c.kind==='check')===x.check?1:0)]).filter(y=>y[1]>1).sort((a,b)=>b[1]-a[1]);
  return s.length&&(s.length<2||s[0][1]>s[1][1])?s[0][0]:null}
function review(){const r=parse($('pt').value,today()),all=[...new Map([...E,...B].map(e=>[e.id,e])).values()],G=new Set(all.map(e=>toP(e).g)),seen=[];
  for(const x of r.ok){x.on=true;x.why='';const same=all.filter(e=>(e.inst?e.inst.total:e.amount)===x.amount);
    if(x.kind==='cancel'){const t=seen.filter(y=>y.kind==='out'&&y.on&&y.amount===x.amount).pop();if(t){t.on=x.on=false;t.why='뒤에 취소된 결제라 뺐어요';x.hide=true;continue}
      const e=same.filter(e=>e.type==='out'&&e.date<=x.date&&(!x.memo||!e.memo||e.memo.includes(x.memo)||x.memo.includes(e.memo))).sort((a,b)=>a.date<b.date?1:-1)[0];
      if(e){x.target=toP(e);x.why='취소된 결제예요. '+md(x.target.date)+' '+(e.memo||e.cat)+' 기록을 지워요'}else{x.hide=true;r.bad.push({t:x.raw,w:'취소 알림인데 원래 기록을 찾지 못했어요'})}seen.push(x);continue}
    const c=x.kind==='out'&&(x.cardy||x.check)?cardFor(x):null,past=all.filter(e=>e.type===x.kind&&x.memo&&e.memo===x.memo).sort((a,b)=>b.at-a.at)[0],L=x.kind==='in'?IN:S.cats;
    const rl=x.kind==='in'?[]:CATS.find(k=>k[2].test(x.memo))||[],g=x.kind==='in'?(/급여|월급/.test(x.text)?'월급':'기타'):rl[0];x.cat=past&&L.includes(past.cat)?past.cat:L.includes(g)?g:L.includes('기타')?'기타':L[L.length-1];x.sub=x.kind==='in'?'':past&&past.cat===x.cat?past.sub:x.cat===rl[0]&&subsOf(x.cat).includes(rl[1])?rl[1]:'';
    const o=payOpts(),kd=x.check?'체크카드':x.cardy&&!(/페이/.test(x.text)&&!/카드/.test(x.text))?'신용카드':/(?:카카오|네이버|삼성|애플|토스)\s?페이/.test(x.text)?'간편결제':'계좌이체',ks=o.filter(v=>fromPV(v[0]).pay===kd);x.pv=c?'c:'+c.id:(ks[0]||o[0])[0];
    if(!c&&x.kind==='out'&&fromPV(x.pv).card)x.why='어느 카드인지 몰라요. 결제 방법을 확인해 주세요';
    if(G.has(x.id)||seen.some(y=>y.id===x.id)){x.on=false;x.why=G.has(x.id)?'이미 넣은 알림이에요':'똑같은 알림이 두 번 있어요';if(G.has(x.id))x.lock=true;else{let k=2;while(seen.some(y=>y.id===x.id+'-'+k)||G.has(x.id+'-'+k))k++;x.id+='-'+k}}
    else if(seen.some(y=>(y.on||y.lock)&&y.kind===x.kind&&y.amount===x.amount&&y.date===x.date&&(y.time==null||x.time==null||Math.abs(y.time-x.time)<=3))){x.on=false;x.why='바로 앞 알림과 같은 결제 같아요'}
    else if(same.some(e=>e.type===x.kind&&toP(e).date===x.date&&(!toP(e).g.startsWith('n-')||e.pay==='체크카드'&&!x.cardy||e.pay==='계좌이체'&&x.check&&x.kind==='out'))){x.on=false;x.why='같은 날 같은 금액의 기록이 이미 있어요'}
    seen.push(x)}
  PL=r.ok.filter(x=>!x.hide);
  $('pA').hidden=true;$('pB').hidden=$('b3').hidden=false;$('pX').hidden=!r.bad.length;$('pX').open=!PL.length;$('pXT').textContent='넣지 않는 알림 '+r.bad.length+'건 보기';
  $('pXL').replaceChildren(...r.bad.map(x=>el('div',{className:'bad'},el('b',{},x.w),'\n'+x.t)));
  $('pL').replaceChildren(...PL.map(x=>{const row=el('div',{className:'pc'}),ck=el('input',{type:'checkbox',checked:x.on,disabled:!!x.lock,'aria-label':(x.memo||'이름 없음')+' '+won(x.amount)+' 넣기',onchange(){x.on=ck.checked;row.classList.toggle('no',!x.on);cnt()}});row.classList.toggle('no',!x.on);
    const nm=x.kind==='cancel'?el('b',{},x.memo||'승인 취소'):el('input',{value:x.memo,maxLength:60,placeholder:'메모','aria-label':'메모',autocomplete:'off',oninput(){x.memo=nm.value.trim()}});
    row.append(ck,nm,el('span',{className:'n'},(x.kind==='in'?'+':x.kind==='cancel'?'취소 ':'')+won(x.amount)),el('small',{className:x.why?'wa':''},md(x.date)+(x.time!=null?' '+Math.floor(x.time/60)+':'+p2(x.time%60):'')+(x.n>1?', '+x.n+'개월 할부':'')+(x.why?', '+x.why:'')));
    if(x.kind!=='cancel'&&!x.lock){const a=el('select',{'aria-label':'카테고리',onchange(){Object.assign(x,fromCatV(a.value))}}),p=el('select',{'aria-label':'결제 방법',onchange(){x.pv=p.value}});opts(a,x.kind==='in'?IN.map(c=>[c,c]):catOpts(x),catV(x));opts(p,payOpts(),x.pv);row.append(el('div',{className:'two'},a,x.kind==='out'?p:el('span',{className:'mut',style:'align-self:center'},'수입')))}
    return row}));cnt()}
function cnt(){const n=PL.filter(x=>x.on).length;$('pS').textContent=PL.length?PL.length+'건을 읽었어요. 체크한 것만 저장돼요.':'저장할 만한 결제 알림을 찾지 못했어요.';$('s3').textContent=n?n+'건 저장':'저장할 것 없음';$('s3').disabled=!n}
function paste0(){$('pA').hidden=false;$('pB').hidden=$('b3').hidden=$('e3').hidden=true;$('s3').textContent='읽어 보기';$('s3').disabled=false}
async function pasteSave(){if(busy)return;busy=true;$('s3').disabled=true;$('s3').textContent='저장 중';$('e3').hidden=true;const N=[],X=[];
  try{const at=Date.now();for(const x of PL.filter(x=>x.on)){if(x.kind==='cancel'){await dropP(x.target);X.push(x.target)}else{const pay=x.kind==='in'?{pay:'계좌이체',card:''}:fromPV(x.pv),P={g:x.id,n:pay.pay==='신용카드'&&x.amount>=x.n?x.n:1,date:x.date,type:x.kind,amount:x.amount,cat:x.cat,sub:x.sub,...pay,memo:x.memo,at:at+N.length};await putP(P);N.push(P)}}
    $('pt').value='';$('d3').close();paste0();toast((N.length?N.length+'건을 적었어요. ':'')+(X.length?X.length+'건을 지웠어요. ':'')+'메모 앱의 원본은 지워 주세요.',async()=>{try{for(const P of N)await dropP(P);for(const P of X)await putP(P)}catch(e){toast(why(e))}})}
  catch(e){$('e3').hidden=false;$('e3').textContent=why(e)+' 다시 눌러도 두 번 적히지 않아요.'}finally{busy=false;if($('d3').open)cnt()}}

let tt=0;
function toast(t,undo){clearTimeout(tt);$('tT').textContent=t;$('tB').hidden=!undo;$('tB').onclick=()=>{$('toast').hidden=true;undo?.()};$('toast').hidden=false;tt=setTimeout(()=>{$('toast').hidden=true},undo?7000:3500)}

// 예전 기록의 '카드'는 신용·체크를 알 수 없으므로 바꾸지 않고, 고칠 때 고를 수 있게 둔다.
function pays(v,keep){const L=payOpts(),has=L.some(x=>x[0]===v);if(v&&!has){if(keep)L.push([v,payName(fromPV(v))]);else{const k=fromPV(v).pay;v=(L.find(x=>fromPV(x[0]).pay===k)||L[0])[0]}}opts($('pa'),L,v)}
const credit=()=>form.type==='out'&&fromPV($('pa').value).pay==='신용카드';
function instUI(){$('inL').hidden=!credit();const n=+$('ins').value,a=num($('am').value);$('inT').textContent=n>1&&a?'매달 '+won(Math.floor(a/n))+'씩 '+n+'번 나눠 적어요.':''}
let lastPay='';
function chips(){$('paL').hidden=form.type!=='out';instUI();const L=KL()[form.type]||S.cats,all=form.cat&&!L.includes(form.cat)?[...L,form.cat]:L;
  $('ch').replaceChildren(...all.map(c=>el('button',{type:'button','aria-pressed':String(form.cat===c),onclick(){if(form.cat!==c)form.sub='';form.cat=c;chips()}},cico(c,form.type),c)));
  const sl=form.type==='out'&&form.cat?subsOf(form.cat):[],sa=form.sub&&!sl.includes(form.sub)?[...sl,form.sub]:sl;$('sbx').hidden=form.type!=='out'||!form.cat;
  $('sb').replaceChildren(...sa.map(b=>el('button',{type:'button','aria-pressed':String(form.sub===b),onclick(){form.sub=form.sub===b?'':b;chips()}},b)),el('button',{type:'button',className:'mut',onclick:()=>sheet('subs',form.cat)},'+ 고치기'));
  $('ty').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===form.type)))}
function fail(t){$('err').hidden=!t;$('err').textContent=t||''}
function open(e,v){edit=e||null;draft=v?.g||crypto.randomUUID();const o=e?toP(e):null;const T=today();
  form=v?{type:v.type,cat:v.cat,sub:v.sub||''}:e?{type:e.type,cat:e.cat,sub:e.sub}:{type:'out',cat:'',sub:''};
  $('am').value=v?v.am:e?fmt(o.amount):'';$('me').value=v?v.me:e?e.memo:'';$('da').value=v?v.da:e?o.date:(tab==='book'?day:null)||(T.startsWith(ym)||tab==='asset'||tab==='set'||tab==='stat'&&yr?T:ym+'-01');
  const rp=E.filter(x=>x.type==='out'&&PAY.includes(x.pay)&&!x.id.startsWith('r-')).sort((a,b)=>b.at-a.at)[0];
  pays(v?v.pa:e?toPV(e):lastPay||rp&&toPV(rp),!!e);$('ins').value=String(v?v.n:o?o.n:1);if($('ins').selectedIndex<0){$('ins').append(el('option',{value:String(o.n)},o.n+'개월'));$('ins').value=String(o.n)}$('fav').checked=!!v?.fav;$('del').textContent=o?.n>1?'할부 전체 삭제':'삭제';
  $('dT').textContent=e?o.n>1?'할부 고치기':'기록 고치기':'새 기록';$('del').hidden=!e;$('more').hidden=!!e;fail('');chips();if(!$('dlg').open)$('dlg').showModal();if(!e)$('am').focus()}
async function save(again){if(busy)return;const amount=num($('am').value),date=$('da').value;
  if(!amount)return fail('금액을 적어 주세요.'),$('am').focus();if(!form.cat)return fail('카테고리를 골라 주세요.');if(!validDate(date))return fail('날짜를 골라 주세요.');
  const old=edit?toP(edit):null,n=credit()?+$('ins').value:1;if(n>1&&amount<n)return fail('할부로 나누기에는 금액이 너무 작아요.');
  const pv=$('pa').value,fav=$('fav').checked,d={g:old?.g||draft,n,date,type:form.type,amount,cat:form.cat,sub:form.type==='out'?form.sub:'',...(form.type==='save'?{pay:'계좌이체',card:''}:fromPV(pv)),memo:$('me').value.trim().slice(0,60),at:old?.at||Date.now()};
  busy=true;$('save').textContent='저장 중';fail('');
  try{await putP(d,old);draft=crypto.randomUUID();if(d.type==='out'&&PAY.includes(d.pay))lastPay=pv;
    if(fav&&setOK){if(S.quick.length<20)quiet(saveSet({quick:[...S.quick,{id:crypto.randomUUID(),name:(d.memo||d.sub||d.cat).slice(0,20),type:d.type,amount,cat:d.cat,sub:d.sub,pay:d.pay,card:d.card,memo:d.memo}]}));$('fav').checked=false}const m=date.slice(0,7);if(m!==ym){ym=m;day=null;watch();draw()}else if(day&&day!==date){day=null;draw()}
    if(again){$('am').value='';$('me').value='';$('ins').value='1';instUI();$('am').focus()}else $('dlg').close();toast(won(amount)+(edit?' 기록을 고쳤어요.':n>1?'을 '+n+'개월 할부로 적었어요.':' '+TY[d.type]+(d.type==='out'?'을 적었어요.':d.type==='in'?'을 적었어요.':'을 적었어요.')))}
  catch(x){fail(why(x))}finally{busy=false;$('save').textContent='저장'}}

money($('am'));money($('bud'));
$('f').onsubmit=e=>{e.preventDefault();save(false)};$('more').onclick=()=>save(true);$('close').onclick=()=>$('dlg').close();
$('dlg').onclick=e=>{if(e.target===$('dlg')&&!$('am').value)$('dlg').close()};
$('ty').onclick=e=>{const v=e.target.dataset.v;if(v&&v!==form.type){form={type:v,cat:'',sub:''};chips()}};
$('qk').onclick=e=>{const a=e.target.dataset.a;if(a!=null)$('am').value=+a?fmt(Math.min(MAX,num($('am').value)+ +a)):'';instUI()};
$('ins').append(...[1,2,3,4,5,6,7,8,9,10,11,12,18,24,36].map(n=>el('option',{value:String(n)},n<2?'일시불':n+'개월')));$('pa').onchange=$('ins').onchange=instUI;$('am').addEventListener('input',instUI);
$('c3').onclick=()=>$('d3').close();$('b3').onclick=paste0;
$('f3').onsubmit=e=>{e.preventDefault();if($('pA').hidden)return pasteSave();if(!$('pt').value.trim()){$('e3').hidden=false;$('e3').textContent='붙여넣은 내용이 없어요.';return}$('e3').hidden=true;review()};
$('c2').onclick=()=>$('d2').close();
async function set2(ch,t,undo){if(busy)return;busy=true;$('s2').disabled=true;try{await saveSet(ch);watchB();$('d2').close();if($('dlg').open)chips();toast(t,undo)}catch(x){$('e2').hidden=false;$('e2').textContent=why(x)}finally{busy=false;$('s2').disabled=false}}
$('f2').onsubmit=e=>{e.preventDefault();const r=d2.def.save(vals());if(typeof r==='string'){$('e2').hidden=false;$('e2').textContent=r}else set2(r,d2.def.ok||'저장했어요.')};
$('x2').onclick=()=>{const old={cards:S.cards,accts:S.accts,goals:S.goals,main:S.main,rec:S.rec};set2(d2.def.del(),d2.def.dt,()=>quiet(saveSet(old)))};
document.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>sheet(b.dataset.s));
$('nb').onclick=()=>{tab='asset';draw();scrollTo(0,0)};
$('un').onsubmit=async e=>{e.preventDefault();const id=$('unC').value,U=loose();if(busy||!card(id))return;busy=true;const f=x=>x.pay==='신용카드'&&!card(x.card)?{...x,card:id}:x;
  try{const G=new Map(U.map(x=>[toP(x).g,toP(x)]));for(const P of G.values())await putP({...P,card:id});await saveSet({rec:S.rec.map(f),quick:S.quick.map(f)});toast(U.length+'건을 '+card(id).name+'(으)로 정했어요.')}catch(x){toast(why(x))}finally{busy=false}};
$('del').onclick=async()=>{if(busy||!edit)return;const P=toP(edit);busy=true;try{await dropP(P);$('dlg').close();toast('기록을 지웠어요.',()=>putP(P).catch(x=>toast(why(x))))}catch(x){fail(why(x))}finally{busy=false}};
$('add').onclick=()=>open();
const go=k=>{ym=k;day=null;E=[];draw();watch()};
const step=()=>tab==='stat'&&yr?12:1;$('prev').onclick=()=>go(shift(ym,-step()));$('next').onclick=()=>go(shift(ym,step()));
$('yr').onclick=e=>{const v=e.target.dataset.y;if(v){yr=v==='1';draw()}};$('now').onclick=()=>go(today().slice(0,7));
$('q').oninput=()=>list();$('all').onclick=()=>{day=null;draw()};
document.querySelectorAll('nav [data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;force=true;draw();scrollTo(0,0)});
$('setb').onclick=()=>{tab='set';force=true;draw();$('bud').focus()};
$('bud').onchange=()=>quiet(saveSet({budget:num($('bud').value)}));
$('cf').onsubmit=e=>{e.preventDefault();const c=$('cn').value.trim();if(!c)return;if(S.cats.includes(c))return toast('이미 있는 카테고리예요.');if(S.cats.length>=40)return toast('카테고리는 40개까지 만들 수 있어요.');$('cn').value='';force=true;quiet(saveSet({cats:[...S.cats,c]}))};
$('recB').onclick=async()=>{if(busy)return;busy=true;const R=pend(),m=ym;$('recB').textContent='넣는 중';
  // 문서 ID를 고정해 두 번 눌러도 같은 지출이 겹쳐 들어가지 않게 한다.
  try{for(const r of R)await put('r-'+r.id+'-'+m,{date:m+'-'+p2(Math.min(r.day,days(m))),type:r.type,amount:r.amount,cat:r.cat,pay:r.pay,...(r.card?{card:r.card}:{}),...(r.sub?{sub:r.sub}:{}),memo:r.name,at:Date.now()});await saveSet({done:[...S.done,...R.map(r=>r.id+'@'+m)]});toast('고정 항목 '+R.length+'건을 넣었어요.')}catch(x){toast(why(x))}finally{busy=false;$('recB').textContent='모두 넣기'}};
// 백업: 기록과 설정을 파일 하나로 내보내고, 다른 기기나 다른 버전에서 불러온다.
const BK='gagyebu-backup';
function localCard(){let t='',b=false;if(self.GAGYEBU_LOCAL&&!mem){if(navigator.standalone===false)t='아직 앱으로 설치되지 않았어요. Safari 공유 버튼에서 "홈 화면에 추가"를 누르고, 새로 생긴 아이콘으로 열어서 적어 주세요. Safari에 적은 기록은 앱으로 옮겨지지 않아요.';
    else if(B.length>=10&&!self.GAGYEBU_SYNCED){let l=0;try{l=+localStorage.getItem(BK)||0}catch{l=Date.now()}const d=Math.floor((Date.now()-l)/864e5);if(d>=30){t=l?'마지막 백업이 '+d+'일 전이에요. 폰을 잃어버리거나 앱을 지우면 기록도 사라지니 백업해 두세요.':'기록은 이 폰에만 있어요. 폰을 잃어버리거나 앱을 지우면 사라지니 백업해 두세요.';b=true}}}
  $('lc').hidden=!t;$('lcT').textContent=t;$('lcB').hidden=!b}
async function backup(){if(!setOK)return toast('아직 불러오는 중이에요. 잠시 뒤에 눌러 주세요.');
  try{const s=await retry(()=>col().get()),A=s.docs.map(d=>entry(d.id,d.data())).filter(Boolean).map(e=>{const{card:c,inst:i,...r}=e;return{...r,...(c?{card:c}:{}),...(i?{inst:i}:{})}});
    await dl.save({filename:'가계부_백업_'+today()+'.json',data:JSON.stringify({app:'gagyebu',v:1,at:new Date().toISOString(),entries:A,settings:pack()})});
    try{localStorage.setItem(BK,String(Date.now()))}catch{/* 저장 못 하면 알림만 다시 뜬다 */}toast('기록 '+A.length+'건을 백업했어요.'+(s.metadata?.fromCache?' 인터넷이 불안정해 일부가 빠졌을 수 있으니 다시 백업해 주세요.':''));draw()}catch{toast('백업 파일을 저장하지 않았어요.')}}
$('bku').onclick=$('lcB').onclick=backup;$('rst').onclick=()=>{if(!setOK)return toast('아직 불러오는 중이에요. 잠시 뒤에 눌러 주세요.');$('bf').value='';$('bf').click()};
let RF=null;
async function merge(A,N){const s=await retry(()=>col().get()),H=s.docs.map(d=>entry(d.id,d.data())).filter(Boolean),ids=new Set(H.map(e=>e.id)),k=e=>e.date+e.type+e.amount,c=new Map();for(const e of H)if(!e.id.startsWith('s26-'))c.set(k(e),(c.get(k(e))||0)+1);
  const core=x=>x.replace(/신용|체크|카드|\s/g,''),map=new Map(),cards=[...S.cards];for(const n of N.cards){const h=live(n.kind).find(x=>core(x.name)&&(core(x.name).includes(core(n.name))||core(n.name).includes(core(x.name))));if(h)map.set(n.id,h.id);else if(!cards.some(x=>x.id===n.id))cards.push(n)}
  const f=x=>map.has(x.card)?{...x,card:map.get(x.card)}:x;let dup=0,had=0;
  const L=A.filter(e=>{if(ids.has(e.id)){had++;return false}const n=c.get(k(e));if(n){c.set(k(e),n-1);dup++;return false}return true}).map(f);
  const nc=N.cats.filter(x=>!S.cats.includes(x)),at=S.cats.indexOf('기타'),cats=at<0?[...S.cats,...nc]:[...S.cats.slice(0,at),...nc,...S.cats.slice(at)],subs=new Map(S.subs);for(const[x,l]of N.subs)subs.set(x,[...new Set([...subsOf(x),...l])].slice(0,20));
  const add=(a,b,q)=>[...a,...b.filter(x=>!a.some(y=>q(x,y)))],rec=add(S.rec,N.rec.map(f),(x,y)=>x.id===y.id||x.name===y.name);
  return{A:L,dup,had,S:{budget:S.budget||N.budget,cats:cats.slice(0,40),lim:new Map([...N.lim,...S.lim]),subs,cards,accts:add(S.accts,N.accts,(x,y)=>x.id===y.id||x.name===y.name),rec,done:[...new Set([...S.done,...N.done])]}}}
$('bf').onchange=async()=>{const f=$('bf').files[0];if(!f)return;RF=null;$('rq').hidden=true;
  // 파일도 외부 입력이다. 크기와 형식을 확인하고 필요한 항목만 골라 쓴다.
  try{if(f.size>2e7)throw 0;const d=JSON.parse(await f.text());if(!['gagyebu','gagyebu-sheet'].includes(d?.app)||!Array.isArray(d.entries))throw 0;
    const A=d.entries.slice(0,25000).filter(x=>x&&typeof x.id==='string'&&/^[\w-]{1,120}$/.test(x.id)).map(x=>entry(x.id,x)).filter(Boolean);const N=clean(d.settings);RF={A,S:N};
    if(d.app==='gagyebu-sheet'){const m=await merge(A,N);RF={A:m.A,S:m.S};$('rqT').textContent=!m.A.length?'이 파일의 기록은 이미 모두 들어 있어요. 빠진 카테고리나 카드가 있으면 그것만 더할까요?':'기록 '+A.length+'건 중 '+m.A.length+'건을 새로 넣을까요?'+(m.dup?' 날짜와 금액이 같은 기록이 이미 있는 '+m.dup+'건은 뺐어요.':'')+(m.had?' 전에 불러온 '+m.had+'건도 그대로 둬요.':'')+' 지금 쓰는 예산, 카드, 통장은 바꾸지 않고 없는 것만 더해요.'}
    else $('rqT').textContent='기록 '+A.length+'건과 설정을 불러올까요? 지금 있는 기록은 그대로 두고 합쳐요. 예산, 카드, 통장 같은 설정은 파일 내용으로 바뀌어요.';$('rq').hidden=false}
  catch{toast('이 가계부의 백업 파일이 아니에요.')}};
$('rqN').onclick=()=>{RF=null;$('rq').hidden=true};
$('rqY').onclick=async()=>{if(busy||!RF)return;busy=true;const{A,S:N}=RF;$('rqY').disabled=true;let n=0;
  try{await batch(A,async e=>{const{id,card:c,inst:i,...r}=e;await put(id,{...r,...(c?{card:c}:{}),...(i?{inst:i}:{})});n++;$('rqY').textContent=n+' / '+A.length});force=true;await saveSet(N);watchB();$('rq').hidden=true;RF=null;toast('기록 '+A.length+'건을 불러왔어요.');draw()}
  catch(e){toast(why(e)+' 다시 눌러도 두 번 들어가지 않아요.')}finally{busy=false;$('rqY').disabled=false;$('rqY').textContent='불러오기'}};
$('csv').onclick=async()=>{try{const s=await retry(()=>col().get()),A=s.docs.map(d=>entry(d.id,d.data())).filter(Boolean).sort((a,b)=>a.date<b.date?-1:1);if(!A.length)return toast('아직 저장할 기록이 없어요.');
  // 엑셀이 메모를 수식으로 실행하지 않도록 앞에 작은따옴표를 붙인다.
  const c=v=>{let t=String(v);if(/^[=+\-@\t\r]/.test(t))t="'"+t;return'"'+t.replace(/"/g,'""')+'"'};
  const t='\ufeff'+[['날짜','구분','금액','카테고리','세부 항목','결제 방법','카드 이름','할부','메모'],...A.map(e=>[e.date,TY[e.type],e.amount,e.cat,e.sub,e.type!=='out'?'':e.pay,card(e.card)?.name||'',e.inst?(e.inst.k+1)+'회차 / '+e.inst.n+'개월':'',e.memo])].map(r=>r.map(c).join(',')).join('\r\n');
  await dl.save({filename:'가계부_'+today()+'.csv',data:t});toast('파일로 저장했어요.')}catch{toast('파일을 저장하지 않았어요.')}};

const start=s=>{if(s&&/^\d{4}-\d\d$/.test(s.ym)){ym=s.ym;tab=['book','stat','asset','set'].includes(s.tab)?s.tab:'book';day=s.day||null}
  draw();ready.then(()=>{watch();if(s?.f)open(s.e||null,s.f);if(s?.d2){const w=setInterval(()=>{if(setOK){clearInterval(w);sheet(s.d2.kind,s.d2.id,s.d2.v)}},200);setTimeout(()=>clearInterval(w),10000)}}).catch(()=>note('가계부를 열지 못했어요. 페이지를 닫았다가 다시 열어 주세요.'))};
const hot=window.claude?.hot;
hot?.snapshot?.(()=>({ym,tab,day,e:edit,f:$('dlg').open?{...form,am:$('am').value,me:$('me').value,da:$('da').value,pa:$('pa').value,n:$('ins').value,fav:$('fav').checked,g:draft}:null,d2:$('d2').open?{kind:d2.kind,id:d2.id,v:vals()}:null}));
hot?.ready?hot.ready(start):start(hot?.data);
}
