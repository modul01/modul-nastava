/* Analytic periodic sets shared by the interactive circle and its checks. */
(() => {
  'use strict';
  const PI=Math.PI,TAU=2*PI,EPS=1e-9;
  const norm=(a,p=TAU,start=0)=>((a-start)%p+p)%p+start;
  const unique=a=>a.sort((x,y)=>x-y).filter((x,i,s)=>!i||Math.abs(x-s[i-1])>EPS);
  function value(fn,x){
    if(fn==='tg')return Math.abs(Math.cos(x))<EPS?NaN:Math.tan(x);
    if(fn==='ctg')return Math.abs(Math.sin(x))<EPS?NaN:Math.cos(x)/Math.sin(x);
    return fn==='sin'?Math.sin(x):Math.cos(x);
  }
  function compare(a,op,b){
    if(!Number.isFinite(a))return false;
    return op==='<'?a<b-EPS:op==='>'?a>b+EPS:op==='≤'?a<=b+EPS:a>=b-EPS;
  }
  function principal(fn,y){return fn==='sin'?Math.abs(y)<=1?Math.asin(y):null:fn==='cos'?Math.abs(y)<=1?Math.acos(y):null:fn==='tg'?Math.atan(y):Math.abs(y)<EPS?PI/2:Math.atan(1/y);}
  function build(fn,op,y,absolute=false){
    const period=(fn==='sin'||fn==='cos')&&!absolute?TAU:PI,start=fn==='tg'?-PI/2:0,end=start+period;
    const a=principal(fn,y),test=x=>compare(absolute?Math.abs(value(fn,x)):value(fn,x),op,y);
    let roots=[];
    for(const level of absolute?(y>=0?[y,-y]:[]):[y]){
      const b=principal(fn,level);if(b===null)continue;
      roots.push(...(fn==='sin'?[norm(b,period,start),norm(PI-b,period,start)]:fn==='cos'?[norm(b,period,start),norm(-b,period,start)]:[norm(b,period,start)]));
    }
    roots=unique(roots.filter(x=>x>=start-EPS&&x<=end+EPS));
    const breaks=unique([start,...roots,end]),parts=[];
    for(let i=0;i<breaks.length-1;i++){
      const lo=breaks[i],hi=breaks[i+1];
      if(hi-lo>EPS&&test((lo+hi)/2))parts.push({lo,hi,left:test(lo),right:test(hi)});
    }
    const intervals=[];
    for(const part of parts){
      const last=intervals.at(-1);
      if(last&&Math.abs(last.hi-part.lo)<EPS&&(last.right||part.left)){last.hi=part.hi;last.right=part.right;}
      else intervals.push({...part});
    }
    const containsOne=(s,x)=>x>s.lo+EPS&&x<s.hi-EPS||Math.abs(x-s.lo)<EPS&&s.left||Math.abs(x-s.hi)<EPS&&s.right;
    const points=breaks.filter(x=>test(x)&&!intervals.some(s=>containsOne(s,x))).filter((x,i,s)=>!s.slice(0,i).some(b=>Math.abs(norm(x,period,start)-norm(b,period,start))<EPS));
    return {fn,op,y,absolute,period,start,end,principal:a,intervals,points,roots,domainPoles:fn==='tg'||fn==='ctg'?[start,end]:[]};
  }
  function contains(set,x){
    if(!Number.isFinite(value(set.fn,x)))return false;
    const a=norm(x,set.period,set.start);
    return set.points.some(p=>Math.abs(norm(p,set.period,set.start)-a)<EPS)||set.intervals.some(s=>a>s.lo+EPS&&a<s.hi-EPS||Math.abs(a-s.lo)<EPS&&s.left||Math.abs(a-s.hi)<EPS&&s.right);
  }
  function angle(a){
    if(Math.abs(a)<EPS)return '0';
    for(let d=1;d<=96;d++){
      const n=Math.round(a/PI*d);
      if(Math.abs(a/PI-n/d)<EPS)return (n<0?'−':'')+(Math.abs(n)===1?'':Math.abs(n))+'π'+(d===1?'':'/'+d);
    }
    return a.toFixed(5).replace('.',',');
  }
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function plainSet(set,variable='x'){
    const k=set.period===PI?'kπ':'2kπ',term=a=>Math.abs(a)<EPS?k:angle(a)+' + '+k;
    const pieces=set.intervals.map(s=>(s.left?'[':'⟨')+term(s.lo)+', '+term(s.hi)+(s.right?']':'⟩'));
    for(const p of set.points)pieces.push('{'+term(p)+'}');
    return pieces.length?variable+' ∈ '+pieces.join(' ∪ ')+', k ∈ ℤ':'Nema realnih rješenja.';
  }
  const coordinate=v=>{
    if(Math.abs(v)<EPS)return '0';
    const sign=v<0?'−':'',a=Math.abs(v);
    if(Math.abs(a-1)<EPS)return sign+'1';
    for(const [x,s] of [[.5,'1/2'],[Math.SQRT1_2,'√2/2'],[Math.sqrt(3)/2,'√3/2'],[Math.sqrt(3),'√3'],[1/Math.sqrt(3),'√3/3']])if(Math.abs(a-x)<EPS)return sign+s;
    return (v.toFixed(3).replace('.',',')).replace(/,?0+$/,'');
  };
  function circle(set,variable='x',{showArcs=true,showBoundaries=true}={}){
    const C={ink:'#25394b',muted:'#607184',red:'#bc3b3b',blue:'#185db0'},R=Math.min(245,330/(Math.abs(set.y)+.08)),cx=420,cy=400;
    const X=x=>cx+x*R,Y=y=>cy-y*R,parts=[];
    const line=(x1,y1,x2,y2,c=C.muted,w=1,dash='')=>parts.push(`<line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" stroke="${c}" stroke-width="${w}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`);
    const text=(x,y,s,c=C.ink,size=22,anchor='middle')=>parts.push(`<text x="${X(x)}" y="${Y(y)}" fill="${c}" font-size="${size}" text-anchor="${anchor}" dominant-baseline="middle" class="svg-halo">${esc(s)}</text>`);
    const dot=(a,closed,c=C.red)=>parts.push(`<circle cx="${X(Math.cos(a))}" cy="${Y(Math.sin(a))}" r="7" fill="${closed?c:'white'}" stroke="${c}" stroke-width="2.5"/>`);
    let den=6;
    if(set.principal!==null)for(let d=2;d<=12;d++)if(Math.abs(set.principal/PI*d-Math.round(set.principal/PI*d))<EPS){den=d;break;}
    const coordinates=[];
    for(let j=0;j<2*den;j++){
      const a=j*PI/den,x=Math.cos(a),y=Math.sin(a);
      line(0,0,x,y,'#e1e6ed');
      for(const v of [x,y])if(!coordinates.some(w=>Math.abs(v-w)<EPS))coordinates.push(v);
      text(1.16*x,1.16*y,angle(a),C.muted,22);
    }
    for(const v of coordinates){
      if(Math.abs(v)<EPS)continue;
      if(Math.abs(v)<1-EPS){const q=Math.sqrt(1-v*v);line(v,-q,v,q,'#d7dee8',1,'5 7');line(-q,v,q,v,'#d7dee8',1,'5 7');}
      text(v,-.09,coordinate(v),C.muted,19);text(-.07,v,coordinate(v),C.muted,19,'end');
    }
    parts.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${C.ink}" stroke-width="2"/>`);
    line(-1.48,0,1.48,0,C.ink,1.6);line(0,-1.48,0,1.48,C.ink,1.6);
    parts.push(`<path d="M${X(1.48)-9},${Y(0)-5}l9,5l-9,5 M${X(0)-5},${Y(1.48)+9}l5,-9l5,9" fill="none" stroke="${C.ink}" stroke-width="1.6"/>`);
    text(1.46,.1,'cos '+variable,C.ink,25,'end');text(.1,1.46,'sin '+variable,C.ink,25,'start');text(-.035,-.045,'0',C.ink,20,'end');
    if(set.fn==='sin'||set.fn==='cos'){
      const sin=set.fn==='sin';
      for(const level of set.absolute?[set.y,-set.y]:[set.y]){
        if(sin){line(-1.35,level,1.35,level,C.blue,2,'8 7');line(0,0,0,level,C.blue,7);text(.07,level,coordinate(level),C.blue,25,'start');}
        else{line(level,-1.35,level,1.35,C.blue,2,'8 7');line(0,0,level,0,C.blue,7);text(level,.08,coordinate(level),C.blue,25);}
      }
    }else if(set.fn==='tg'){
      line(1,-1.48,1,1.48,C.blue,1.5);for(const level of set.absolute?[set.y,-set.y]:[set.y]){line(1,0,1,level,C.blue,7);line(0,0,1,level,C.blue,1.8);text(1.05,level,coordinate(level),C.blue,25,'start');}text(1.05,1.45,'tg '+variable,C.blue,25,'start');
    }else{
      line(-1.48,1,1.48,1,C.blue,1.5);for(const level of set.absolute?[set.y,-set.y]:[set.y]){line(0,1,level,1,C.blue,7);line(0,0,level,1,C.blue,1.8);text(level,1.08,coordinate(level),C.blue,25);}text(1.45,1.1,'ctg '+variable,C.blue,25,'end');
    }
    const offsets=set.period===PI?[0,PI]:[0];
    if(showArcs)for(const offset of offsets)for(const p of set.intervals){
      const count=Math.max(2,Math.ceil((p.hi-p.lo)*45));let d='';
      for(let j=0;j<=count;j++){const a=p.lo+offset+(p.hi-p.lo)*j/count;d+=(j?'L':'M')+X(Math.cos(a))+','+Y(Math.sin(a))+' ';}
      parts.push(`<path d="${d}" fill="none" stroke="${C.red}" stroke-width="6"/>`);
    }
    if(showBoundaries)for(const offset of offsets)for(const a of unique([...set.roots,...set.domainPoles,...set.points])){
      const first=set.principal!==null&&Math.abs(norm(a+offset)-norm(set.principal))<EPS;
      const label=first?set.principal:a+offset;
      const x=Math.cos(a+offset),y=Math.sin(a+offset);
      line(0,0,x,y,C.ink,1.6);
      dot(a+offset,compare(set.absolute?Math.abs(value(set.fn,a)):value(set.fn,a),set.op,set.y));
      text(1.31*x,1.31*y,angle(label),first?C.blue:C.red,28);
    }
    const description=`${set.fn} ${variable} ${set.op} ${coordinate(set.y)}. ${showArcs?'Crveni lukovi prikazuju rješenje.':showBoundaries?'Označene su granične točke; lukove odabiremo u sljedećem koraku.':'Plavo je označena zadana vrijednost. Granične kutove tražimo u sljedećem koraku.'} ${showBoundaries?'Prazne rubne točke nisu uključene, pune jesu.':''}`;
    return `<svg viewBox="0 0 840 820" role="img" aria-label="${esc(description)}"><title>${esc(description)}</title>${parts.join('')}</svg>`;
  }
  window.MODUL_TRIG_SETS={build,contains,value,compare,principal,norm,angle,coordinate,plainSet,circle};
})();
