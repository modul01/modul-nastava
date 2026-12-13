# MODUL – glavni zahtjevi i stvarno stanje R02
Datum: 13.12.2026. Stari registar 48 dogovora ostaje neizmijenjen u CENTRALNI_REGISTAR.md. Ovaj dodatak obuhvaća novije dogovore iz dostupnog konteksta; nije potvrda potpune ugradnje niti svih razgovora.

## Arhitektura i vlasništvo
| ID | Dogovor | Status R02 |
|---|---|---|
| A01 | Vlasnica kontrolira domenu, privatni GitHub, hosting, izvorne datoteke i bazu. | Paket spreman za ručni prijenos; račun i hosting nisu povezani. |
| A02 | Jedan referentni original, verzioniranje, ne rušiti odobrene funkcije; grana razvoj, main tek nakon testova, povratak na raniju verziju. | Upute i GitHub provjera; grane stvara vlasnica. |
| A03 | Nastavna verzija i razvojna verzija odvojeno; postojeći web koristi se do provjerene migracije. | Dogovoreno; nema nove online objave. |
| A04 | Kod pregledan, modularan, hrvatski komentari i razumljivi nazivi; dokumentacija za neprogramerku. | R02 odvojeni izvori, dizajn, predlošci, Studio, skripte; starija arhiva ne prepisuje se. |
| A05 | `.tex` svi matematički zapisi; metapodaci JSON; katalog izveden iz istoga izvora. | Radno; stari uvoz još ima Unicode i fragmentarne zapise koje treba auditirati. |
| A06 | Trajni ID-i; zadaci, podzadaci, više metoda/rješenja, koraci, uvjeti, rezultat, podsjetnik, grafičke veze. | Radni SQL podskup; 39-tablični širi DBML nacrt nije zaključan. |
| A07 | Izvori, matura, natjecanja, ishodi, tipovi, programi, razredi, bodovi, opcije i autorska prava. | Djelomično u metapodacima i širem ER nacrtu; ne sve FK relacije. |
| A08 | Vizualizacije kao verzionirane komponente + parametri + položaj, ne nova slika za svaki zadatak. | Katalog i veze za zadatke/korake, sačuvane V3 komponente; nove generičke komponente i lekcijske veze čekaju prijenos. |
| A09 | Uređivanje i kroz kod i kroz vizualni editor, isti izvor istine. | Djelomično: lokalni Studio čita/piše globalne JSON predloške i postojeće .tex, gradi web/SQLite; dodaje nacrte i korake. |
| A10 | Vizualne izmjene trajno u izvornim datotekama, GitHub povijest, nacrt/pregled/objava/vrati prethodno. | Lokalno spremanje, ogledni pregled, poništi nespremljeno, commit/push ručno. Online admin i automatski commit nisu ugrađeni. |
| A11 | Univerzalni predlošci, nasljeđivanje globalno → vrsta stranice → cjelina → lekcija → zadatak, iznimke i reset. | Globalni dizajn, predložak lekcije i riješenog zadatka. Ostali predlošci, nasljeđivanje i iznimke još nisu implementirani. |
| A12 | Drag/drop, povećavanje/smanjivanje, boje, razmaci, fontovi, položaj, odvojeni prikaz uređaja, uređivanje funkcija gumba. | Povlačenje redoslijeda sekcija i razdjelnika, polja za izgled i položaj; nije slobodni editor svih elemenata ili programskih funkcija. |
| A13 | Automatski raspored prema sadržaju: podzadaci, kružnice/grafovi uz korak, paralelne grane, metode, hintovi, odgovori. | Postojeći podzadaci, grafovi, kvizovi, koraci; automatski raspored vizualizacije u R02, potpuni sustav blokova i više metoda čekaju. |
| A14 | Uređivanje vizualizacija (parametri, projekcije, klizači, oznake i boje), direktni uređivač koda; ne izlagati tajne. | Uređivanje koda moguće, vizualni editor grafova nije ugrađen. |
| A15 | Naplata, računi i napredak kasnije; ne prikupljati osobne podatke učenika sada. | Nema korisničkih računa niti praćenja u R02. |

## Nastavni i matematički standardi
- Cjelina → lekcija → Obrada lekcije / Riješeni zadaci / Zadaci za vježbu; odvojiti opći i matematički smjer. Ne mijenjati postojeće numeriranje 4.1–4.6 i izvornu oznaku zadatka.
- Učeniku toplo i razgovorno objasniti ZAŠTO svako pravilo vrijedi i zašto radimo korak. Ne svoditi na hladne formule; ne pretvarati demo s gotovim pitanjima u tvrdnju da postoji slobodni AI tutor.
- Standard zapisa: `\sin`, `\cos`, `\operatorname{tg}`, `\operatorname{ctg}`; inverzne funkcije prema potvrđenom nastavnom standardu (sin^{-1} i sl. ili naziv arcsin u objašnjenju). Intervali otvoreni kutnim zagradama, uvjeti domene eksplicitno, odvojeni koraci, ne nizati nepovezane jednakosti; nakon strelice novi red. Konačno `Rješenje: x=...`, kvadratna jednadžba uvijek puna formula x_{1,2}=(-b±√(b²−4ac))/(2a), zatim uvrštavanje; ne faktorizirati prije korijena kada je metoda kvadratna formula. Tablice predznaka desno gdje primjenjivo.
- Jednadžbe: prvi kut kalkulatorom u RAD, zadržati predznak kako ga kalkulator daje; kružnica, simetrija, period, opće rješenje; intervalom provjeriti sve k i rubove. Jednostavan argument bez nepotrebne supstitucije; složeni argument t, kod kvadratne t za vrijednost funkcije, u za argument kad su obje supstitucije potrebne. Provjera raspona [-1,1] za sinus/kosinus. Posebna provjera prije dijeljenja izrazom, odvojena ljubičasto; ne izgubiti nulta rješenja. Redukcije prije adicijskih formula u lekcijama koje ih još nisu radile.
- Nejednadžbe: sedam lekcija, koraci iz snimke, kružnica uz račun i točni otvoreni/zatvoreni rubovi, iste supstitucije; razlikovati skupove rješenja i domenu. Sačuvati odobrenih 12 postupaka i 27 crteža iz V6 kada izvor bude dostupan.
- Redukcije: osam formula π±t i π/2±t; zelena T uvijek vidljiva, tri gumba Sve tri / T i A / T i B, klizač t, izdvajanje sin/cos, skrivanje formula; stvarne ortogonalne projekcije, pune trake priljubljene uz os i oznake uz projekcije. Ne zamijeniti demonstracijom.
- Parnost/neparnost: interaktivni graf i kružnica, simetrija i objašnjenje zašto vrijedi; sva četiri trig. grafa.
- Podsjetnik Dosad smo dobili: računalo/tablet 75:25 lijevo postupak, desno podsjetnik; mobitel 70:30 vertikalno. Kad se prikaže korak n, odmah se dodaje njegov rezultat, prethodni ostaju. Ne izmišljati podsjetnike koji nedostaju; označiti stvarne rezultate koraka. R02 predložak podržava omjere, postojeći uvoz nema sve popunjene podsjetnike.
- AI tutor: slobodna pitanja, postupna pomoć, točni rezultati, pedagogija, objašnjenje zašto. Trenutno odobren pristup/prototip, ne produkcijski AI.

## Plan daljnjih izmjena (bez ponovnog rješavanja završenih cjelina)
1. Vlasnica stvara GitHub, uvozi R02 i isprobava lokalni Studio. Provjera računalo/tablet/mobitel, LaTeX, navigacija, spremanje i povrat.
2. Izvesti aktualni V6 ili noviju, i novije prototipove. Usporediti izvor, oznaku, ID i matematički sadržaj; zadržati postojeće trajne ID-eve ili zapisati mapu migracije. Nema slijepog prepisivanja. Dovršiti prijenos jednadžbi i nejednadžbi, ne nastavnu obradu.
3. Prenijeti preostalo gradivo trigonometrije, uključujući dostupne materijale za graf tg/ctg; opći i matematički smjer. Izraditi popis odobrenja za objavu (sadržaj i vizualizacije), pregledati prava. Tek onda javni web.
4. Proširiti radni ER podskup prema širem modelu: stabilni ID i veze na izvore, tipove, ishode, programe i razrede, polja na podzadatku, metode, opcije, korake i blokove, više vizualizacija s verzijama i parametrima, redoslijed i status. Normalizirati i testirati na stvarnim primjerima. Postgres/MySQL još nisu zaključani.
5. Predlošci preostalih vrsta stranica, kaskada i lokalne iznimke; verzionirani predlošci i komponentni vizualni editor s drag/drop i dostupnim tipkovničkim kontrolama. Odvojiti dizajn od funkcija i sadržaja.
6. Sigurna online administracija, autorizacija i verzioniranje izmjena kroz GitHub API preko poslužitelja (nikad token u pregledniku). Nacrt, pregled, commit, test, objava, rollback. Uređivanje vizualizacija i programskih komponenti kroz definirana svojstva; proizvoljni kod ostaje kod.
7. Hosting s privatnim repozitorijem i javnim odobrenim buildom; domena; testiranje s učenicima; tek nakon toga korisnici/AI/naplata.
