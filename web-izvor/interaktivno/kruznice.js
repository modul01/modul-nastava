/* Interaktivne kružnice prenesene iz V6. Nastavni sadržaj učitava glavni prikaz. */
(()=>{
  'use strict';
  const M=window.MODUL_MATH,S=window.MODUL_TRIG_SETS,R=window.MODUL_REDUCTIONS;
  const esc=M.esc;
  let context={topic:'1'};
  let neq={fn:'sin',op:'<',y:-Math.sqrt(3)/2,absolute:false,step:0}, reduction={t:Math.PI/6,half:false,mode:'all',projection:'all',show:true};
  let lastTopic='';
  const number=v=>{
    const sign=v<0?M.o('−'):'',a=Math.abs(v);
    for(const [x,n,d] of [[.5,1,2],[Math.SQRT1_2,2,2],[Math.sqrt(3)/2,3,2],[Math.sqrt(3),3,1],[1/Math.sqrt(3),3,3]])if(Math.abs(a-x)<1e-8)return sign+(d===1?M.sqrt(n):M.frac(n===1?M.n(1):M.sqrt(n),M.n(d)));
    return sign+M.n(a.toFixed(5).replace(/\.?0+$/,'').replace('.',','));
  };
  function angleMath(a){
    if(Math.abs(a)<1e-9)return M.n(0);
    for(let d=1;d<=96;d++){const n=Math.round(a/Math.PI*d);if(Math.abs(a/Math.PI-n/d)<1e-9)return M.pi(n,d);}
    return M.n(a.toFixed(7).replace('.',','));
  }
  function setMath(set,variable){
    const tail=(set.period===Math.PI?'':M.n(2))+M.i('k')+M.i('π'),term=a=>(Math.abs(a)<1e-9?'':angleMath(a)+M.o('+'))+tail;
    if(!set.intervals.length&&!set.points.length)return '<p>Nema realnih rješenja.</p>';
    if(!set.intervals.length&&set.points.length===1)return M.eq(M.i(variable),term(set.points[0]))+M.integer;
    const pieces=set.intervals.map(s=>M.o(s.left?'[':'⟨')+term(s.lo)+M.o(',')+term(s.hi)+M.o(s.right?']':'⟩'));
    for(const p of set.points)pieces.push(M.o('{')+term(p)+M.o('}'));
    return M.block(M.i(variable)+M.o('∈')+pieces.join(M.o('∪')),'small')+M.integer;
  }
  function inequalityVisual(topic){
    if(lastTopic!==topic){
      const defaults={'1':['sin','<',-Math.sqrt(3)/2,false],'2':['sin','<',Math.SQRT1_2,false],'3':['sin','>',Math.sqrt(3)/2,true],'4':['sin','≥',-.5,false],'5':['sin','<',0,false],'6':['cos','>',0,false],'7':['sin','≥',-Math.SQRT1_2,false]};
      const [fn,op,y,absolute]=defaults[topic]||defaults['1'];neq={fn,op,y,absolute,step:0};lastTopic=topic;
    }
    return `<section class="interactive-card"><div class="section-heading"><div><h2>Od vrijednosti do lukova, korak po korak</h2><p>Odaberi funkciju, znak i graničnu vrijednost. Zatim postupno pronađi granične kutove, lukove i sva rješenja.</p></div></div><div class="visual-controls"><div class="visual-functions" role="group" aria-label="Funkcija na kružnici">${['sin','cos','tg','ctg'].map(fn=>`<button data-neq-fn="${fn}" aria-pressed="${neq.fn===fn}">${fn}</button>`).join('')}</div><label>Znak nejednakosti<select id="neq-op">${['<','≤','>','≥'].map(op=>`<option ${neq.op===op?'selected':''}>${esc(op)}</option>`).join('')}</select></label><label class="absolute-option"><input type="checkbox" id="neq-absolute" ${neq.absolute?'checked':''}>Apsolutna vrijednost</label></div><label class="visual-slider" for="neq-value">Granična vrijednost <output id="neq-output"></output><input type="range" id="neq-value" min="-2" max="2" step="0.01" value="${neq.y}"></label><div class="exact-values" role="group" aria-label="Točne granične vrijednosti">${[-Math.sqrt(3),-Math.sqrt(3)/2,-Math.SQRT1_2,-.5,0,.5,Math.SQRT1_2,Math.sqrt(3)/2,Math.sqrt(3)].map(v=>`<button data-exact-value="${v}">${esc(S.coordinate(v))}</button>`).join('')}</div><p class="neq-progress" id="neq-visual-progress" aria-live="polite"></p><div class="visual-layout"><div class="interactive-canvas"><div id="neq-equation"></div><button class="text-button" data-expand-visual>Uvećaj kružnicu</button><div id="neq-circle"></div><p class="visual-legend">Crveno: rješenje · Plavo: zadana vrijednost<br>Prazna točka: nije uključena · Puna točka: uključena</p></div><div class="visual-explanation"><div id="neq-explanation-steps"></div></div></div><div class="neq-step-actions"><button type="button" class="secondary" data-neq-visual-prev>Prethodni korak</button><button type="button" class="primary" data-neq-visual-next>Sljedeći korak</button></div><button type="button" class="text-button" data-neq-visual-restart>Kreni ispočetka</button></section>`;
  }
  function updateInequality(root){
    const variable=['2','3','4','7'].includes(context.topic)?'t':'x',set=S.build(neq.fn,neq.op,neq.y,neq.absolute);
    const fn=`<mi mathvariant="normal">${neq.fn}</mi>${M.i(variable)}`;
    root.querySelector('#neq-equation').innerHTML=M.block((neq.absolute?M.o('|'):'')+fn+(neq.absolute?M.o('|'):'')+M.o(neq.op)+number(neq.y));
    root.querySelector('#neq-output').textContent=S.coordinate(neq.y);
    root.querySelector('#neq-circle').innerHTML=S.circle(set,variable,{showArcs:neq.step>=2,showBoundaries:neq.step>=1});
    let calc='';
    if(neq.fn==='ctg'&&Math.abs(neq.y)<1e-9)calc='<p>Za ctg '+variable+' = 0 granični kut π/2 određujemo s kružnice. Ne dijelimo s nulom.</p>';
    else if(set.principal===null||neq.absolute&&neq.y<0)calc='<p>Pripadna granična jednadžba nema realnih rješenja. Usporedi zadanu granicu s vrijednostima koje funkcija može poprimiti.</p>';
    else{
      const arg=neq.fn==='ctg'?M.frac(M.n(1),number(neq.y)):number(neq.y);
      calc='<p>Postavi kalkulator na <strong>RAD</strong>. Prvi granični kut označavamo točno kako ga kalkulator vraća.</p>'+M.eq(M.sub(variable,1),M.inverse(neq.fn,arg))+M.eq(M.sub(variable,1),angleMath(set.principal));
      if(set.principal<0)calc+='<p>Prvi kut je negativan; mjerimo ga u smjeru kazaljke na satu.</p>';
    }
    if(!neq.absolute&&set.principal!==null&&(neq.fn==='sin'||neq.fn==='cos')){
      const second=neq.fn==='sin'?Math.PI-set.principal:2*Math.PI-set.principal;
      if(Math.abs(S.norm(second)-S.norm(set.principal))>1e-8)calc+='<p>Drugu točku određujemo pomoću simetrije kružnice.</p>'+M.eq(M.sub(variable,2),(neq.fn==='sin'?M.i('π'):M.n(2)+M.i('π'))+M.o('−')+M.o('(')+angleMath(set.principal)+M.o(')'))+M.eq(M.sub(variable,2),angleMath(second));
      else calc+='<p>Ovdje granična vrijednost daje samo jednu točku u punom obilasku.</p>';
    }
    if(neq.absolute&&neq.y>=0)calc+='<p>Za apsolutnu vrijednost promatramo obje granične jednadžbe, s pozitivnom i negativnom graničnom vrijednošću.</p>';
    if(neq.fn==='tg'||neq.fn==='ctg')calc+='<p>Točke u kojima funkcija nije definirana ostaju isključene i kada znak uključuje jednakost.</p>';
    const domain=neq.fn==='tg'?M.block(M.i(variable)+M.o('≠')+M.pi(1,2)+M.o('+')+M.i('k')+M.i('π'),'small')+M.integer:neq.fn==='ctg'?M.block(M.i(variable)+M.o('≠')+M.i('k')+M.i('π'),'small')+M.integer:M.eq(M.i('D'),M.i('ℝ'),'small');
    const range=neq.fn==='sin'||neq.fn==='cos'?'<p>Sinus i kosinus poprimaju vrijednosti od −1 do 1. Zadanu vrijednost čitamo na '+(neq.fn==='sin'?'okomitoj':'vodoravnoj')+' osi.</p>':'<p>Vrijednost '+(neq.fn==='tg'?'tangensa čitamo na okomitoj tangenti kroz (1, 0).':'kotangensa čitamo na vodoravnoj tangenti kroz (0, 1).')+'</p>';
    let arcs='<p>Tražimo '+(neq.op==='<'||neq.op==='≤'?'manje':'veće')+' vrijednosti od zadane. Crveno označeni lukovi sadrže upravo kutove za koje to vrijedi.</p><p>'+(['≤','≥'].includes(neq.op)?'Jednakost uključuje granične točke u kojima je funkcija definirana.':'Stroga nejednakost isključuje granične točke.')+'</p>';
    if(neq.fn==='sin')arcs+='<p>Na kružnici uspoređuj visinu točke s označenom graničnom visinom.</p>';
    if(neq.fn==='cos')arcs+='<p>Na kružnici uspoređuj vodoravnu koordinatu točke s označenom granicom.</p>';
    if(neq.absolute)arcs+='<p>Apsolutna vrijednost uspoređuje udaljenost vrijednosti funkcije od nule. Za negativnu zadanu granicu najprije iskoristi činjenicu da apsolutna vrijednost nikada nije negativna.</p>';
    if(!set.intervals.length&&!set.points.length)arcs='<p>Nijedan kut iz domene ne zadovoljava nejednakost, pa nema crvenih lukova ni rješenja.</p>';
    const final='<p>Lukove zapiši intervalima. Isti se odabir ponavlja nakon perioda '+(set.period===Math.PI?'π':'2π')+'.</p><div class="answer-box"><strong>Rješenje osnovne nejednadžbe:</strong>'+setMath(set,variable)+'</div>'+(variable==='t'?'<p>Ovdje je t cijeli argument. U dobiveni interval vrati njegov izraz i obradi obje granice da odrediš x.</p>':'');
    const stages=[['Uvjeti i zadana vrijednost',domain+range],['Pronađi granične kutove',calc],['Odaberi lukove i rubove',arcs],['Zapiši sva rješenja',final]];
    root.querySelector('#neq-explanation-steps').innerHTML=stages.slice(0,neq.step+1).map(([title,html],i)=>`<section class="neq-visual-step"><div class="neq-step-heading"><span class="neq-step-number" aria-hidden="true">${i+1}</span><h3>${title}</h3></div>${html}</section>`).join('');
    root.querySelector('#neq-visual-progress').textContent=`Korak ${neq.step+1} od ${stages.length}`;
    root.querySelector('[data-neq-visual-prev]').disabled=neq.step===0;
    root.querySelector('[data-neq-visual-next]').disabled=neq.step===stages.length-1;
    root.querySelector('[data-neq-visual-next]').textContent=neq.step===stages.length-1?'Postupak dovršen':'Sljedeći korak';
    root.querySelector('.visual-legend').hidden=neq.step<1;
    root.querySelectorAll('[data-neq-fn]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.neqFn===neq.fn)));
  }
  function reductionView(){return `<section class="interactive-card"><h2>Osam formula redukcije</h2><p>Zelena točka T ostaje na kružnici. Usporedi s njom položaje točaka A i B i njihove projekcije.</p><div class="visual-controls"><label>Skupina formula<select id="reduction-group"><option value="pi" ${!reduction.half?'selected':''}>π − t i π + t</option><option value="half" ${reduction.half?'selected':''}>π/2 − t i π/2 + t</option></select></label><label>Projekcije<select id="reduction-projection"><option value="all">Sinus i kosinus</option><option value="sin">Samo sinus</option><option value="cos">Samo kosinus</option></select></label></div><div class="visual-functions" role="group" aria-label="Vidljive točke">${[['all','Sve tri točke'],['A','T i A'],['B','T i B']].map(([mode,label])=>`<button data-reduction-mode="${mode}" aria-pressed="${reduction.mode===mode}">${label}</button>`).join('')}</div><label class="visual-slider" for="reduction-t">Kut t <output id="reduction-output"></output><input id="reduction-t" type="range" min="0" max="${2*Math.PI}" step="${Math.PI/24}" value="${reduction.t}"></label><div class="interactive-canvas reduction-canvas"><button class="text-button" data-expand-visual>Uvećaj kružnicu</button><div id="reduction-circle"></div></div><label class="show-formulas"><input id="reduction-show" type="checkbox" ${reduction.show?'checked':''}>Prikaži formule</label><div id="reduction-formulas" class="formula-grid"></div><p class="method-note">Projekcije su okomite na stvarne osi. Obojene trake kreću iz ishodišta i ostaju priljubljene uz os.</p></section>`;}
  function updateReduction(root){
    root.querySelector('#reduction-output').textContent=S.angle(reduction.t);
    root.querySelector('#reduction-circle').innerHTML=R.svg(reduction.t,reduction.half,reduction.mode,reduction.projection);
    root.querySelector('#reduction-formulas').innerHTML=reduction.show?R.formulas(reduction.half):'';
    root.querySelectorAll('[data-reduction-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.reductionMode===reduction.mode)));
  }
  function bind(root){
    if(root.querySelector('#neq-value')){
      const changed=()=>{neq.step=0;updateInequality(root);};
      root.querySelectorAll('[data-neq-fn]').forEach(b=>b.onclick=()=>{neq.fn=b.dataset.neqFn;changed();});
      root.querySelector('#neq-op').onchange=e=>{neq.op=e.target.value;changed();};
      root.querySelector('#neq-absolute').onchange=e=>{neq.absolute=e.target.checked;changed();};
      root.querySelector('#neq-value').oninput=e=>{neq.y=Number(e.target.value);changed();};
      root.querySelectorAll('[data-exact-value]').forEach(b=>b.onclick=()=>{neq.y=Number(b.dataset.exactValue);root.querySelector('#neq-value').value=String(neq.y);changed();});
      root.querySelector('[data-neq-visual-prev]').onclick=()=>{neq.step=Math.max(0,neq.step-1);updateInequality(root);};
      root.querySelector('[data-neq-visual-next]').onclick=()=>{neq.step=Math.min(3,neq.step+1);updateInequality(root);};
      root.querySelector('[data-neq-visual-restart]').onclick=()=>{neq.step=0;updateInequality(root);};
      updateInequality(root);
    }
    if(root.querySelector('#reduction-t')){
      root.querySelector('#reduction-group').onchange=e=>{reduction.half=e.target.value==='half';updateReduction(root);};
      root.querySelector('#reduction-projection').value=reduction.projection;
      root.querySelector('#reduction-projection').onchange=e=>{reduction.projection=e.target.value;updateReduction(root);};
      root.querySelector('#reduction-t').oninput=e=>{reduction.t=Number(e.target.value);updateReduction(root);};
      root.querySelector('#reduction-show').onchange=e=>{reduction.show=e.target.checked;updateReduction(root);};
      root.querySelectorAll('[data-reduction-mode]').forEach(b=>b.onclick=()=>{reduction.mode=b.dataset.reductionMode;updateReduction(root);});
      updateReduction(root);
    }
    root.querySelectorAll('[data-expand-visual]').forEach(b=>b.onclick=()=>{
      const svg=b.closest('.interactive-canvas').querySelector('svg');if(!svg)return;
      let dialog=document.getElementById('visual-dialog');
      if(!dialog){dialog=document.createElement('dialog');dialog.id='visual-dialog';dialog.className='visual-dialog';dialog.setAttribute('aria-label','Uvećani prikaz brojevne kružnice');dialog.innerHTML='<header><strong>Brojevna kružnica</strong><button type="button">Zatvori</button></header><div class="visual-dialog-body"></div>';document.body.append(dialog);dialog.querySelector('button').onclick=()=>dialog.close();}
      dialog.querySelector('.visual-dialog-body').replaceChildren(svg.cloneNode(true));dialog.showModal();
    });
  }
  window.MODUL_KRUZNICE={
    render(kind,topic){context={topic};return kind==='redukcije'?reductionView():inequalityVisual(topic);},
    bind
  };
})();
