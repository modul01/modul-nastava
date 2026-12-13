/* MODUL — prikaz nastavnog sadržaja. Matematičke zapise ne uređujemo ovdje.
   Izvor je baza/sadrzaj, a podaci.js automatski nastaje pri izgradnji. */
'use strict';
const D=window.MODUL;
const $=s=>document.querySelector(s);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tekst=x=>x?`<div class="mathtext">${esc(x.tex)}</div>`:'';
const urlV6='https://modul-trigonometrija-melita-20261210.mvidov-zd.chatgpt.site';
// Postavke iz univerzalnih JSON predložaka; isti izvor koristi i Studio.
const P=D.postavke;
function primijeniPostavke(){
 const d=P.dizajn, l=P.lekcija, z=P.zadatak, root=document.documentElement;
 const font={system:'system-ui, sans-serif',arial:'Arial, sans-serif',georgia:'Georgia, serif',verdana:'Verdana, sans-serif'};
 root.style.setProperty('--font-obitelj',font[d.font]||font.system);
 for(const [k,v] of Object.entries({'--naglasak':d.boja_naglaska,'--pozadina':d.boja_pozadine,'--tekst':d.boja_teksta,'--gumb-tekst':d.boja_gumba_tekst,'--font-tekst':d.velicina_teksta+'px','--font-matematika':d.velicina_matematike+'px','--rub-gumba':d.rub_gumba+'px','--visina-gumba':d.visina_gumba+'px','--razmak':d.razmak+'px','--sirina-stranice':d.sirina_stranice+'px','--stupci-racunalo':l.stupci_racunalo,'--stupci-tablet':l.stupci_tablet,'--stupci-mobitel':l.stupci_mobitel}))root.style.setProperty(k,v);
 const uredaj=innerWidth<=680?'mobitel':innerWidth<=1024?'tablet':'racunalo';
 const iznimka=D.zadaci.find(t=>t.id===state.task)?.iznimke?.[uredaj];
 const u={...z[uredaj],...iznimka};
 root.dataset.uredaj=uredaj;root.dataset.podsjetnik=u.podsjetnik;root.dataset.navigacija=u.navigacija;root.dataset.gumbi=z.polozaj_gumba;root.dataset.vizualizacija=z.prikaz_vizualizacije;root.style.setProperty('--udio',u.udio_postupka/100);root.style.setProperty('--udio-podsjetnik',(100-u.udio_postupka)+'%');
 const main=document.querySelector('main');for(const id of l.redoslijed_sekcija)main.append(document.getElementById(id));
}
window.addEventListener('resize',primijeniPostavke);
const state={cjelina:'4.3',lekcija:null,tab:'obrada',task:null,part:0,step:0,practice:false,method:0,search:'',answers:{}};
const status={za_prijenos:'Čeka prijenos',materijal_dostupan:'Materijal dostupan',uvoz_v3:'Uvezeno iz V3',djelomicni_uvoz:'Djelomičan prijenos',ceka_izvoz_v6:'Čeka izvoz V6',uvezeno_za_provjeru:'Uvezeno – provjera prije objave',stariji_prototip:'Stariji prototip – za usporedbu',objavljeno:'Objavljeno',neobradeno:'Čeka postupak'};
function typeset(){
 const target=$('#sadrzaj');
 const renderId=++typesetVersion;
 window.MathJax?.startup?.promise?.then(()=>{
   if(renderId===typesetVersion)return MathJax.typesetPromise([target]);
 }).catch(console.error);
}
let typesetVersion=0;
function btn(label,action,value,active=false){return `<button type="button" data-action="${esc(action)}" data-value="${esc(value)}" class="${active?'active':''}">${esc(label)}</button>`;}
function link(h,t){return `<a href="${esc(h)}" target="_blank" rel="noopener">${esc(t)}</a>`;}
function lessonList(){return D.lekcije.filter(l=>l.cjelina===state.cjelina)}
function current(){return D.lekcije.find(l=>l.id===state.lekcija)}
function tasks(){return D.zadaci.filter(t=>t.lekcije.includes(state.lekcija))}
function visualPath(v){
 const path=v.parametri?.datoteka;
 return path && (v.id==='VIZ-SV-SLIKA'?'prikazi/v3/assets/'+path:path);
}
function visual(v){
 const path=visualPath(v);
 return path?`<figure class="step-visual"><img src="${esc(path)}" alt="Grafički prikaz uz zadatak" loading="lazy">${btn('Uvećaj prikaz','uvećaj',path)}${v.parametri?.opis?`<figcaption>${esc(v.parametri.opis)}</figcaption>`:''}</figure>`:'';
}
function visuals(items){
 if(!items.some(v=>v.parametri?.pogled))return items.map(visual).join('');
 return `<div class="visual-views">${visual(items[0])}<label>Prikaz grafa <select data-visual-view>${items.map(v=>`<option value="${esc(visualPath(v))}" data-caption="${esc(v.parametri.opis||'')}">${esc(v.parametri.pogled)}</option>`).join('')}</select></label></div>`;
}
function lessonVisual(l){
 if(D.objava)return '';
 switch(l.vizualizacija){
 case 'parnost': return MODUL_PARITY.html();
 case 'grafovi': return MODUL_GRAFOVI.html(l.oznaka);
 case 'redukcije': case 'nejednadzbe': return MODUL_KRUZNICE.render(l.vizualizacija,l.oznaka.split('.').at(-1));
 case 'osnovne': return `<iframe class="circle-frame" title="Kalkulator i brojevna kružnica" src="prikazi/v3/jednadzbe/index.html"></iframe>`;
 default: return '';
 }
}
function bindLessonVisual(l){
 const root=$('#sadrzaj');
 if(l.vizualizacija==='parnost')MODUL_PARITY.init();
 if(l.vizualizacija==='grafovi')MODUL_GRAFOVI.bind(root);
 if(['redukcije','nejednadzbe'].includes(l.vizualizacija))MODUL_KRUZNICE.bind(root);
}
function nav(){
 $('#napomena').innerHTML=D.objava?'Objavljeni sadržaji.':'Lokalni pregled R03. Uvezeni sadržaji dostupni su za pregled i pripremu nastave. '+link(urlV6,'Postojeći MODUL V6');
 $('#cjeline').innerHTML=D.cjeline.map(c=>`<button class="chapter ${state.cjelina===c.id?'active':''}" data-action="cjelina" data-value="${esc(c.id)}"><small>${esc(c.id)} · ${esc(status[c.status]||c.status)}</small>${esc(c.naziv)}</button>`).join('');
 const l=lessonList();if(!l.some(x=>x.id===state.lekcija)){state.lekcija=l[0]?.id||null;state.task=null;state.tab='obrada';}
 $('#lekcije').innerHTML=l.map(x=>btn(x.oznaka+' '+x.naziv,'lekcija',x.id,state.lekcija===x.id)).join('');
}
function extraLinks(){if(D.objava)return '';let links=[];if(state.cjelina==='4.3'){links.push(link('prikazi/v3/index.html','Izvorni interaktivni prikaz V3'),link('prikazi/v3/Svojstva_trigonometrijskih_funkcija_obrada.pdf','Skripta s postupcima (lokalno)'));}if(state.cjelina==='4.5')links.push(link('prikazi/v3/jednadzbe/index.html','Brojevna kružnica i kalkulator – izvorni V3'));return links.length?`<div class="links">${links.join('')}</div>`:'';}
function question(q){let a=state.answers[q.id];let opt=q.vrsta==='choice'?`<div class="choice-list">${q.opcije.map((o,i)=>`<button data-action="odgovor" data-value="${esc(q.id)}:${i}">${tekst(o)}</button>`).join('')}</div>`:`<label>Upiši broj ili izraz (npr. pi/2 ili sqrt(2)/2): <input id="q-${esc(q.id)}" inputmode="decimal"></label> ${btn('Provjeri','broj',q.id)}`;return `<section class="task"><div>${tekst(q.pitanje)}${tekst(q.formula)}</div>${opt}${a===undefined?'':`<div class="${a?'correct':'wrong'}">${tekst(a?q.tocno:q.netocno)}</div>`}<details><summary>Pomoć</summary>${tekst(q.pomoc)}</details></section>`;}
function render(){
 nav();primijeniPostavke();const l=current();let h=extraLinks();
 if(!l){$('#sadrzaj').innerHTML=`<div class="panel"><h2>${esc(D.cjeline.find(c=>c.id===state.cjelina)?.naziv)}</h2><p>Ovaj sadržaj još nije uvezen u radni paket. Nemojte zaključiti da nije izrađen u postojećem MODUL-u.</p>${D.objava?'':link(urlV6,'Otvori postojeći web')}${h}</div>`;return;}
 h=`<div class="panel"><div class="eyebrow">${esc(l.oznaka)} · ${esc(status[l.status]||l.status)}</div><h2>${esc(l.naziv)}</h2>${h}<div class="tabbar">${btn('Obrada lekcije','tab','obrada',state.tab==='obrada')}${btn('Riješeni zadaci','tab','rijeseni',state.tab==='rijeseni')}${btn('Zadaci za vježbu','tab','vjezba',state.tab==='vjezba')}${state.cjelina==='4.3'&&!D.objava?btn('Dodatno i kviz','tab','kviz',state.tab==='kviz'):''}</div>`;
 if(state.tab==='obrada')h+=`${lessonVisual(l)}${!D.objava&&l.materijal?link(l.materijal,'Otvori skriptu za nastavu (PDF)'):''}${tekst(l.uvod)}${tekst(l.teorija)}${l.podsjetnik?`<div class="result">${tekst(l.podsjetnik)}</div>`:''}${l.primjer?`<details class="task"><summary>Riješeni primjer: ${esc(l.primjer.naziv)}</summary>${tekst(l.primjer.zadatak)}${tekst(l.primjer.rjesenje)}</details>`:''}${l.oznaka==='4.5.1'?'':l.pitanja.map(question).join('')}`;
 if(state.tab==='kviz'&&D.dodatno)h+=`<h3>Samostalna provjera</h3>${D.dodatno.kviz.map(question).join('')}<h3>Uvodni zadaci</h3>${D.dodatno.uvodni.map(u=>`<details class="task"><summary>${esc(u.oznaka)}</summary>${tekst(u.sadrzaj)}</details>`).join('')}<h3>Pitalice</h3>${D.dodatno.pitalice.map(u=>`<details class="task"><summary>Pitalica ${esc(u.oznaka)}</summary>${tekst(u.tvrdnja)}<details><summary>Rješenje</summary>${tekst(u.rjesenje)}</details></details>`).join('')}`;
 if(state.tab==='rijeseni'||state.tab==='vjezba'){
 const t=tasks().filter(t=>(state.tab==='vjezba'||t.podzadaci.some(p=>p.rjesenja.length))&&(!state.search||(`${t.id} ${t.naziv} ${t.oznaka_izvora}`).toLocaleLowerCase('hr').includes(state.search.toLocaleLowerCase('hr'))));
 if(state.tab==='vjezba'&&l.oznaka==='4.5.1')h+=`<h3>Provjeri skup rješenja</h3>${l.pitanja.map(question).join('')}`;
 h+=`<label class="muted" for="search">Pronađi zadatak</label><input id="search" class="search" placeholder="Broj ili naziv zadatka" value="${esc(state.search)}"><div class="muted">${t.length} zadataka</div>${t.map(taskHtml).join('')||'<p>Nema zadataka u ovom prikazu.</p>'}`;
 }
 window.MathJax?.typesetClear?.([$('#sadrzaj')]);$('#sadrzaj').innerHTML=h+'</div>';if(state.tab==='obrada'&&!D.objava)bindLessonVisual(l);
 for(const box of document.querySelectorAll('[data-reduction-task]')){
  const slider=box.querySelector('input');
  const paint=()=>{box.querySelector('.task-circle').innerHTML=MODUL_REDUCTIONS.svg(Number(slider.value),false,'all','all',Number(box.dataset.reductionTask));};
  slider.oninput=paint;paint();
  MODUL_KRUZNICE.bind(box);
 }
 typeset();
}
function taskHtml(t){const selected=state.task===t.id, p=t.podzadaci[state.part]||t.podzadaci[0];return `<article class="task"><button data-action="task" data-value="${esc(t.id)}" ${selected?'class="active"':''}>${esc(t.oznaka_izvora)}. ${esc(t.naziv)}</button><div class="muted">${esc(t.id)} · ${esc(status[t.status]||t.status)}</div>${selected?`${tekst(t.napomena)}${(t.vizualizacije||[]).map(visual).join('')}<div class="tabbar">${t.podzadaci.length>1?t.podzadaci.map((x,i)=>btn(x.oznaka||String(i+1),'part',i,state.part===i)).join(''):''}</div>${p.zadatak?tekst(p.zadatak):'<p class="muted">Izvorni tekst ili graf potreban je za ovaj podzadatak.</p>'}${p.uvjeti.map(tekst).join('')}${state.tab==='vjezba'&&!state.practice?(p.rjesenja.length?btn('Otvori prvi korak','practice',''):'<p>Poslani zadatak. Postupak čeka obradu.</p>'):solutionHtml(p)}${t.slika_postupka&&(state.tab!=='vjezba'||state.practice)?`<details class="source-figure"><summary>Izvorna slika postupka</summary>${link(t.slika_postupka,'Otvori izvornu sliku')}</details>`:''}`:''}</article>`;}
function stepHtml(k,i){
 const narrative=tekst(k.provjera)?`<aside class="division-check"><strong>Provjera prije dijeljenja</strong>${tekst(k.provjera)}</aside>`:'';
 const branches=k.grane?.length?`<div class="grane">${k.grane.map(v=>`<div>${tekst(v)}</div>`).join('')}</div>`:'';
 const widget=k.interaktivno?.tip==='redukcija-zadatak'?`<div class="interactive-canvas task-reduction" data-reduction-task="${esc(k.interaktivno.varijanta)}"><label>Kut x <input type="range" min="0" max="${2*Math.PI}" step="${Math.PI/24}" value="${Math.PI/6}"></label><div class="task-circle"></div><button data-expand-visual>Uvećaj kružnicu</button></div>`:'';
 const content=`${widget}${narrative}${tekst(k.sadrzaj)}${branches}`;
 return `<section class="step" id="step-${i+1}"><h4>${i+1}. ${esc(k.naslov||'Korak')}</h4>${(k.vizualizacije.length||k.tablica)?`<div class="korak-viz"><div>${content}</div><div>${k.tablica?`<div class="sign-table">${tekst(k.tablica)}</div>`:''}${visuals(k.vizualizacije)}</div></div>`:content}${state.task==='TRIG-JED-0606'&&i===2?intervalTool():''}</section>`;
}
function intervalTool(){
 return '<div class="interval-tool"><label>Vrijednost k <output>0</output><input type="range" min="-4" max="3" value="0" data-interval></label><div class="interval-values"></div></div>';
}
function updateInterval(){
 const input=$('[data-interval]');
 if(!input)return;
 const k=Number(input.value);
 const roots=[[1-4*k,4],[-5-12*k,12]];
 input.parentElement.querySelector('output').value=k;
 const inside=([n,d])=>n>=0&&n<2*d;
 const xPos=([n,d])=>40+270*n/(2*d);
 const dots=roots.map((r,i)=>inside(r)?`<circle cx="${xPos(r)}" cy="33" r="6" fill="${i?'#b55718':'#21805d'}"/>`:'').join('');
 $('.interval-values').innerHTML=`<table><thead><tr><th>k</th><th>x₁</th><th>x₂</th></tr></thead><tbody><tr><td>${k}</td>${roots.map(([n,d])=>`<td>${n}π/${d} · ${inside([n,d])?'u intervalu':'izvan intervala'}</td>`).join('')}</tr></tbody></table><svg viewBox="0 0 350 70" role="img" aria-label="Rješenja u intervalu od 0 do 2π"><path d="M40 33H310" stroke="#334155"/><circle cx="40" cy="33" r="4" fill="#334155"/><circle cx="310" cy="33" r="4" fill="white" stroke="#334155"/><text x="34" y="58">0</text><text x="296" y="58">2π</text>${dots}</svg>`;
}
function solutionHtml(p){
 const r=p.rjesenja[state.method]||p.rjesenja.find(x=>x.glavno)||p.rjesenja[0];
 if(!r)return '<p>Postupak čeka obradu.</p>';
 const shown=r.koraci.slice(0,state.step+1);
 const complete=state.step>=r.koraci.length-1;
 const reminder=shown.filter(k=>k.podsjetnik);
 const methods=p.rjesenja.length>1?`<div class="tabbar">${p.rjesenja.map((m,i)=>btn(m.glavno?'Glavni postupak':'Sačuvani postupak R02','method',i,i===state.method)).join('')}</div>`:'';
 return methods+`<div class="task-grid ${P.zadatak.prikazi_podsjetnik?'':'bez-podsjetnika'}"><div class="postupak">${shown.map(stepHtml).join('')}${complete?`<div class="result"><b>Rješenje:</b>${tekst(r.rezultat)}${tekst(p.napomena)}</div>`:''}<div class="actions"><button data-action="prev" ${state.step===0?'disabled':''}>${esc(P.zadatak.tekst_prethodni)}</button><button class="primary" data-action="next" ${complete?'disabled':''}>${esc(P.zadatak.tekst_sljedeci)}</button><span class="muted">${shown.length} / ${r.koraci.length}</span>${btn('Prikaži sve korake','all',r.koraci.length-1)}${btn('Kreni ispočetka','restart','')}</div></div><aside class="reminder" ${P.zadatak.prikazi_podsjetnik?'':'hidden'}><b>Dosad smo dobili</b>${reminder.map(k=>tekst(k.podsjetnik)).join('')||'<p class="muted">Sažetak će se pojaviti kad dođemo do koraka s označenim rezultatom.</p>'}</aside></div>`;
}
function enlarge(path){
 let dialog=$('#task-zoom');
 if(!dialog){
   dialog=document.createElement('dialog');
   dialog.id='task-zoom';
   dialog.className='visual-dialog';
   dialog.innerHTML='<form method="dialog"><button>Zatvori</button></form><img alt="Uvećani grafički prikaz">';
   document.body.append(dialog);
 }
 dialog.querySelector('img').src=path;
 dialog.showModal();
}
function findQuestion(id){return [...D.lekcije.flatMap(l=>l.pitanja),...(D.dodatno?.kviz||[])].find(q=>q.id===id);}
// Jedinstveni događaj za sve gumbe. Promjena izgleda ne mijenja sadržaj u bazi.
document.addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b)return;const a=b.dataset.action,v=b.dataset.value;switch(a){case'cjelina':state.cjelina=v;state.lekcija=null;state.search='';break;case'lekcija':state.lekcija=v;state.task=null;state.tab='obrada';state.search='';break;case'tab':state.practice=false;state.tab=v;state.task=null;state.step=0;break;case'uvećaj':enlarge(v);return;case'method':state.method=Number(v);state.step=0;break;case'practice':state.practice=true;state.step=0;break;case'all':state.step=Number(v);break;case'restart':state.step=0;break;case'task':state.practice=false;state.method=0;state.task=state.task===v?null:v;state.part=0;state.step=0;break;case'part':state.method=0;state.part=Number(v);state.step=0;break;case'next':state.step++;break;case'prev':state.step=Math.max(0,state.step-1);break;case'odgovor':{let [id,i]=v.split(':');let q=findQuestion(id);state.answers[id]=Number(i)===q.tocan_indeks;break;}case'broj':{let q=findQuestion(v);let raw=$(`#q-${v}`).value.trim().replace(',','.');let n;try{n=parseMath(raw)}catch{n=NaN}state.answers[v]=raw!==''&&Number.isFinite(n)&&Math.abs(n-q.brojcana_vrijednost)<1e-6;break;}}
 render();updateInterval();
 if(a==='next'||a==='prev')requestAnimationFrame(()=>{
   const step=document.getElementById('step-'+(state.step+1));
   step?.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 });
});
document.addEventListener('input',e=>{if(e.target.matches('[data-interval]'))updateInterval();});
document.addEventListener('change',e=>{
 if(e.target.matches('[data-visual-view]')){
   const figure=e.target.closest('.visual-views').querySelector('figure');
   figure.querySelector('img').src=e.target.value;
   figure.querySelector('button').dataset.value=e.target.value;
   const caption=figure.querySelector('figcaption');
   if(caption)caption.textContent=e.target.selectedOptions[0].dataset.caption;
 }
 if(e.target.id==='search'){state.search=e.target.value;state.task=null;render();}});
render();
