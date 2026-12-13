'use strict';
(() => {
const $ = s => document.querySelector(s);
const PI = Math.PI, TAU = 2 * PI, EPS = 1e-8;
const C = {ink:'#25394b',muted:'#607184',blue:'#185db0',red:'#bc3b3b',green:'#16815f'};
const vals = {
  half:{v:.5, n:'1', d:'2', key:'1 ÷ 2'},
  rt2half:{v:Math.SQRT1_2,n:'√2',d:'2',key:'√2 ÷ 2'},
  rt3half:{v:Math.sqrt(3)/2,n:'√3',d:'2',key:'√3 ÷ 2'},
  one:{v:1,n:'1',key:'1'}, zero:{v:0,n:'0',key:'0'},
  rt3:{v:Math.sqrt(3),n:'√3',key:'√3'},
  rt3third:{v:1/Math.sqrt(3),n:'√3',d:'3',key:'√3 ÷ 3'},
  two:{v:2,n:'2',key:'2'}
};
const names={sin:'sinus',cos:'kosinus',tg:'tangens',ctg:'kotangens'};
const defaults={sin:'half',cos:'half',tg:'one',ctg:'rt3third'};
const state={fn:'ctg',value:'rt3third',sign:-1,step:0,k:0,range:true,animation:0,animatedAngle:null};
const initialParams=new URLSearchParams(location.search);
if(['sin','cos','tg','ctg'].includes(initialParams.get('fn')))state.fn=initialParams.get('fn');
const allowedValues=state.fn==='sin'||state.fn==='cos'?['half','rt2half','rt3half','one','zero','two']:['one','rt3third','rt3','zero'];
state.value=allowedValues.includes(initialParams.get('value'))?initialParams.get('value'):defaults[state.fn];
if(initialParams.has('sign'))state.sign=initialParams.get('sign')==='-1'?-1:1;
if(initialParams.has('step'))state.step=Math.max(0,Math.min(2,Number(initialParams.get('step'))||0));
const norm = a => ((a % TAU) + TAU) % TAU;
const near = (a,b) => Math.abs(a-b)<EPS;
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mn = s => `<mn>${s}</mn>`;
const mi = s => `<mi>${s}</mi>`;
const mo = s => `<mo>${s}</mo>`;
const frac = (a,b) => `<mfrac><mrow>${a}</mrow><mrow>${b}</mrow></mfrac>`;
const sub = (a,b) => `<msub>${mi(a)}${mn(b)}</msub>`;
const m = s => `<math xmlns="http://www.w3.org/1998/Math/MathML"><mrow>${s}</mrow></math>`;
const eq = (a,b,color='',small=false) => `<div class="formula ${color}${small?' small':''}">${m(a+mo('=')+b)}</div>`;
function valueMath(key=state.value,sign=state.sign){
  const o=vals[key], n=o.n.startsWith('√')?`<msqrt>${mn(o.n.slice(1))}</msqrt>`:mn(o.n);
  return (sign<0&&o.v!==0?mo('−'):'')+(o.d?frac(n,mn(o.d)):n);
}
function rationalPi(a){
  if(near(a,0))return {n:0,d:1};
  for(let d=1;d<=12;d++)if(near(a/PI,Math.round(a/PI*d)/d))return {n:Math.round(a/PI*d),d};
  return null;
}
function angleMath(a){
  const r=rationalPi(a);
  if(!r)return mn(a.toFixed(5).replace('.',','));
  if(!r.n)return mn(0);
  const sign=r.n<0?mo('−'):'',num=(Math.abs(r.n)===1?'':mn(Math.abs(r.n)))+mi('π');
  return sign+(r.d===1?num:frac(num,mn(r.d)));
}
function anglePlain(a){
  const r=rationalPi(a);if(!r)return a.toFixed(5).replace('.',',');if(!r.n)return '0';
  return (r.n<0?'−':'')+(Math.abs(r.n)===1?'':Math.abs(r.n))+'π'+(r.d===1?'':'/'+r.d);
}
function plusAngle(a,b){return angleMath(a)+(b<0?mo('−')+angleMath(-b):mo('+')+angleMath(b));}
function model(){
  const fn=state.fn,y=vals[state.value].v*state.sign;
  const no=(fn==='sin'||fn==='cos')&&Math.abs(y)>1;
  const a=no?0:fn==='sin'?Math.asin(y):fn==='cos'?Math.acos(y):fn==='tg'?Math.atan(y):near(y,0)?PI/2:Math.atan(1/y);
  const raw=no?[]:(fn==='sin'?[a,PI-a]:fn==='cos'?[a,TAU-a]:[a,a+PI]);
  const points=[];
  raw.forEach(b=>{b=norm(b);if(!points.some(c=>near(c,b)||near(Math.abs(c-b),TAU)))points.push(b);});
  const den=no?6:(rationalPi(a)?.d||6);
  return {fn,y,no,a,points,den:Math.max(2,den),period:fn==='sin'||fn==='cos'?TAU:PI};
}
const integerNote=`${mi('k')}${mo('∈')}${mi('ℤ')}`;
function domain(){
  if(state.fn==='tg')return m(mi('x')+mo('≠')+frac(mi('π'),mn(2))+mo('+')+mi('k')+mi('π')+mo(',')+integerNote);
  if(state.fn==='ctg')return m(mi('x')+mo('≠')+mi('k')+mi('π')+mo(',')+integerNote);
  return m(mi('x')+mo('∈')+mi('ℝ'));
}
function inverse(name,arg){return `<msup><mi mathvariant="normal">${name}</mi><mrow>${mo('−')}${mn(1)}</mrow></msup>${mo('(')}${arg}${mo(')')}`;}
function general(a,period){return (near(a,0)?'':angleMath(a)+mo('+'))+(near(period,TAU)?mn(2):'')+mi('k')+mi('π');}
function solutions(d){
  const {fn,y,a,points,period}=d;
  if(d.no)return '<div class="result-box"><strong>Rješenje:</strong><p>Nema realnih rješenja.</p></div>';
  let formulas='';
  if(points.length===1||fn==='tg'||fn==='ctg')formulas=eq(mi('x'),general(a,period),'blue');
  else{
    formulas=eq(sub('x',1),general(a,TAU),'blue');
    formulas+=eq(sub('x',2),general(fn==='sin'?PI-a:TAU-a,TAU),'red');
  }
  return `<div class="result-box"><strong>Rješenje:</strong>${formulas}<div class="formula small">${m(integerNote)}</div></div>`;
}
function rangeMath(fn){return fn==='cos'?mo('[')+mn(0)+mo(',')+mi('π')+mo(']'):(fn==='tg'||fn==='ctg'?mo('⟨'):mo('['))+mo('−')+frac(mi('π'),mn(2))+mo(',')+frac(mi('π'),mn(2))+(fn==='tg'||fn==='ctg'?mo('⟩'):mo(']'));}
function secondAngle(d){return d.fn==='sin'?PI-d.a:d.fn==='cos'?TAU-d.a:d.a+PI;}
function calculator(d){
  if(d.fn==='ctg'&&near(d.y,0))return `<p>Za <b>ctg x = 0</b> ne dijelimo s nulom. Gledamo kružnicu.</p><p>Kotangens je nula kada je kosinus nula, a sinus nije nula. Prva takva točka je na vrhu kružnice:</p>${eq(sub('x',1),angleMath(PI/2),'blue')}<div class="note">Ovaj slučaj određujemo s kružnice. Ne unosimo 1 ÷ 0 u kalkulator.</div>`;
  const key=d.fn==='sin'?'sin':d.fn==='cos'?'cos':'tan';
  const arg=d.fn==='ctg'?frac(mn(1),valueMath()):valueMath();
  const input=(state.sign<0?'−':'')+vals[state.value].key;
  let text='<h3 class="calculator-heading">Prvi kut iz kalkulatora</h3><p>Postavi kutnu jedinicu na <b>RAD</b> (radijani).</p>';
  if(d.fn==='ctg'){
    text+=`<p>Kada zadani kotangens nije nula, prijeđemo na tangens. Uzmemo recipročnu vrijednost:</p>${eq(`<mi mathvariant="normal">tg</mi>${mi('x')}`,arg,'',true)}`;
    text+=`<p>Na kalkulatoru tangens piše <b>tan</b>. Odaberi tan⁻¹ pa unesi <b>1 ÷ (${esc(input)})</b>.</p>`;
  }else text+=`<p>Pritisni <b>SHIFT</b>, zatim <b>${key}</b>. U ${key}⁻¹ unesi <b>${esc(input)}</b> i potvrdi račun.</p>`;
  text+=`<div class="keys"><kbd>SHIFT</kbd><span>zatim</span><kbd>${key}</kbd><span>zatim unos i potvrda</span></div>`;
  text+=eq(sub('x',1),inverse(key,arg),'blue')+eq(sub('x',1),angleMath(d.a),'blue');
  text+=`<p class="decimal">Ako je prikaz decimalan: približno <b>${d.a.toFixed(10).replace('.',',')}</b> radijana.</p>`;
  text+=`<div class="note"><p><b>${key}⁻¹</b> vraća jedan kut iz intervala ${m(rangeMath(d.fn))}. ${d.fn==='tg'||d.fn==='ctg'?'Krajevi nisu uključeni.':'Krajevi su uključeni.'}</p>`;
  if(d.a<0)text+='<p>Kalkulator vraća <b>negativan kut</b>. Tako ga i označavamo. Plavi luk ide u smjeru kazaljke na satu.</p>';
  else if(d.fn==='cos'&&d.y<0)text+='<p>Za negativan kosinus kalkulator vraća kut u <b>II. kvadrantu</b>, na gornjoj polovini kružnice.</p>';
  return text+'</div>';
}
function stepText(d){
  const titles=['Zadana vrijednost i kalkulator','Pronađi točke i drugi kut','Zapiši sva rješenja'];
  let body='';
  if(d.no){
    body=`<p>Vrijednosti sinusa i kosinusa pripadaju intervalu ${m(mo('[')+mo('−')+mn(1)+mo(',')+mn(1)+mo(']'))}.</p><p>Zadana vrijednost je izvan tog intervala. Odgovarajući pravac zato <b>ne siječe kružnicu</b>.</p>${solutions(d)}<div class="note">Promijeni vrijednost i pogledaj kada se ponovno pojavljuju točke presjeka.</div>`;
  }else if(state.step===0){
    if(d.fn==='sin')body='<p><b>Sinus je visina točke</b> na brojevnoj kružnici. Zadanu vrijednost označi na okomitoj osi.</p>';
    if(d.fn==='cos')body='<p><b>Kosinus je vodoravna koordinata točke</b> na brojevnoj kružnici. Zadanu vrijednost označi na vodoravnoj osi.</p>';
    if(d.fn==='tg')body='<p><b>Tangens očitavamo na okomitoj tangenti</b> uz desnu stranu kružnice, kroz točku (1, 0).</p><p>Na toj tangenti označi vrijednost: pozitivnu iznad, a negativnu ispod vodoravne osi.</p>';
    if(d.fn==='ctg')body='<p><b>Kotangens očitavamo na vodoravnoj tangenti</b> iznad kružnice, kroz točku (0, 1).</p><p>Na toj tangenti označi vrijednost: pozitivnu desno, a negativnu lijevo od okomite osi.</p>';
    body+=eq(`<mi mathvariant="normal">${d.fn}</mi>${mi('x')}`,valueMath(),'green');
    body+=calculator(d)+`<div class="conditions"><b>Uvjet za kut:</b><br>${domain()}</div>`;
  }else if(state.step===1){
    if(d.fn==='sin'||d.fn==='cos'){
      body=`<p>Kroz zadanu vrijednost povučemo <b>${d.fn==='sin'?'vodoravni':'okomiti'} pravac</b>.</p><p>Dobivamo <b>${d.points.length===1?'jednu točku':'dvije točke'}</b> na kružnici.</p>`;
    }else body=`<p>Povuci <b>pravac kroz zelenu točku i središte kružnice</b>. Na slici je istaknut ljubičasto.</p><p>Produlji ga na obje strane. Na kružnici dobivamo <b>dvije nasuprotne točke</b>.</p>`;
    body+=`<p>Plavo je prvi kut iz prethodnog koraka:</p>${eq(sub('x',1),angleMath(d.a),'blue')}`;
    if(d.points.length===1)body+='<p>To je krajnja vrijednost funkcije. Drugi zapis kuta doveo bi nas u istu točku.</p>';
    else if(d.fn==='sin')body+=`<p>Druga je točka simetrična prvoj s obzirom na <b>okomitu os</b>. Računamo:</p>${eq(sub('x',2),mi('π')+mo('−')+mo('(')+angleMath(d.a)+mo(')'),'red')}${eq(sub('x',2),angleMath(secondAngle(d)),'red')}`;
    else if(d.fn==='cos')body+=`<p>Druga je točka simetrična prvoj s obzirom na <b>vodoravnu os</b>. Od cijelog obilaska oduzmemo prvi kut:</p>${eq(sub('x',2),mn(2)+mi('π')+mo('−')+angleMath(d.a),'red')}${eq(sub('x',2),angleMath(secondAngle(d)),'red')}`;
    else body+=`<p>Druga je točka <b>nasuprot prvoj</b>. Kut se poveća za pola obilaska:</p>${eq(sub('x',2),plusAngle(d.a,PI),'red')}${eq(sub('x',2),angleMath(secondAngle(d)),'red')}`;
  }else{
    body=d.period===TAU?`<p>Nakon <b>cijelog obilaska</b> vraćamo se u istu točku. Zato svakom dobivenom kutu dodajemo cijele višekratnike broja ${m(mn(2)+mi('π'))}.</p>`:`<p>Nakon <b>pola obilaska</b> dolazimo u nasuprotnu točku. ${d.fn==='tg'?'Tangens':'Kotangens'} je ondje jednak, pa dodajemo cijele višekratnike broja ${m(mi('π'))}.</p>`;
    body+=solutions(d)+`<p>Broj <i>k</i> može biti bilo koji cijeli broj: pozitivan, negativan ili nula.</p>`;
  }
  return `<p class="step-label">Korak ${state.step+1} od 3</p><h2>${d.no?'Provjeri zadanu vrijednost':titles[state.step]}</h2>${body}`;
}
function caption(d){
  if(d.no)return 'Pravac je izvan kružnice. Nijedna točka nema zadanu koordinatu.';
  if(state.step===0){
    if(d.fn==='ctg'&&near(d.y,0))return 'Za ctg x = 0 prvi kut π/2 određujemo s kružnice. Ne dijelimo s nulom.';
    return `Plavi kut ${anglePlain(d.a)} označen je točno kako ga vraća kalkulator. ${d.a<0?'Negativan kut mjerimo u smjeru kazaljke na satu.':state.range?'Svijetloplavo je dio kružnice koji bira kalkulator.':''}`;
  }
  if(state.step===1)return d.points.length===1?'Dobivamo jednu točku na kružnici.':`${d.fn==='sin'||d.fn==='cos'?'Dvije točke imaju istu zadanu koordinatu.':'Ljubičasti pravac prolazi kroz obje točke rješenja.'} Prvi kut: ${anglePlain(d.a)}. Drugi kut: ${anglePlain(secondAngle(d))}.`;
  return d.period===TAU?'Cijeli obilazak vodi u istu točku. Promijeni k i prati zapis kuta.':'Pola obilaska vodi u nasuprotnu točku. Vrijednost funkcije ostaje jednaka.';
}
function graph(d){
  let out=[];const add=s=>out.push(s),W=900,H=820,cx=438,cy=402;
  const tan=d.fn==='tg'||d.fn==='ctg';
  const R=Math.min(250,tan?350/(Math.abs(d.y)+.05):d.no?350/(Math.abs(d.y)+.05):250);
  const coordSize=R<210?19:22;
  const X=x=>cx+x*R,Y=y=>cy-y*R;
  const line=(x1,y1,x2,y2,cls,color,extra='')=>add(`<line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" class="${cls}" ${color?`stroke="${color}"`:''} ${extra}/>`);
  const dot=(x,y,color,r=6)=>add(`<circle cx="${X(x)}" cy="${Y(y)}" r="${r}" fill="${color}" class="point"/>`);
  const boxFill=color=>color===C.green?'#f0faf5':color===C.blue?'#eff5ff':'#fff3f1';
  function strongDot(x,y,color){
    add(`<circle cx="${X(x)}" cy="${Y(y)}" r="18" fill="${color}" opacity=".13"/><circle cx="${X(x)}" cy="${Y(y)}" r="12" fill="white" stroke="${color}" stroke-width="2.5"/>`);
    dot(x,y,color,8);
  }
  function txt(x,y,str,color=C.ink,size=24,anchor='middle',cls='',boxed=false){
    if(boxed){const w=str.length*size*.58+22,h=size*1.3+14;add(`<rect x="${X(x)-w/2}" y="${Y(y)-h/2}" width="${w}" height="${h}" rx="9" fill="${boxFill(color)}" stroke="${color}" stroke-width="1.6"/>`);}
    add(`<text x="${X(x)}" y="${Y(y)}" fill="${color}" text-anchor="${anchor}" dominant-baseline="middle" style="font-size:${size}px" class="halo ${cls}">${esc(str)}</text>`);
  }
  function fractionLabel(x,y,num,den,color=C.ink,size=24,anchor='middle',boxed=false){
    const px=X(x),py=Y(y),width=Math.max(num.length,den.length)*size*.57+4;
    const shift=anchor==='end'?-width/2:anchor==='start'?width/2:0;
    const pad=boxed?11:3;
    add(`<g fill="${color}" transform="translate(${px+shift},${py})" class="halo"><rect x="${-width/2-pad}" y="${-size*1.1-(boxed?6:0)}" width="${width+2*pad}" height="${size*2.22+(boxed?12:0)}" rx="${boxed?9:0}" fill="${boxed?boxFill(color):'white'}" stroke="${boxed?color:'none'}" stroke-width="1.6"/><text text-anchor="middle" y="-${size*.31}" style="font-size:${size}px">${esc(num)}</text><line x1="${-width/2}" x2="${width/2}" y1="0" y2="0" stroke="${color}" stroke-width="1"/><text text-anchor="middle" y="${size*.87}" style="font-size:${size}px">${esc(den)}</text></g>`);
  }
  function aLabel(a,x,y,color=C.muted,size=29,boxed=false){
    const r=rationalPi(a);if(!r||!r.n)return txt(x,y,r?'0':anglePlain(a),color,size,'middle','',boxed);
    const n=(r.n<0?'−':'')+(Math.abs(r.n)===1?'':Math.abs(r.n))+'π';
    if(r.d===1)txt(x,y,n,color,size,'middle','',boxed);else fractionLabel(x,y,n,''+r.d,color,size,'middle',boxed);
  }
  function valLabel(v,x,y,anchor='middle',color=C.ink,boxed=false){
    const size=boxed?29:coordSize;
    if(near(v,0)||near(Math.abs(v),1))return txt(x,y,near(v,0)?'0':v<0?'−1':'1',color,size,anchor,'',boxed);
    let best=null;for(const o of Object.values(vals))if(near(Math.abs(v),o.v))best=o;
    if(best?.d)fractionLabel(x,y,(v<0?'−':'')+best.n,best.d,color,size-1,anchor,boxed);
    else txt(x,y,(v<0?'−':'')+(best?best.n:Math.abs(v).toFixed(2)),color,size,anchor,'',boxed);
  }
  function arc(start,end,r,color,arrow=true){
    const count=Math.max(16,Math.ceil(Math.abs(end-start)*35));let path='';
    for(let i=0;i<=count;i++){const a=start+(end-start)*i/count;path+=(i?'L':'M')+X(r*Math.cos(a))+','+Y(r*Math.sin(a))+' ';}
    add(`<path d="${path}" fill="none" stroke="${color}" stroke-width="2" ${arrow?'marker-end="url(#angle-arrow)"':''}/>`);
  }
  add(`<title id="circle-title">${esc(names[d.fn])}: brojevna kružnica</title><desc id="circle-description">${esc(caption(d))} Cijela kružnica podijeljena je kutovima kπ/${d.den}, uz pozitivne i negativne vrijednosti na objema osima.</desc><defs><marker id="axis-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${C.ink}"/></marker><marker id="angle-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="${C.blue}"/></marker></defs>`);
  if(state.range&&!d.no&&!(d.fn==='ctg'&&near(d.y,0))){
    const right=d.fn!=='cos';
    let path=`M${cx},${cy} `;const from=right?-PI/2:0,to=right?PI/2:PI;
    for(let i=0;i<=100;i++){const a=from+(to-from)*i/100;path+=`L${X(Math.cos(a))},${Y(Math.sin(a))} `;}
    add(`<path d="${path}Z" class="principal"/>`);
  }
  const angles=Array.from({length:2*d.den},(_,i)=>i*PI/d.den);
  const xs=[],ys=[];
  for(const a of angles){
    const x=Math.cos(a),y=Math.sin(a);line(0,0,x,y,'grid');
    if(!xs.some(v=>near(v,x)))xs.push(x);if(!ys.some(v=>near(v,y)))ys.push(y);
  }
  // Both axes carry the same positive and negative reference coordinates.
  for(const v of [...xs,...ys,-1,1]){if(!xs.some(x=>near(x,v)))xs.push(v);if(!ys.some(y=>near(y,v)))ys.push(v);}
  for(const x of xs){if(Math.abs(x)>EPS&&Math.abs(x)<1-EPS)line(x,-Math.sqrt(1-x*x),x,Math.sqrt(1-x*x),'projection');}
  for(const y of ys){if(Math.abs(y)>EPS&&Math.abs(y)<1-EPS)line(-Math.sqrt(1-y*y),y,Math.sqrt(1-y*y),y,'projection');}
  add(`<circle cx="${cx}" cy="${cy}" r="${R}" class="unit"/>`);
  const ex=(W-cx-36)/R,ey=(cy-42)/R;
  line(-(cx-38)/R,0,ex,0,'axes',null,'marker-end="url(#axis-arrow)"');
  line(0,-(H-cy-53)/R,0,ey,'axes',null,'marker-end="url(#axis-arrow)"');
  txt(ex-.02,.11,'cos x',C.ink,27,'end');txt(.20,ey-.04,'sin x',C.ink,27,'start');
  for(const x of xs){if(near(x,0))continue;line(x,-.018,x,.018,'tick');valLabel(x,x,-.105,near(x,-1)?'end':near(x,1)?'start':'middle',d.fn==='cos'&&near(x,d.y)?C.green:C.ink);}
  for(const y of ys){if(near(y,0))continue;line(-.018,y,.018,y,'tick');valLabel(y,-.075,y+(R<210&&near(Math.abs(y),1)?Math.sign(y)*.045:0),'end',d.fn==='sin'&&near(y,d.y)?C.green:C.ink);}
  txt(-.04,-.05,'0',C.ink,23,'end');
  if(!tan){
    if(d.fn==='sin')line(-1.37,d.y,1.37,d.y,'target');else line(d.y,-1.37,d.y,1.37,'target');
    const p=d.fn==='sin'?[0,d.y]:[d.y,0];strongDot(...p,C.green);
    if(d.no)valLabel(d.y,d.fn==='sin'?-.10:d.y,d.fn==='sin'?d.y:-.10,d.fn==='sin'?'end':'middle',C.green);
  }else{
    const vext=Math.max(1.45,Math.abs(d.y)+.27);
    if(d.fn==='tg'){line(1,-vext,1,vext,'target');line(1,0,1,d.y,'ray',C.green);}
    else {line(-vext,1,vext,1,'target');line(0,1,d.y,1,'ray',C.green);}
    const dx=d.fn==='tg'?1:d.y,dy=d.fn==='tg'?d.y:1,mag=Math.hypot(dx,dy),extent=Math.max(1.40,mag+.10);
    line(-dx/mag*extent,-dy/mag*extent,dx/mag*extent,dy/mag*extent,'construction','#9061bd');
  }
  for(const a of angles){
    const i=d.points.findIndex(b=>near(norm(a),b));
    const selected=i===0||i===1&&state.step>=1;
    const color=selected?(i===0?C.blue:C.red):'#617689';
    dot(Math.cos(a),Math.sin(a),color,selected?8:4);
    let r=selected?1.32:1.22;
    if(tan){const tx=d.fn==='tg'?1:d.y,ty=d.fn==='tg'?d.y:1;if(Math.hypot(r*Math.cos(a)-tx,r*Math.sin(a)-ty)<.40)r=Math.hypot(tx,ty)+.45;}
    const labelAngle=selected?(i===0?d.a:secondAngle(d)):a;
    if(selected)add(`<g class="solution-label" data-solution="${i===0?'first':'second'}" data-angle="${esc(anglePlain(labelAngle))}">`);
    if(near(a,0)){
      if(selected)aLabel(labelAngle,1.32,.11,color,34,true);else txt(1.22,.07,'0',color,29);
      txt(1.22,-.18,'2π','#617689',29);
    }else{
      if(selected)line(1.06*Math.cos(a),1.06*Math.sin(a),(r-.14)*Math.cos(a),(r-.14)*Math.sin(a),'label-leader',color);
      const labelY=selected?Math.max((cy-H+58)/R,Math.min((cy-58)/R,r*Math.sin(a))):r*Math.sin(a);
      aLabel(labelAngle,r*Math.cos(a),labelY,color,selected?35:29,selected);
    }
    if(selected)add('</g>');
  }
  if(!d.no){
    d.points.forEach((a,i)=>{
      if(i===1&&state.step===0)return;
      const color=i===0?C.blue:C.red,x=Math.cos(a),y=Math.sin(a);
      if(!tan)line(0,0,x,y,'ray',color);
      if(!tan){if(d.fn==='sin')line(x,0,x,y,'projection',color);else line(0,y,x,y,'projection',color);}
      strongDot(x,y,color);
    });
  }
  if(state.step<=1&&!d.no&&Math.abs(d.a)>EPS){
    arc(0,d.a,.37,C.blue);
  }
  if(!d.no&&tan&&state.range&&!(d.fn==='ctg'&&near(d.y,0))){
    for(const y of [-1,1])add(`<circle cx="${cx}" cy="${Y(y)}" r="7" fill="white" stroke="#7a9ac5" stroke-width="2"/>`);
  }
  if(tan){
    const tx=d.fn==='tg'?1:d.y,ty=d.fn==='tg'?d.y:1;
    const lx=d.fn==='tg'?(near(d.y,0)?1.53:1.32):near(d.y,0)?.38:d.y-Math.sign(d.y)*.12;
    const ly=d.fn==='tg'?(near(d.y,0)?-.42:d.y-Math.sign(d.y)*.20):near(d.y,0)?1.10:1.40;
    line(tx,ty,lx,ly,'label-leader',C.green);
    add('<g class="target-label" data-label="zadana-vrijednost">');valLabel(d.y,lx,ly,'middle',C.green,true);add('</g>');strongDot(tx,ty,C.green);
    const same=d.points.findIndex(a=>near(Math.cos(a),tx)&&near(Math.sin(a),ty));
    if(same===0||same===1&&state.step>=1)dot(tx,ty,same===0?C.blue:C.red,6);
  }
  if(state.step===2&&!d.no){
    const a=state.animatedAngle===null?d.a+state.k*d.period:state.animatedAngle;
    if(state.animatedAngle!==null)arc(d.a,a,.72,C.blue,false);
    add(`<circle cx="${X(Math.cos(a))}" cy="${Y(Math.sin(a))}" r="13" fill="none" stroke="${C.blue}" stroke-width="3"/>`);
  }
  return out.join('');
}
function updatePeriod(d){
  $('#period-output').value=state.k;
  $('#period').value=state.k;
  $('#period-result').innerHTML=m((d.period===TAU&&d.points.length===2?sub('x',1):mi('x'))+mo('=')+angleMath(d.a+state.k*d.period))+`<p>${d.period===TAU?'Pratimo prvi kut. Dodavanje cijelih obilazaka zadržava istu točku.':'Za parni k dolazimo u prvu, a za neparni k u nasuprotnu točku.'}</p>`;
}
function render(){
  const d=model();
  document.querySelectorAll('[data-fn]').forEach(b=>{b.setAttribute('aria-selected',b.dataset.fn===state.fn);b.tabIndex=b.dataset.fn===state.fn?0:-1;});
  $('#lesson').setAttribute('aria-labelledby','tab-'+state.fn);
  const list=state.fn==='sin'||state.fn==='cos'?['half','rt2half','rt3half','one','zero','two']:['one','rt3third','rt3','zero'];
  $('#value-label').textContent='Zadana vrijednost '+({sin:'sinusa',cos:'kosinusa',tg:'tangensa',ctg:'kotangensa'})[state.fn];
  const chip=(key,sign)=>`<button data-value="${key}" data-sign="${sign}" aria-label="Vrijednost ${sign<0?'minus ':''}${vals[key].n.replace('√','korijen iz ')}${vals[key].d?' kroz '+vals[key].d:''}" aria-pressed="${state.value===key&&(vals[key].v===0||state.sign===sign)}">${m(valueMath(key,sign))}</button>`;
  $('#values').innerHTML=`<div class="value-row">${list.map(key=>chip(key,1)).join('')}</div><div class="value-row">${list.filter(key=>vals[key].v!==0).map(key=>chip(key,-1)).join('')}</div>`;
  document.querySelectorAll('[data-step]').forEach(b=>{if(+b.dataset.step===state.step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
  $('#step-content').innerHTML=stepText(d);
  $('#equation').innerHTML=m(`<mi mathvariant="normal">${state.fn}</mi>${mi('x')}${mo('=')}${valueMath()}`);
  $('#circle').innerHTML=graph(d);$('#caption').textContent=caption(d);
  $('#point-readout').innerHTML=d.no?'':`<div class="first-angle"><span>${d.fn==='ctg'&&near(d.y,0)?'Prvi kut s kružnice':'Prvi kut iz kalkulatora'}</span>${m(sub('x',1)+mo('=')+angleMath(d.a))}</div>${state.step>=1&&d.points.length>1?`<div class="second-angle"><span>Drugi kut</span>${m(sub('x',2)+mo('=')+angleMath(secondAngle(d)))}</div>`:''}`;
  $('#period-control').hidden=state.step!==2||d.no;
  $('#show-range').disabled=d.no||(d.fn==='ctg'&&near(d.y,0));
  $('#prev').disabled=state.step===0;$('#next').disabled=state.step===2;
  if(state.step===2&&!d.no)updatePeriod(d);
  $('#reference-content').innerHTML=`<p>Postavka <b>RAD</b> daje kutove u radijanima. Oznaka <b>tan</b> na kalkulatoru znači <b>tg</b>. Funkcije sin⁻¹, cos⁻¹ i tan⁻¹ dobivamo tipkom SHIFT pa odgovarajućom trigonometrijskom tipkom.</p><div class="table-scroll"><table><thead><tr><th>Jednadžba</th><th>Unos za prvo rješenje</th><th>Raspon dobivenog kuta</th></tr></thead><tbody>${['sin','cos','tg','ctg'].map(fn=>`<tr><td>${fn} x = y${fn==='ctg'?', y ≠ 0':''}</td><td>${m(inverse(fn==='tg'||fn==='ctg'?'tan':fn,fn==='ctg'?frac(mn(1),mi('y')):mi('y')))}</td><td>${m(rangeMath(fn))}</td></tr>`).join('')}</tbody></table></div><p>Za <b>ctg x = 0</b> rješenje je ${m(mi('x')+mo('=')+general(PI/2,PI))}, ${m(integerNote)}. Taj slučaj ne računamo unosom 1 ÷ 0.</p>`;
  if($('#circle-dialog').open)fillDialog();
}
function stopAnimation(){cancelAnimationFrame(state.animation);state.animation=0;state.animatedAngle=null;$('#animate').textContent='Prikaži obilazak';}
function change(fn){stopAnimation();fn();render();}
function navigateStep(step){change(()=>state.step=step);if(matchMedia('(max-width:760px)').matches)$('#steps').scrollIntoView({block:'start'});}
function fillDialog(){
  const clone=$('#circle').cloneNode(true);clone.removeAttribute('id');
  clone.querySelectorAll('[id]').forEach(el=>{el.id='large-'+el.id;});
  clone.setAttribute('aria-labelledby','large-circle-title large-circle-description');
  clone.querySelectorAll('[marker-end]').forEach(el=>el.setAttribute('marker-end',el.getAttribute('marker-end').replace('url(#','url(#large-')));
  $('#large-circle').replaceChildren(clone);$('#large-caption').textContent=caption(model());
}
document.querySelectorAll('[data-fn]').forEach(b=>b.addEventListener('click',()=>change(()=>{state.fn=b.dataset.fn;state.value=defaults[state.fn];state.sign=1;state.k=0;state.step=0;})));
$('.function-tabs').addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();
  const tabs=[...document.querySelectorAll('[data-fn]')],i=tabs.findIndex(b=>b.getAttribute('aria-selected')==='true');
  const n=e.key==='Home'?0:e.key==='End'?3:(i+(e.key==='ArrowRight'?1:-1)+4)%4;tabs[n].click();tabs[n].focus();
});
$('#values').addEventListener('click',e=>{const b=e.target.closest('[data-value]');if(b)change(()=>{state.value=b.dataset.value;state.sign=+b.dataset.sign;state.k=0;});});
document.querySelectorAll('[data-step]').forEach(b=>b.addEventListener('click',()=>navigateStep(+b.dataset.step)));
$('#prev').addEventListener('click',()=>navigateStep(Math.max(0,state.step-1)));
$('#next').addEventListener('click',()=>navigateStep(Math.min(2,state.step+1)));
$('#period').addEventListener('input',e=>change(()=>state.k=+e.target.value));
$('#show-range').addEventListener('change',e=>change(()=>state.range=e.target.checked));
$('#enlarge').addEventListener('click',()=>{if(window.MODUL_EMBED){parent.postMessage({type:'modul-circle-open',state:{fn:state.fn,value:state.value,sign:state.sign,step:state.step}},location.origin);return;}fillDialog();$('#circle-dialog').showModal();});
$('#close-dialog').addEventListener('click',()=>$('#circle-dialog').close());
$('#animate').addEventListener('click',()=>{
  if(state.animation){stopAnimation();render();return;}
  const d=model(),from=d.a,to=from+(state.k||1)*d.period;
  if(!state.k){state.k=1;updatePeriod(d);}
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){render();return;}
  const duration=Math.min(5000,1400*Math.abs(state.k)),start=performance.now();$('#animate').textContent='Zaustavi obilazak';
  function frame(t){const p=Math.min(1,(t-start)/duration);state.animatedAngle=from+(to-from)*p;$('#circle').innerHTML=graph(d);if(p<1)state.animation=requestAnimationFrame(frame);else{stopAnimation();render();}}
  state.animation=requestAnimationFrame(frame);
});
// Small, deterministic surface for mathematical verification without a browser.
globalThis.ModulTrig={model,state,vals,solutions,anglePlain,graph,stepText,secondAngle,render};
render();
})();
