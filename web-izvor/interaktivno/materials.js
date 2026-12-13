/* Existing curriculum order and six source problems. MathML is local and needs no CDN. */
(() => {
  'use strict';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const n = s => `<mn>${esc(s)}</mn>`, i = s => `<mi>${esc(s)}</mi>`, o = s => `<mo>${esc(s)}</mo>`;
  const frac = (a,b) => `<mfrac><mrow>${a}</mrow><mrow>${b}</mrow></mfrac>`;
  const sqrt = s => `<msqrt>${n(s)}</msqrt>`;
  const sub = (s,k) => `<msub>${i(s)}${n(k)}</msub>`;
  const math = s => `<math xmlns="http://www.w3.org/1998/Math/MathML"><mrow>${s}</mrow></math>`;
  const block = (s, cls='') => `<div class="equation-math ${cls}">${math(s)}</div>`;
  const eq = (a,b,cls='') => block(a+o('=')+b,cls);
  const fn = f => `<mi mathvariant="normal">${esc(f)}</mi>${i('x')}`;
  const pi = (a,b=1) => {
    if(a===0)return n(0);
    const sign=a<0?o('−'):'', top=(Math.abs(a)===1?'':n(Math.abs(a)))+i('π');
    return sign+(b===1?top:frac(top,n(b)));
  };
  const value = (key,sign=1) => (sign<0?o('−'):'')+({half:frac(n(1),n(2)),rt3half:frac(sqrt(3),n(2)),rt3third:frac(sqrt(3),n(3)),rt3:sqrt(3),one:n(1)})[key];
  const inverse = (f,arg) => `<msup><mi mathvariant="normal">${f==='tg'||f==='ctg'?'tan':f}</mi><mrow>${o('−')}${n(1)}</mrow></msup>${o('(')}${arg}${o(')')}`;
  const integer = block(i('k')+o('∈')+i('ℤ'),'small');
  function families(bases,period,colors=true){
    const tail=(period===2?n(2):'')+i('k')+i('π');
    return bases.map((b,k)=>eq(bases.length===1?i('x'):sub('x',k+1),pi(...b)+(b[0]===0?'':o('+'))+tail,colors?(k?'red':'blue'):'')).join('')+integer;
  }
  const tasks = [
    {fn:'sin',key:'half',sign:-1,given:n(2)+fn('sin')+o('+')+n(1)+o('=')+n(0),
      algebra:[[n(2)+fn('sin'),o('−')+n(1)],[fn('sin'),value('half',-1)]],
      bases:[[-1,6],[7,6]],period:2, hint:'Sinus je negativan. Prvi kut iz kalkulatora je negativan, a druga je točka u III. kvadrantu.'},
    {fn:'cos',key:'rt3half',sign:1,given:n(2)+fn('cos')+o('−')+sqrt(3)+o('=')+n(0),
      algebra:[[n(2)+fn('cos'),sqrt(3)],[fn('cos'),value('rt3half')]],
      bases:[[1,6],[11,6]],period:2,hint:'Kosinus je pozitivan u I. i IV. kvadrantu. Trebaš obje skupine rješenja.'},
    {fn:'tg',key:'one',sign:-1,given:fn('tg')+o('+')+n(1)+o('=')+n(0),
      algebra:[[fn('tg'),o('−')+n(1)]],bases:[[-1,4]],period:1,
      hint:'Kalkulator za tan⁻¹(−1) vraća negativan kut. Tangens se ponavlja nakon pomaka za π.'},
    {fn:'ctg',key:'rt3third',sign:1,given:sqrt(3)+fn('ctg')+o('−')+n(1)+o('=')+n(0),
      algebra:[[sqrt(3)+fn('ctg'),n(1)],[fn('ctg'),frac(n(1),sqrt(3))],[fn('ctg'),value('rt3third')]],
      bases:[[1,3]],period:1,hint:'Za kalkulator prijeđi na tangens recipročne vrijednosti. Kotangens se ponavlja nakon π.'},
    {fn:'sin',key:'rt3half',sign:-1,given:n(2)+fn('sin')+o('+')+sqrt(3)+o('=')+n(0),
      algebra:[[n(2)+fn('sin'),o('−')+sqrt(3)],[fn('sin'),value('rt3half',-1)]],
      bases:[[-1,3],[4,3]],period:2,hint:'Sinus je negativan. Za drugi kut izračunaj π − (−π/3).'},
    {fn:'tg',key:'rt3',sign:-1,given:fn('tg')+o('+')+sqrt(3)+o('=')+n(0),
      algebra:[[fn('tg'),o('−')+sqrt(3)]],bases:[[-1,3]],period:1,
      hint:'Tangens je negativan, pa kalkulator vraća negativan kut. Za sva rješenja dodaješ kπ.'}
  ];
  tasks.forEach((t,index)=>{
    t.number=index+1;
    t.y=({half:.5,rt3half:Math.sqrt(3)/2,rt3third:1/Math.sqrt(3),rt3:Math.sqrt(3),one:1})[t.key]*t.sign;
    const correct={bases:t.bases,period:t.period,correct:true};
    const wrongSign={bases:t.bases.map(b=>[t.fn==='cos'?b[1]-b[0]:-b[0],b[1]]),period:t.period,correct:false,feedback:'Provjeri predznak zadane vrijednosti i položaj točaka na kružnici.'};
    const missing=t.period===2?
      {bases:[t.bases[0]],period:2,correct:false,feedback:'Prvi kut je dobar, ali nedostaje druga skupina rješenja. Potraži drugu točku s istom koordinatom.'}:
      {bases:t.bases,period:2,correct:false,feedback:'Ovaj zapis preskače polovinu rješenja. Tangens i kotangens ponavljaju se nakon π.'};
    const opts=[correct,wrongSign,missing];
    t.options=opts.slice(index%3).concat(opts.slice(0,index%3));
  });
  window.MODUL_MATH={esc,n,i,o,frac,sqrt,sub,math,block,eq,fn,pi,value,inverse,integer,families};
  window.MODUL_COURSE={
    chapter:{id:'4',title:'Grafovi trigonometrijskih funkcija',description:'Od grafova i svojstava do jednadžbi i nejednadžbi. Odaberi lekciju, prođi postupak i provjeri što razumiješ.'},
    sections:[['obrada','Obrada lekcije'],['rijeseni-zadaci','Riješeni zadaci'],['vjezba','Zadaci za vježbu']],
    lessons:[
      {id:'4.1',title:'Grafovi funkcija sinus i kosinus',description:'Promjene grafa, karakteristične točke i očitavanje vrijednosti.',ready:false},
      {id:'4.2',title:'Grafovi funkcija tangens i kotangens',description:'Domena, prekidi grafa i ponavljanje vrijednosti.',ready:false},
      {id:'4.3',title:'Svojstva trigonometrijskih funkcija',description:'Parnost, predznak, temeljni period i točne vrijednosti.',ready:true,summary:'6 tema · 26 riješenih zadataka · samostalna provjera'},
      {id:'4.4',title:'Primjeri primjene trigonometrijskih funkcija',description:'Povezivanje trigonometrijskih funkcija s konkretnim problemima.',ready:false},
      {id:'4.5',title:'Trigonometrijske jednadžbe',description:'Od osnovnih jednadžbi do kvadratnih, homogenih i grafičkih postupaka.',ready:true,summary:'52 pripremljena postupka · 21 zadatak za obradu'},
      {id:'4.6',title:'Trigonometrijske nejednadžbe',description:'Od osnovnih lukova do kvadratnih nejednadžbi i primjene formula.',ready:true,summary:'7 dijelova · 12 pripremljenih postupaka · 16 zadataka za obradu'}
    ],
    tasks
  };
})();
