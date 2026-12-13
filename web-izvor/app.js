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
 for(const [k,v] of Object.entries({'--naglasak':d.boja_naglaska,'--pozadina':d.boja_pozadine,'--tekst':d.boja_teksta,'--gumb-tekst':d.boja_gumba_tekst,'--font-tekst':d.velicina_teksta+'px','--font-matematika':d.velicina_matematike+'px','--rub-gumba':d.rub_gumba+'px','--visina-gumba':d.visina_gumba+'px','--razmak':d.razmak+'px','--sirina-stranice':d.sirina_stranice+'px','--stupci-racunalo':l.stupci_racunalo,'--stupci-tablet':l.stupci_tablet,'--stupci-mobitel':l.stupci_mobitel}))root.style.setProperty(k,v);
 const uredaj=innerWidth<=680?'mobitel':innerWidth<=1024?'tablet':'racunalo', u=z[uredaj];
 root.dataset.uredaj=uredaj;root.dataset.podsjetnik=u.podsjetnik;root.dataset.navigacija=u.navigacija;root.dataset.gumbi=z.polozaj_gumba;root.dataset.vizualizacija=z.prikaz_vizualizacije;root.style.setProperty('--udio',u.udio_postupka/100);root.style.setProperty('--udio-podsjetnik',(100-u.udio_postupka)+'%');
 const main=document.querySelector('main');for(const id of l.redoslijed_sekcija)main.append(document.getElementById(id));
}
primijeniPostavke();window.addEventListener('resize',primijeniPostavke);
const state={cjelina:'4.3',lekcija:null,tab:'obrada',task:null,part:0,step:0,search:'',answers:{}};
const status={za_prijenos:'Čeka prijenos',materijal_dostupan:'Materijal dostupan',uvoz_v3:'Uvezeno iz V3',djelomicni_uvoz:'Djelomičan prijenos',ceka_izvoz_v6:'Čeka izvoz V6',uvezeno_za_provjeru:'Uvezeno – provjera prije objave',stariji_prototip:'Stariji prototip – za usporedbu',objavljeno:'Objavljeno'};
function typeset(){if(window.MathJax?.startup?.promise){MathJax.startup.promise.then(()=>MathJax.typesetPromise([$('#sadrzaj')])).catch(console.error);}}
function btn(label,action,value,active=false){return `<button type="button" data-action="${esc(action)}" data-value="${esc(value)}" class="${active?'active':''}">${esc(label)}</button>`;}
function link(h,t){return `<a href="${esc(h)}" target="_blank" rel="noopener">${esc(t)}</a>`;}
function lessonList(){return D.lekcije.filter(l=>l.cjelina===state.cjelina)}
function current(){return D.lekcije.find(l=>l.id===state.lekcija)}
function tasks(){return D.zadaci.filter(t=>t.lekcije.includes(state.lekcija))}
function visual(v){const f=v.parametri?.datoteka;if(!f)return '';let p=v.id==='VIZ-SV-SLIKA'?'prikazi/v3/assets/'+f:f;return `<img src="${esc(p)}" alt="Grafički prikaz uz zadatak" loading="lazy">`;}
function nav(){
 $('#napomena').innerHTML=D.objava?'Objavljeni sadržaji.':'Ovo je lokalna radna kopija, ne zamjena za V6. Dostupni su uvezeni sadržaji i sačuvani prikazi; javna objava zahtijeva pregled. '+link(urlV6,'Postojeći MODUL V6');
 $('#cjeline').innerHTML=D.cjeline.map(c=>`<button class="chapter ${state.cjelina===c.id?'active':''}" data-action="cjelina" data-value="${esc(c.id)}"><small>${esc(c.id)} · ${esc(status[c.status]||c.status)}</small>${esc(c.naziv)}</button>`).join('');
 const l=lessonList();if(!l.some(x=>x.id===state.lekcija)){state.lekcija=l[0]?.id||null;state.task=null;state.tab='obrada';}
 $('#lekcije').innerHTML=l.map(x=>btn(x.oznaka+' '+x.naziv,'lekcija',x.id,state.lekcija===x.id)).join('');
}
function extraLinks(){if(D.objava)return '';let links=[];if(state.cjelina==='4.3'){links.push(link('prikazi/v3/index.html','Izvorni interaktivni prikaz V3'),link('prikazi/v3/Svojstva_trigonometrijskih_funkcija_obrada.pdf','Skripta s postupcima (lokalno)'));}if(state.cjelina==='4.5')links.push(link('prikazi/v3/jednadzbe/index.html','Brojevna kružnica i kalkulator – izvorni V3'));return links.length?`<div class="links">${links.join('')}</div>`:'';}
function question(q){let a=state.answers[q.id];let opt=q.vrsta==='choice'?`<div class="choice-list">${q.opcije.map((o,i)=>`<button data-action="odgovor" data-value="${esc(q.id)}:${i}">${tekst(o)}</button>`).join('')}</div>`:`<label>Upiši broj ili izraz (npr. pi/2 ili sqrt(2)/2): <input id="q-${esc(q.id)}" inputmode="decimal"></label> ${btn('Provjeri','broj',q.id)}`;return `<section class="task"><div>${tekst(q.pitanje)}${tekst(q.formula)}</div>${opt}${a===undefined?'':`<div class="${a?'correct':'wrong'}">${tekst(a?q.tocno:q.netocno)}</div>`}<details><summary>Pomoć</summary>${tekst(q.pomoc)}</details></section>`;}
function render(){
 nav();const l=current();let h=extraLinks();
 if(!l){$('#sadrzaj').innerHTML=`<div class="panel"><h2>${esc(D.cjeline.find(c=>c.id===state.cjelina)?.naziv)}</h2><p>Ovaj sadržaj još nije uvezen u radni paket. Nemojte zaključiti da nije izrađen u postojećem MODUL-u.</p>${D.objava?'':link(urlV6,'Otvori postojeći web')}${h}</div>`;return;}
 h=`<div class="panel"><div class="eyebrow">${esc(l.oznaka)} · ${esc(status[l.status]||l.status)}</div><h2>${esc(l.naziv)}</h2>${h}<div class="tabbar">${btn('Obrada lekcije','tab','obrada',state.tab==='obrada')}${btn('Riješeni zadaci','tab','rijeseni',state.tab==='rijeseni')}${btn('Zadaci za vježbu','tab','vjezba',state.tab==='vjezba')}${state.cjelina==='4.3'&&!D.objava?btn('Dodatno i kviz','tab','kviz',state.tab==='kviz'):''}</div>`;
 if(state.tab==='obrada')h+=`${tekst(l.uvod)}${tekst(l.teorija)}${l.podsjetnik?`<div class="result">${tekst(l.podsjetnik)}</div>`:''}${l.primjer?`<details class="task"><summary>Riješeni primjer: ${esc(l.primjer.naziv)}</summary>${tekst(l.primjer.zadatak)}${tekst(l.primjer.rjesenje)}</details>`:''}${l.pitanja.map(question).join('')}`;
 if(state.tab==='kviz'&&D.dodatno)h+=`<h3>Samostalna provjera</h3>${D.dodatno.kviz.map(question).join('')}<h3>Uvodni zadaci</h3>${D.dodatno.uvodni.map(u=>`<details class="task"><summary>${esc(u.oznaka)}</summary>${tekst(u.sadrzaj)}</details>`).join('')}<h3>Pitalice</h3>${D.dodatno.pitalice.map(u=>`<details class="task"><summary>Pitalica ${esc(u.oznaka)}</summary>${tekst(u.tvrdnja)}<details><summary>Rješenje</summary>${tekst(u.rjesenje)}</details></details>`).join('')}`;
 if(state.tab==='rijeseni'||state.tab==='vjezba'){
 const t=tasks().filter(t=>!state.search||(`${t.id} ${t.naziv} ${t.oznaka_izvora}`).toLocaleLowerCase('hr').includes(state.search.toLocaleLowerCase('hr')));
 h+=`<label class="muted" for="search">Pronađi zadatak</label><input id="search" class="search" placeholder="Broj ili naziv zadatka" value="${esc(state.search)}"><div class="muted">${t.length} zadataka</div>${t.map(taskHtml).join('')||'<p>Nema zadataka u ovom prikazu.</p>'}`;
 }
 $('#sadrzaj').innerHTML=h+'</div>';typeset();
}
function taskHtml(t){const selected=state.task===t.id, p=t.podzadaci[state.part]||t.podzadaci[0];return `<article class="task"><button data-action="task" data-value="${esc(t.id)}" ${selected?'class="active"':''}>${esc(t.oznaka_izvora)}. ${esc(t.naziv)}</button><div class="muted">${esc(t.id)} · ${esc(status[t.status]||t.status)}</div>${selected?`${tekst(t.napomena)}${(t.vizualizacije||[]).map(visual).join('')}<div class="tabbar">${t.podzadaci.length>1?t.podzadaci.map((x,i)=>btn(x.oznaka||String(i+1),'part',i,state.part===i)).join(''):''}</div>${p.zadatak?tekst(p.zadatak):'<p class="muted">Izvorni tekst ili graf potreban je za ovaj podzadatak.</p>'}${p.uvjeti.map(tekst).join('')}${state.tab==='vjezba'?'<p>Pokušaj samostalno. Postupak je dostupan u kartici Riješeni zadaci.</p>':solutionHtml(p)}`:''}</article>`;}
function solutionHtml(p){let r=p.rjesenja.find(x=>x.glavno)||p.rjesenja[0];if(!r)return '<p>Rješenje nije uneseno.</p>';let shown=r.koraci.slice(0,state.step+1);let reminder=shown.filter(k=>k.podsjetnik);return `<div class="task-grid ${P.zadatak.prikazi_podsjetnik?'':'bez-podsjetnika'}"><div class="postupak">${shown.map((k,i)=>`<section class="step"><h4>${i+1}. ${esc(k.naslov||'Korak')}</h4>${k.vizualizacije.length?`<div class="korak-viz"><div>${tekst(k.sadrzaj)}</div><div>${k.vizualizacije.map(visual).join('')}</div></div>`:tekst(k.sadrzaj)}</section>`).join('')}${state.step>=r.koraci.length-1?`<div class="result"><b>Rješenje:</b>${tekst(r.rezultat)}${tekst(p.napomena)}</div>`:''}<div class="actions"><button data-action="prev" ${state.step===0?'disabled':''}>${esc(P.zadatak.tekst_prethodni)}</button><button class="primary" data-action="next" ${state.step>=r.koraci.length-1?'disabled':''}>${esc(P.zadatak.tekst_sljedeci)}</button><span class="muted">${Math.min(state.step+1,r.koraci.length)} / ${r.koraci.length}</span></div></div><aside class="reminder" ${P.zadatak.prikazi_podsjetnik?'':'hidden'}><b>Dosad smo dobili</b>${reminder.map(k=>tekst(k.podsjetnik)).join('')||'<p class="muted">Za ovaj uvezeni zadatak podsjetnici nisu još posebno označeni. Ne prikazujemo buduće rezultate.</p>'}</aside></div>`;}
function findQuestion(id){return [...D.lekcije.flatMap(l=>l.pitanja),...(D.dodatno?.kviz||[])].find(q=>q.id===id);}
// Jedinstveni događaj za sve gumbe. Promjena izgleda ne mijenja sadržaj u bazi.
document.addEventListener('click',e=>{const b=e.target.closest('button[data-action]');if(!b)return;const a=b.dataset.action,v=b.dataset.value;switch(a){case'cjelina':state.cjelina=v;state.lekcija=null;state.search='';break;case'lekcija':state.lekcija=v;state.task=null;state.tab='obrada';state.search='';break;case'tab':state.tab=v;state.task=null;state.step=0;break;case'task':state.task=state.task===v?null:v;state.part=0;state.step=0;break;case'part':state.part=Number(v);state.step=0;break;case'next':state.step++;break;case'prev':state.step=Math.max(0,state.step-1);break;case'odgovor':{let [id,i]=v.split(':');let q=findQuestion(id);state.answers[id]=Number(i)===q.tocan_indeks;break;}case'broj':{let q=findQuestion(v);let raw=$(`#q-${v}`).value.trim().replace(',','.');let n;try{n=parseMath(raw)}catch{n=NaN}state.answers[v]=raw!==''&&Number.isFinite(n)&&Math.abs(n-q.brojcana_vrijednost)<1e-6;break;}}render();if(a==='next'){requestAnimationFrame(()=>document.querySelector('.step:last-of-type')?.scrollIntoView({block:'nearest',behavior:'smooth'}));}});
document.addEventListener('change',e=>{if(e.target.id==='search'){state.search=e.target.value;state.task=null;render();}});
render();
