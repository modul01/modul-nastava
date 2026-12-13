(() => {
 'use strict';
 const D=window.MODUL_DATA, $=s=>document.querySelector(s), STORAGE='modul-trigonometrija-v1';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const initial=()=>({view:'learn',lesson:0,steps:{},answers:{},quizIndex:0,quizDone:false});
 let state=initial();try{const old=JSON.parse(localStorage.getItem(STORAGE));if(old&&old.answers&&old.steps)state={...state,...old};}catch{}
 if(!['learn','quiz','solutions'].includes(state.view))state.view='learn';
 state.lesson=Math.min(Math.max(Number(state.lesson)||0,0),D.lessons.length-1);
 const save=()=>{try{localStorage.setItem(STORAGE,JSON.stringify(state));}catch{}};
 const math=(tex,inline=false)=>{const a=D.math[tex];if(!a)return `<span>${esc(tex)}</span>`;return `<span class="math${inline?' math-inline':''}"><img src="${a.src}" width="${a.width*1.14}" height="${a.height*1.14}" alt="${esc(tex)}" loading="lazy"></span>`;};
 const block=b=>b.math?math(b.math):`<p>${esc(b.text)}</p>`;
 const answer=q=>state.answers[q.id]||{selected:null,input:'',attempts:0,solved:false,helped:false,feedback:'',feedbackType:'',hint:false};
 const complete=l=>l.questions.every(q=>answer(q).solved);
 const doneCount=()=>D.lessons.filter(complete).length;
 const graphState={parity:'cos',point:Math.PI/3,kind:'sin',b:1,a:1,angle:2*Math.PI/3};
 let resizeObserver;

 // A small expression grammar accepts mathematical input without executing code.
 function parseMath(input){
  if(typeof input!=='string'||input.length>140)throw Error('Zapis je predugačak.');
  let s=input.toLowerCase().trim().replace(/\\pi/g,'pi').replace(/π/g,'pi').replace(/[−–]/g,'-').replace(/,/g,'.').replace(/[×·]/g,'*').replace(/√\s*(\d+(?:\.\d+)?)/g,'sqrt($1)').replace(/√/g,'sqrt').replace(/sqrt\s*(\d+(?:\.\d+)?)/g,'sqrt($1)').replace(/\s+/g,'');
  if(!s)throw Error('Najprije upiši odgovor.');
  const tokens=s.match(/sqrt|pi|(?:\d+(?:\.\d*)?|\.\d+)|[()+\-*/^]/g)||[];
  if(tokens.join('')!==s)throw Error('Koristi brojeve, pi, sqrt i računske znakove.');
  let i=0;
  function primary(){const t=tokens[i++];if(t==='('){const v=expression();if(tokens[i++]!==')')throw Error('Provjeri zagrade.');return v;}if(t==='pi')return Math.PI;if(t==='sqrt'){if(tokens[i++]!=='(')throw Error('Korijen napiši kao sqrt(3).');const v=expression();if(tokens[i++]!==')')throw Error('Provjeri zagrade.');if(v<0)throw Error('Pod korijenom treba biti nenegativan broj.');return Math.sqrt(v);}if(t&&/^\d|^\./.test(t))return Number(t);throw Error('Provjeri zapis broja.');}
  function power(){let v=primary();if(tokens[i]==='^'){i++;v=Math.pow(v,unary());}return v;}
  function unary(){if(tokens[i]==='+'){i++;return unary();}if(tokens[i]==='-'){i++;return -unary();}return power();}
  function term(){let v=unary();while(i<tokens.length){let op=tokens[i];if(op==='*'||op==='/'){i++;const w=unary();v=op==='*'?v*w:v/w;}else if(op==='('||op==='pi'||op==='sqrt'||/^(\d|\.)/.test(op)){v*=unary();}else break;}return v;}
  function expression(){let v=term();while(tokens[i]==='+'||tokens[i]==='-'){const op=tokens[i++],w=term();v=op==='+'?v+w:v-w;}return v;}
  const result=expression();if(i!==tokens.length||!Number.isFinite(result))throw Error('Provjeri zapis i nazivnik.');return result;
 }
 window.MODUL_PARSE=parseMath;

 function sidebar(){return `<aside class="lesson-sidebar"><p class="sidebar-label">Tvoj put kroz cjelinu</p><div class="lesson-list">${D.lessons.map((l,i)=>`<button class="lesson-nav ${i===state.lesson?'active':''} ${complete(l)?'complete':''}" data-lesson="${i}" ${i===state.lesson?'aria-current="step"':''}><span class="lesson-num">${complete(l)?'✓':String(i+1).padStart(2,'0')}</span><span>${esc(l.title)}</span></button>`).join('')}</div><div class="lesson-progress">${doneCount()} od ${D.lessons.length} tema odrađeno<div class="track"><span style="width:${doneCount()/D.lessons.length*100}%"></span></div>Pokušaj prije otvaranja rješenja.</div></aside>`;}
 function graphUI(type){
  if(type==='parity')return `<div class="graph-panel"><div class="graph-tabs">${[['cos','cos x'],['sin','sin x'],['mixed','sin x + cos x']].map(([key,title])=>`<button class="chip ${graphState.parity===key?'active':''}" data-parity="${key}" aria-pressed="${graphState.parity===key}">${title}</button>`).join('')}</div><canvas class="chart" id="graph" role="img" aria-label="Graf za usporedbu vrijednosti pri x i minus x"></canvas><label class="range-control">Kut x <input id="point-range" type="range" min="0.2" max="3" step="0.05" value="${graphState.point}"></label><p class="graph-caption" id="graph-caption"></p></div>`;
  if(type==='period')return `<div class="graph-panel"><div class="graph-controls"><label><span class="sr-only">Funkcija </span><select id="graph-kind">${[['sin','sinus'],['cos','kosinus'],['tg','tangens'],['ctg','kotangens']].map(([value,label])=>`<option value="${value}" ${graphState.kind===value?'selected':''}>${label}</option>`).join('')}</select></label></div><canvas class="chart" id="graph" role="img" aria-label="Interaktivni graf za promjenu koeficijenata A i B"></canvas><label class="range-control">A <input id="a-range" type="range" min="-3" max="3" step="0.5" value="${graphState.a}"><output id="a-output">${graphState.a}</output></label><label class="range-control">B <input id="b-range" type="range" min="-4" max="4" step="0.25" value="${graphState.b}"><output id="b-output">${graphState.b}</output></label><div class="period-value" id="period-value"></div><p class="graph-caption">Promijeni A, zatim B. Promatraj što mijenja visinu, a što razmak ponavljanja. Prekidi označavaju točke izvan domene.</p></div>`;
  return `<div class="graph-panel"><canvas class="chart" id="graph" role="img" aria-label="Jedinična kružnica s kutom i predznacima sinusa i kosinusa"></canvas><label class="range-control">Kut <input id="angle-range" type="range" min="-6.28318530718" max="6.28318530718" step="0.261799387799" value="${graphState.angle}"></label><p class="graph-caption" id="graph-caption"></p></div>`;
 }
 function tutor(q,index,total,mode){
  const a=answer(q);
  let options=q.kind==='number'?`<label class="sr-only" for="number-answer">Tvoj odgovor</label><input id="number-answer" class="number-input" type="text" inputmode="text" autocomplete="off" placeholder="Upiši odgovor" value="${esc(a.input)}" ${a.solved?'disabled':''}><div class="math-keys"><button data-insert="pi" ${a.solved?'disabled':''}>π</button><button data-insert="sqrt(3)" ${a.solved?'disabled':''}>√3</button><button data-insert="/" ${a.solved?'disabled':''}>/</button></div><p class="input-help">Možeš pisati 2*pi/3, -sqrt(3)/2 ili običan razlomak.</p>`:`<div class="choices" role="group" aria-label="Ponuđeni odgovori">${q.options.map((o,i)=>`<button class="choice ${a.selected===i?'selected':''}" data-choice="${i}" aria-pressed="${a.selected===i}" ${a.solved?'disabled':''}><span class="radio-circle" aria-hidden="true"></span><span>${o.math?math(o.math,true):esc(o.text)}</span></button>`).join('')}</div>`;
  return `<section class="card tutor" data-question="${q.id}" data-mode="${mode}"><div class="tutor-head"><p class="eyebrow">${mode==='quiz'?'Samostalna provjera':'Tvoj red'}</p><span class="step-label">${index+1} / ${total}</span></div><p class="tutor-prompt">${esc(q.prompt)}</p>${q.math?math(q.math):''}${options}${a.hint?`<p class="hint">${esc(q.hint)}</p>`:''}<div class="feedback ${a.feedbackType==='correct'?'correct':a.feedbackType==='help'?'help':''}" role="status" aria-live="polite">${esc(a.feedback)}</div><div class="tutor-actions">${!a.solved?'<button class="primary" id="check">Provjeri korak</button>':`<button class="primary" id="next-question">${index===total-1?(mode==='quiz'?'Pogledaj rezultat':'Završi temu'):'Sljedeći korak'}</button>`}</div><div class="help-row"><button class="text-button" id="hint" ${a.solved?'disabled':''}>Ne znam još</button><button class="text-button" id="show-step" ${a.solved?'disabled':''}>Pokaži ovaj korak</button></div></section>`;
 }
 function lessonView(){
  const l=D.lessons[state.lesson],idx=Math.min(state.steps[l.id]||0,l.questions.length),finished=idx===l.questions.length;
  return `<div class="learn-layout">${sidebar()}<article class="lesson-content"><div class="lesson-top"><p class="eyebrow">Tema ${state.lesson+1} od ${D.lessons.length}</p><span class="time">${l.minutes}</span></div><h2>${esc(l.subtitle)}</h2><p class="lead">${esc(l.intro)}</p><div class="learning-columns"><section class="card explain">${l.blocks.map(block).join('')}<div class="remember">${esc(l.remember)}</div>${graphUI(l.graph)}<details class="example"><summary>Prođi riješeni primjer</summary><div class="example-inner"><h3>${esc(l.example.title)}</h3>${math(l.example.math)}${l.example.steps.map(block).join('')}</div></details></section>${finished?`<section class="card tutor complete-panel"><p class="eyebrow">Tema odrađena</p><h3>Sad isti postupak pokušaj samostalno.</h3><p>Prošao si sva tri koraka ove teme. Za provjeru razumijevanja riješi završnu provjeru bez otvaranja rješenja.</p><button class="primary" id="continue">${state.lesson<D.lessons.length-1?'Nastavi na sljedeću temu':'Otvori završnu provjeru'}</button><div class="help-row"><button class="text-button" id="review-lesson">Ponovno prođi korake</button></div></section>`:tutor(l.questions[idx],idx,l.questions.length,'learn')}</div><div class="lesson-bottom"><button class="secondary" id="previous-lesson" ${state.lesson===0?'disabled':''}>Prethodna tema</button><button class="secondary" id="next-lesson">${state.lesson<D.lessons.length-1?'Sljedeća tema':'Završna provjera'}</button></div></article></div>`;
 }
 function quizResult(){
  const score=D.quiz.filter(q=>answer(q).firstCorrect===true).length;
  const missed=D.quiz.filter(q=>!answer(q).firstCorrect);
  const map={z1:0,z2:0,z3:2,z4:2,z5:2,z6:3,z7:1,z8:4,z9:5,z10:0};
  const counts={};for(const q of missed)counts[map[q.id]]=(counts[map[q.id]]||0)+1;
  const recommend=Object.keys(counts).sort((a,b)=>counts[b]-counts[a]);
  return `<div class="quiz-wrap"><section class="card"><p class="eyebrow">Završna provjera</p><h2>${score===10?'Svi su koraci samostalno točni.':score>=7?'Većinu postupaka primjenjuješ samostalno.':'Vratimo se na korake koji još zapinju.'}</h2><div class="score">${score}<span style="font-size:30px;color:var(--muted)"> / 10</span></div><p>Ovo je broj odgovora točnih iz prvog pokušaja, bez otvaranja pomoći. Ispravci nakon podsjetnika vrijedan su dio vježbe.</p>${missed.length?`<div class="quiz-topics"><h3>Ovo još ponovi</h3>${recommend.map(i=>`<p><button class="text-button" data-lesson="${i}">${esc(D.lessons[i].title)}</button></p>`).join('')}</div>`:'<p>Za sljedeći korak uzmi sličan zadatak iz PDF-a i napiši cijeli postupak.</p>'}<button class="primary" id="retry-quiz">Ponovi provjeru</button><details class="example"><summary>Pregled svih odgovora</summary>${D.quiz.map((q,i)=>`<div class="part"><h4>${i+1}. ${esc(q.prompt)}</h4>${q.math?math(q.math):''}<p>${esc(q.why)}</p><p class="solution-source">${answer(q).firstCorrect?'Točno iz prvog pokušaja.':'Ponovi ovaj korak bez pomoći.'}</p></div>`).join('')}</details></section></div>`;
 }
 function quizView(){if(state.quizDone)return quizResult();const index=Math.min(state.quizIndex,D.quiz.length-1);return `<div class="quiz-wrap"><div class="quiz-head"><p class="eyebrow">Tvoj samostalni pokušaj</p><h2>Provjeri što razumiješ.</h2><p>Prvo pokušaj bez pomoći. Kad zapneš, možeš otvoriti podsjetnik. U rezultatu se posebno broje odgovori točni iz prvog pokušaja.</p><div class="track"><span style="width:${index/D.quiz.length*100}%"></span></div></div>${tutor(D.quiz[index],index,D.quiz.length,'quiz')}</div>`;}
 function resultHTML(value){return /[\\=^_{}]/.test(value)?math(value):`<p>${esc(value)}</p>`;}
 function taskHTML(task){return `<details class="solution" data-task-number="${task.number}"><summary>${task.number}. ${esc(task.title)}</summary><div class="solution-body"><p class="solution-source">Završni zadatak ${task.number} · otisnuta str. ${task.source_page}</p>${task.note?`<p class="solution-note">${esc(task.note)}</p>`:''}${task.graph?`<img class="solution-graph" src="assets/${task.graph}" alt="Izvorni grafovi za zadatak ${task.number}" loading="lazy">`:''}${task.parts.map(p=>`<div class="part">${p.label?`<h4>${esc(p.label)}</h4>`:''}${p.formula?math(p.formula):''}${p.conditions.length?`<div class="conditions"><span>Uvjeti</span>${p.conditions.map(x=>math(x)).join('')}</div>`:''}${p.steps.map(block).join('')}<div class="result"><strong>Rješenje</strong>${resultHTML(p.result)}</div>${p.note?`<p class="solution-note">${esc(p.note)}</p>`:''}</div>`).join('')}</div></details>`;}
 let solutionSearch='',solutionGroup='all';
 function solutionsView(){return `<section><div class="solutions-head"><div><p class="eyebrow">Postupci iz priloženog gradiva</p><h2>Rješenja, korak po korak.</h2><p>Ovdje su svi završni zadatci 1–26. Prije otvaranja pokušaj sam. Uvjeti i zaključak odvojeni su od računa.</p></div><a class="secondary" href="Svojstva_trigonometrijskih_funkcija_obrada.pdf" target="_blank" rel="noopener">Otvori cijeli PDF</a></div><div class="solution-tools"><input class="search" id="solution-search" aria-label="Traži zadatak" placeholder="Broj zadatka ili pojam" value="${esc(solutionSearch)}"><select id="solution-group" aria-label="Područje zadataka"><option value="all">Sva područja</option><option value="parity">Parnost i predznaci (1–10)</option><option value="period">Periodičnost (11–22)</option><option value="exact">Točne vrijednosti (23–26)</option></select></div><div id="solution-list"></div><details class="solution extra-source"><summary>Uvodni zadatci 1–7 i dodatak</summary><div class="solution-body">${D.source.intro_tasks.map(p=>`<div class="part"><h3>${esc(p.label)}</h3><p>${esc(p.text)}</p>${p.math.map(x=>math(x)).join('')}<p class="solution-note">${esc(p.note)}</p></div>`).join('')}</div></details><details class="solution"><summary>Točno ili netočno · svih 11 pitalica</summary><div class="solution-body">${D.source.pitfalls.map(p=>`<div class="part"><h4>${p.label}. ${esc(p.claim)}</h4><div class="result"><strong>${esc(p.answer)}</strong></div><p>${esc(p.reason)}</p></div>`).join('')}</div></details></section>`;}
 function filterSolutions(){const search=solutionSearch.trim().toLocaleLowerCase('hr');const list=D.source.tasks.filter(t=>(solutionGroup==='all'||solutionGroup==='parity'&&t.number<=10||solutionGroup==='period'&&t.number>=11&&t.number<=22||solutionGroup==='exact'&&t.number>=23)&&(!search||String(t.number)===search||t.title.toLocaleLowerCase('hr').includes(search)));$('#solution-list').innerHTML=list.length?list.map(taskHTML).join(''):'<p class="empty">Nema takvog zadatka. Pokušaj s brojem od 1 do 26 ili kraćim pojmom.</p>';}
 function activeQuestion(){if(state.view==='quiz')return D.quiz[Math.min(state.quizIndex,D.quiz.length-1)];const l=D.lessons[state.lesson];return l.questions[state.steps[l.id]||0];}
 function setChoice(index){const q=activeQuestion(),a=answer(q);if(a.solved)return;a.selected=index;a.feedback='';state.answers[q.id]=a;save();render();}
 function check(){const q=activeQuestion(),a=answer(q);if(a.solved)return;
  let correct=false;
  if(q.kind==='number'){
   a.input=$('#number-answer').value;
   try{const parsed=parseMath(a.input);correct=Math.abs(parsed-q.value)<1e-8*Math.max(1,Math.abs(q.value));}catch(e){a.feedback=e.message+' Primjer: 2*pi/3.';a.feedbackType='wrong';state.answers[q.id]=a;save();render();return;}
  }else{if(a.selected===null){a.feedback='Najprije odaberi odgovor koji želiš provjeriti.';a.feedbackType='help';state.answers[q.id]=a;render();return;}correct=a.selected===q.answer;}
  if(a.firstCorrect===undefined)a.firstCorrect=correct&&!a.helped&&a.attempts===0;
  a.attempts++;a.solved=correct;a.feedback=correct?q.why:q.wrong;a.feedbackType=correct?'correct':'wrong';
  if(!correct&&a.attempts>=2){a.hint=true;a.helped=true;a.feedback+=' Zastanimo na podsjetniku ispod pitanja.';}
  state.answers[q.id]=a;save();render();
 }
 function help(show){const q=activeQuestion(),a=answer(q);if(a.solved)return;if(q.kind==='number'&&$('#number-answer'))a.input=$('#number-answer').value;a.helped=true;a.hint=true;a.firstCorrect=false;
  if(show){a.solved=true;a.feedback=q.why.replace(/^Točno\.\s*/,'')+' Sad nastavi na sljedeći korak i pokušaj ga riješiti sam.';a.feedbackType='help';}else{a.feedback='U redu. Pročitaj podsjetnik i pokušaj ovaj korak ponovno.';a.feedbackType='help';}
  state.answers[q.id]=a;save();render();
 }
 function nextQuestion(){if(state.view==='quiz'){if(state.quizIndex===D.quiz.length-1)state.quizDone=true;else state.quizIndex++;}else{const l=D.lessons[state.lesson];state.steps[l.id]=Math.min((state.steps[l.id]||0)+1,l.questions.length);}save();render();}
 function goLesson(i,scroll=true){state.lesson=Number(i);state.view='learn';save();render();if(scroll)$('#main').scrollIntoView({block:'start',behavior:'smooth'});}
 function nextLesson(){if(state.lesson<D.lessons.length-1)goLesson(state.lesson+1);else{state.view='quiz';save();render();$('#main').scrollIntoView({block:'start'});}}
 function bind(){
  document.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>goLesson(b.dataset.lesson));
  document.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>setChoice(Number(b.dataset.choice)));
  if($('#check'))$('#check').onclick=check;if($('#next-question'))$('#next-question').onclick=nextQuestion;
  if($('#hint'))$('#hint').onclick=()=>help(false);if($('#show-step'))$('#show-step').onclick=()=>help(true);
  if($('#continue'))$('#continue').onclick=nextLesson;if($('#next-lesson'))$('#next-lesson').onclick=nextLesson;
  if($('#previous-lesson'))$('#previous-lesson').onclick=()=>goLesson(state.lesson-1);
  if($('#review-lesson'))$('#review-lesson').onclick=()=>{const l=D.lessons[state.lesson];for(const q of l.questions)delete state.answers[q.id];state.steps[l.id]=0;save();render();};
  if($('#retry-quiz'))$('#retry-quiz').onclick=()=>{for(const q of D.quiz)delete state.answers[q.id];state.quizIndex=0;state.quizDone=false;save();render();};
  if($('#number-answer')){$('#number-answer').onkeydown=e=>{if(e.key==='Enter')check();};$('#number-answer').oninput=e=>{const q=activeQuestion(),a=answer(q);a.input=e.target.value;state.answers[q.id]=a;save();};}
  document.querySelectorAll('[data-insert]').forEach(b=>b.onclick=()=>{const inp=$('#number-answer');if(!inp||inp.disabled)return;const start=inp.selectionStart??inp.value.length,end=inp.selectionEnd??start;inp.value=inp.value.slice(0,start)+b.dataset.insert+inp.value.slice(end);inp.focus();inp.setSelectionRange(start+b.dataset.insert.length,start+b.dataset.insert.length);inp.dispatchEvent(new Event('input',{bubbles:true}));});
  if($('#solution-search')){$('#solution-group').value=solutionGroup;$('#solution-search').oninput=e=>{solutionSearch=e.target.value;filterSolutions();};$('#solution-group').onchange=e=>{solutionGroup=e.target.value;filterSolutions();};filterSolutions();}
  bindGraph();
 }
 function render(){if(resizeObserver)resizeObserver.disconnect();$('#main').innerHTML=state.view==='quiz'?quizView():state.view==='solutions'?solutionsView():lessonView();document.querySelectorAll('[data-view]').forEach(b=>{b.classList.toggle('active',b.dataset.view===state.view);b.setAttribute('aria-current',b.dataset.view===state.view?'page':'false');});bind();}
 function piLabel(v){const coefficient=v/Math.PI;if(Math.abs(coefficient)<1e-10)return '0';let best={n:0,d:1,error:Infinity};for(let d=1;d<=120;d++){const n=Math.round(coefficient*d),error=Math.abs(coefficient-n/d);if(error<best.error)best={n,d,error};if(error<1e-9)break;}if(best.error>1e-7)return coefficient.toFixed(3).replace('.',',')+'π';const {n,d}=best;return (n===1?'':n===-1?'-':n)+'π'+(d===1?'':'/'+d);}
 function bindGraph(){if(!$('#graph'))return;
  document.querySelectorAll('[data-parity]').forEach(b=>b.onclick=()=>{graphState.parity=b.dataset.parity;document.querySelectorAll('[data-parity]').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b));});drawGraph();});
  for(const [id,key] of [['point-range','point'],['angle-range','angle'],['a-range','a'],['b-range','b']]){if($('#'+id))$('#'+id).oninput=e=>{graphState[key]=Number(e.target.value);if($('#'+key+'-output'))$('#'+key+'-output').textContent=String(graphState[key]).replace('.',',');drawGraph();};}
  if($('#graph-kind'))$('#graph-kind').onchange=e=>{graphState.kind=e.target.value;drawGraph();};
  resizeObserver=new ResizeObserver(drawGraph);resizeObserver.observe($('#graph'));drawGraph();
 }
 function drawGraph(){const c=$('#graph');if(!c)return;const l=D.lessons[state.lesson],type=l.graph,dpr=Math.min(window.devicePixelRatio||1,2),w=c.clientWidth,h=w/1.65;c.width=w*dpr;c.height=h*dpr;const ctx=c.getContext('2d');ctx.scale(dpr,dpr);ctx.clearRect(0,0,w,h);const pad={l:26,r:14,t:18,b:29},pw=w-pad.l-pad.r,ph=h-pad.t-pad.b;
  let xmin=-2*Math.PI,xmax=2*Math.PI,ymin=-3.5,ymax=3.5;if(type==='parity'){ymin=-1.9;ymax=1.9;}if(type==='quadrant'){xmin=-1.35;xmax=1.35;ymin=-1.35;ymax=1.35;}
  const X=x=>pad.l+(x-xmin)/(xmax-xmin)*pw,Y=y=>pad.t+(ymax-y)/(ymax-ymin)*ph;
  ctx.lineWidth=.6;ctx.strokeStyle='#e3e7f0';
  if(type!=='quadrant'){for(let x=-2*Math.PI;x<=2*Math.PI+.001;x+=Math.PI/2){ctx.beginPath();ctx.moveTo(X(x),pad.t);ctx.lineTo(X(x),h-pad.b);ctx.stroke();}for(let y=Math.ceil(ymin);y<=ymax;y++){ctx.beginPath();ctx.moveTo(pad.l,Y(y));ctx.lineTo(w-pad.r,Y(y));ctx.stroke();}}
  ctx.strokeStyle='#748297';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad.l,Y(0));ctx.lineTo(w-pad.r,Y(0));ctx.moveTo(X(0),pad.t);ctx.lineTo(X(0),h-pad.b);ctx.stroke();ctx.fillStyle='#66758a';ctx.font='11px system-ui';ctx.textAlign='center';
  if(type!=='quadrant'){for(const x of [-2*Math.PI,-Math.PI,Math.PI,2*Math.PI])ctx.fillText(piLabel(x),X(x),h-8);for(let y=Math.ceil(ymin);y<=ymax;y++)if(y)ctx.fillText(String(y),X(0)-12,Y(y)+4);}
  ctx.fillText('x',w-8,Y(0)-7);ctx.fillText('y',X(0)+10,12);
  if(type==='quadrant'){
   const scale=Math.min(pw,ph)/2.7,cx=X(0),cy=Y(0),angle=graphState.angle;ctx.beginPath();ctx.ellipse(cx,cy,scale,scale,0,0,2*Math.PI);ctx.strokeStyle='#b8c5d8';ctx.lineWidth=1.5;ctx.stroke();
   const px=cx+Math.cos(angle)*scale,py=cy-Math.sin(angle)*scale;ctx.setLineDash([4,3]);ctx.strokeStyle='#a995e9';ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px,cy);ctx.lineTo(cx,cy);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(px,py);ctx.strokeStyle='#6648db';ctx.lineWidth=2;ctx.stroke();ctx.beginPath();ctx.arc(px,py,4,0,2*Math.PI);ctx.fillStyle='#cc624c';ctx.fill();
   ctx.fillStyle='#66758a';ctx.fillText('1',cx+scale+8,cy+13);ctx.fillText('−1',cx-scale-8,cy+13);ctx.fillText('1',cx+10,cy-scale-5);ctx.fillText('−1',cx+13,cy+scale+12);
   const a=((angle%(2*Math.PI))+2*Math.PI)%(2*Math.PI),sn=Math.sin(angle),cs=Math.cos(angle),axis=Math.abs(sn)<1e-6||Math.abs(cs)<1e-6;
   $('#graph-caption').textContent=`Kut ${piLabel(angle)} · ${axis?'kut je na osi':(a<Math.PI/2?'I.':a<Math.PI?'II.':a<3*Math.PI/2?'III.':'IV.')+' kvadrant'}. Sinus ${Math.abs(sn)<1e-6?'je 0':sn>0?'je pozitivan':'je negativan'}, kosinus ${Math.abs(cs)<1e-6?'je 0':cs>0?'je pozitivan':'je negativan'}.`;return;
  }
  if(type==='period'&&['tg','ctg'].includes(graphState.kind)&&graphState.b!==0){const {kind,b,a}=graphState;for(let k=-30;k<=30;k++){const pole=((kind==='tg'?Math.PI/2:0)+k*Math.PI)/b;if(pole<xmin||pole>xmax)continue;ctx.save();ctx.strokeStyle='#c9bfdc';ctx.lineWidth=.8;ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(X(pole),pad.t);ctx.lineTo(X(pole),h-pad.b);ctx.stroke();ctx.restore();}}
  let fun;
  if(type==='parity')fun=x=>graphState.parity==='cos'?Math.cos(x):graphState.parity==='sin'?Math.sin(x):Math.sin(x)+Math.cos(x);
  else{const k=graphState.kind,b=graphState.b,a=graphState.a;fun=x=>{const arg=b*x;if(k==='tg'&&Math.abs(Math.cos(arg))<1e-6||k==='ctg'&&Math.abs(Math.sin(arg))<1e-6)return NaN;return a*(k==='sin'?Math.sin(arg):k==='cos'?Math.cos(arg):k==='tg'?Math.tan(arg):1/Math.tan(arg));};}
  ctx.save();ctx.beginPath();ctx.rect(pad.l,pad.t,pw,ph);ctx.clip();ctx.beginPath();ctx.strokeStyle='#6648db';ctx.lineWidth=2.2;let previous=null;
  for(let px=0;px<=pw;px++){const x=xmin+px/pw*(xmax-xmin),y=fun(x),yp=Y(y);if(!Number.isFinite(y)||y<ymin-1||y>ymax+1||previous!==null&&Math.abs(yp-previous)>ph*.45){ctx.moveTo(X(x),yp);previous=null;continue;}if(previous===null)ctx.moveTo(X(x),yp);else ctx.lineTo(X(x),yp);previous=yp;}ctx.stroke();ctx.restore();
  if(type==='parity'){const x=graphState.point;for(const [v,col] of [[x,'#cc624c'],[-x,'#256c58']]){ctx.beginPath();ctx.arc(X(v),Y(fun(v)),4,0,2*Math.PI);ctx.fillStyle=col;ctx.fill();ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(X(v),Y(0));ctx.lineTo(X(v),Y(fun(v)));ctx.strokeStyle=col;ctx.lineWidth=1;ctx.stroke();ctx.setLineDash([]);}const name=graphState.parity==='cos'?'Kosinus: vrijednosti su jednake.':graphState.parity==='sin'?'Sinus: vrijednosti su suprotne.':'Zbroj: vrijednosti nisu uvijek ni jednake ni suprotne.';$('#graph-caption').textContent=`${name} f(x) ≈ ${fun(x).toFixed(2).replace('.',',')}; f(−x) ≈ ${fun(-x).toFixed(2).replace('.',',')}.`;}
  else{const {a,b,kind}=graphState;let label;if(b===0&&kind==='ctg')label='Za B = 0 kotangens nije definiran.';else if(b===0||a===0&&['sin','cos'].includes(kind))label='Funkcija je konstantna na R; nema najmanji pozitivni period.';else{const period=(kind==='sin'||kind==='cos'?2*Math.PI:Math.PI)/Math.abs(b);label=(a===0?'Vrijednost je 0, ali početna domena ostaje. Zbog ponavljanja domene P₀ = ':'Temeljni period P₀ = ')+piLabel(period);if(a===0){for(let k=-30;k<=30;k++){const pole=((kind==='tg'?Math.PI/2:0)+k*Math.PI)/b;if(pole<xmin||pole>xmax)continue;ctx.beginPath();ctx.arc(X(pole),Y(0),3,0,2*Math.PI);ctx.fillStyle='#fcfcff';ctx.fill();ctx.strokeStyle='#6648db';ctx.lineWidth=1.4;ctx.stroke();}}if(period<=xmax){ctx.strokeStyle='#cc624c';ctx.lineWidth=1.5;const yp=pad.t+8;ctx.beginPath();ctx.moveTo(X(0),yp);ctx.lineTo(X(period),yp);ctx.moveTo(X(0),yp-4);ctx.lineTo(X(0),yp+4);ctx.moveTo(X(period),yp-4);ctx.lineTo(X(period),yp+4);ctx.stroke();}}$('#period-value').textContent=label;}
 }
 document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{state.view=b.dataset.view;save();render();});
 $('#about').onclick=()=>$('#about-dialog').showModal();$('#about-dialog .close').onclick=()=>$('#about-dialog').close();
 $('#about-dialog').onclick=e=>{if(e.target===$('#about-dialog'))$('#about-dialog').close();};
 $('#reset').onclick=()=>{state=initial();save();render();};
 render();
})();
