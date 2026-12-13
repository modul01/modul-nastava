/* Rebuilt from the saved approved specification; the original prototype source is archived as missing. */
(() => {
  'use strict';
  const PI=Math.PI, esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Koeficijenti kuta A i B u odnosu na početni kut. Parametri dolaze iz zadatka.
  const argumentsByTask={
    1:[[PI,-1,'π − x'],[PI,1,'π + x']],
    2:[[PI/2,-1,'π/2 − x'],[PI/2,1,'π/2 + x']],
    3:[[2*PI,-1,'2π − x'],[2*PI,1,'2π + x']],
    4:[[3*PI/2,1,'3π/2 + x'],[3*PI/2,-1,'3π/2 − x']]
  };
  function points(t,half=false,mode='all',variant){
    const shift=half?PI/2:PI;
    const terms=argumentsByTask[variant]||[[shift,-1,(half?'π/2':'π')+' − t'],[shift,1,(half?'π/2':'π')+' + t']];
    return [{name:'T',a:t,color:'#16815f',label:variant?'x':'t',width:14},
      {name:'A',a:terms[0][0]+terms[0][1]*t,color:'#185db0',label:terms[0][2],width:10},
      {name:'B',a:terms[1][0]+terms[1][1]*t,color:'#bb571e',label:terms[1][2],width:6}].filter(p=>p.name==='T'||mode==='all'||p.name===mode);
  }
  function svg(t,half,mode,projection,variant){
    const ps=points(t,half,mode,variant),R=240,cx=420,cy=400,X=x=>cx+x*R,Y=y=>cy-y*R,out=[];
    const line=(x1,y1,x2,y2,c,w=1,dash='')=>out.push(`<line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" stroke="${c}" stroke-width="${w}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`);
    const text=(x,y,s,c='#25394b',size=23,anchor='middle')=>out.push(`<text x="${X(x)}" y="${Y(y)}" fill="${c}" font-size="${size}" text-anchor="${anchor}" dominant-baseline="middle" class="svg-halo">${esc(s)}</text>`);
    out.push(`<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#25394b" stroke-width="2"/>`);
    line(-1.5,0,1.5,0,'#25394b',1.5);line(0,-1.5,0,1.5,'#25394b',1.5);
    out.push(`<path d="M${X(1.5)-9},${Y(0)-5}l9,5l-9,5 M${X(0)-5},${Y(1.5)+9}l5,-9l5,9" fill="none" stroke="#25394b" stroke-width="1.5"/>`);
    text(1.47,.1,'cos',undefined,25,'end');text(.1,1.47,'sin',undefined,25,'start');
    for(const v of [-1,1]){text(v,-.1,String(v));text(-.08,v,String(v),undefined,23,'end');}
    text(-.05,-.05,'0',undefined,20,'end');
    const refs=[[0,'0; 2π'],[PI/2,'π/2'],[PI,'π'],[3*PI/2,'3π/2']];
    for(const [a,label] of refs)text(1.19*Math.cos(a),1.19*Math.sin(a),label,'#607184',23);
    for(const p of ps){
      const x=Math.cos(p.a),y=Math.sin(p.a);
      line(0,0,x,y,p.color,2.1);
      if(projection!=='cos'){
        line(x,y,0,y,p.color,1.6,'6 7');
        out.push(`<rect data-projection="sin" data-point="${p.name}" x="${cx-(x<0?p.width:0)}" y="${Math.min(cy,Y(y))}" width="${p.width}" height="${Math.abs(Y(y)-cy)}" fill="${p.color}" fill-opacity=".87"/>`);
      }
      if(projection!=='sin'){
        line(x,y,x,0,p.color,1.6,'6 7');
        out.push(`<rect data-projection="cos" data-point="${p.name}" x="${Math.min(cx,X(x))}" y="${cy-(y>=0?p.width:0)}" width="${Math.abs(X(x)-cx)}" height="${p.width}" fill="${p.color}" fill-opacity=".87"/>`);
      }
      out.push(`<circle data-circle-point="${p.name}" cx="${X(x)}" cy="${Y(y)}" r="${p.name==='T'?10:7}" fill="${p.color}" stroke="white" stroke-width="2"/>`);
    }
    const pointLabels=[];
    for(const p of ps){let g=pointLabels.find(g=>Math.abs(Math.cos(g.a)-Math.cos(p.a))+Math.abs(Math.sin(g.a)-Math.sin(p.a))<1e-8);if(!g){g={a:p.a,ps:[]};pointLabels.push(g);}g.ps.push(p);}
    for(const g of pointLabels){
      const tx=X(1.28*Math.cos(g.a)),ty=Y(1.28*Math.sin(g.a));
      out.push(`<text x="${tx}" y="${ty}" font-size="25" text-anchor="middle" class="svg-halo">${g.ps.map((p,j)=>`<tspan fill="${p.color}">${j?', ':''}${p.name}(${esc(p.label)})</tspan>`).join('')}</text>`);
    }
    for(const fn of ['sin','cos']){
      if(projection!=='all'&&projection!==fn)continue;
      const groups=[];
      for(const p of ps){const v=fn==='sin'?Math.sin(p.a):Math.cos(p.a);let g=groups.find(g=>Math.abs(g.v-v)<1e-8);if(!g){g={v,ps:[]};groups.push(g);}g.ps.push(p);}
      for(const g of groups){
        const x=fn==='sin'?0:g.v,y=fn==='sin'?g.v:0;
        out.push(`<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="white" stroke="${g.ps[0].color}" stroke-width="2"/>`);
        const tx=fn==='sin'?-0.12:x,ty=fn==='sin'?y:-.20,anchor=fn==='sin'?'end':'middle';
        out.push(`<text x="${X(tx)}" y="${Y(ty)}" font-size="22" text-anchor="${anchor}" class="svg-halo">${g.ps.map((p,j)=>`<tspan fill="${p.color}">${j?', ':''}${fn} ${p.name}</tspan>`).join('')}</text>`);
        text(fn==='sin'?.09:x,fn==='sin'?y:.1,window.MODUL_TRIG_SETS.coordinate(g.v),g.ps[0].color,21,fn==='sin'?'start':'middle');
      }
    }
    return `<svg viewBox="0 0 840 820" role="img" aria-label="Početna zelena točka T i odabrane točke A i B, s pravokutnim projekcijama na stvarnim osima"><title>Formule redukcije: početna točka T uvijek je vidljiva.</title>${out.join('')}</svg>`;
  }
  function formulas(half){
    const M=window.MODUL_MATH,term=half?M.frac(M.i('π'),M.n(2)):M.i('π');
    const fn=(f,arg)=>`<mi mathvariant="normal">${f}</mi>${M.o('(')}${arg}${M.o(')')}`;
    return ['sin','cos'].map(f=>['−','+'].map(sign=>{
      const right=half?(f==='sin'?fn('cos',M.i('t')):(sign==='+'?M.o('−'):'')+fn('sin',M.i('t'))):
        (f==='cos'||sign==='+'?M.o('−'):'')+fn(f,M.i('t'));
      return M.eq(fn(f,term+M.o(sign)+M.i('t')),right);
    }).join('')).join('');
  }
  window.MODUL_REDUCTIONS={points,svg,formulas};
})();
