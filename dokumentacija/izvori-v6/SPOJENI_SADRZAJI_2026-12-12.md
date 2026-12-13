# MODUL – spojeni sadržaji jednadžbi i nejednadžbi

Polazište: objavljena verzija 4 istog Sitea, commit `303a4f8a711e61ff819a7586cad34ab14d6b391b`.
Site: `appgprj_6b1af8ae50648191b2a1a7ca78f3d904`.

## Pokrivenost pronađenih poslanih zadataka

| Skupina | Broj zadataka | Status sadržaja |
|---|---:|---|
| 4.5.1 | 6 | Postupci i provjera iz v4 |
| 4.5.2 | 4 | Poslano, za obradu |
| 4.5.4 | 6 | Poslano, za obradu |
| 4.5.5 | 6 | Poslano, za obradu |
| 4.5.6 | 5 | Poslano, za obradu |
| 4.5.7 | 6 | Pripremljeni postupci |
| 4.5.8 | 6 | Pripremljeni postupci |
| 4.5.9 | 8 | Pripremljeni postupci |
| 4.5.10 | 5 | Pripremljeni postupci |
| 4.5.11 | 7 | Pripremljeni postupci |
| 4.5.12 | 4 | Pripremljeni postupci |
| 4.5.13 | 4 | Pripremljeni postupci |
| 4.5.26 | 6 | Grafički postupci i broj rješenja |
| **Jednadžbe ukupno** | **73** | **52 pripremljena, 21 za obradu** |
| 4.6.1 | 4 | Poslano, za obradu |
| 4.6.2 | 5 | Poslano, za obradu |
| 4.6.3 | 3 | Poslano, za obradu |
| 4.6.4 | 4 | Poslano, za obradu |
| 4.6.5 | 6 | Pripremljeni postupci |
| 4.6.6 | 4 | Pripremljeni postupci |
| 4.6.7 | 2 | Pripremljeni postupci |
| **Nejednadžbe ukupno** | **28** | **12 pripremljenih, 16 za obradu** |
| **Obje lekcije** | **101** | **64 pripremljena, 37 za obradu** |

Broje se pojedinačni podzadaci. Broj 101 označava prepoznate zadatke iz dostupnih izvora. Brojevi 4.5.3 i 4.5.14–4.5.25 nemaju prepoznat zaseban prilog u pregledanim dostupnim datotekama. Dostupnost potpunih prijepisa drugih razgovora i dalje je ograničena.

## Izvori i verzije

- Najnoviji pronađeni izvor jednadžbi: `MODUL_4.5.7-4.5.13_i_4.5.26_v2.html`, Library `libfile_7e1cbf970960819195a70b59bed483f9`, spremljen 12.12.2026. Ranija istoimena datoteka bez oznake v2 sačuvana je uz njega.
- Izvor nejednadžbi: `MODUL_4_6_nastavak.html`, Library `libfile_95f8dbe85d28819197e841536d7f4008`, s 12 postupaka i SVG crtežima. Svih 12 pripremljenih PNG slika sačuvano je i dostupno uz postupak.
- Izvorni redoslijed i zadaci 4.6.1–4.6.7 provjereni su u snimci `35511.mp4`, Library `libfile_26943fd3caac81918ab566ea657d323d`, trajanje 29,8245 s, bez zvuka. Pregledani su kadrovi 0–27,5 s s korakom 2,5 s. Skupine 4.6.1–4.6.4 prepisane su s oznakom za obradu.
- Jednadžbe 4.5.2 te 4.5.4–4.5.6 prepisane su iz poslanih slika `1796992362183.webp` i `1796990284494.webp` iz sačuvanog prijenosnog ZIP-a. Izvorne slike dostupne su uz popis.
- Izvorne HTML datoteke i ispravci sačuvani su bez izmjene pod `docs/izvori_2026-12-12`, s SHA-256 popisom. Prijenosni ZIP ostaje ranija sigurnosna kopija; Git povijest istog Sitea čuva nove izmjene.

## Sačuvani dogovori

Zadržana je hijerarhija cjelina 4, lekcije 4.5 i 4.6 te tri odjeljka svake lekcije. Odabir dijela lekcije prati korisnika pri promjeni odjeljka. Uvedeno je sedam dijelova nejednadžbi u redoslijedu snimke.

Jednostavan argument x ne traži supstituciju. Za cijeli složeni argument koristi se t. Pri svođenju na kvadratnu t označava vrijednost funkcije ili njezina kvadrata s pripadnim uvjetom, a dodatni u cijeli složeni argument kada su potrebna oba. Zadržani su provjera prije dijeljenja, provjera dopuštenih korijena i paralelne grane povratka supstitucije.

Podsjetnik osam redukcijskih formula ponovno je izrađen prema sačuvanoj odobrenoj specifikaciji. Izvorni HTML ranijeg završnog prototipa nije pronađen. Novi prikaz ima obje skupine formula, stalno vidljivu zelenu točku T, gumbe Sve tri točke / T i A / T i B, klizač t, izdvajanje sinusa/kosinusa, skrivanje formula i pravokutne trake na stvarnim osima. Pikselna identičnost ranijem prototipu nije potvrđena.

Prvi kut zadržava glavni rezultat kalkulatora, uključujući negativan kut. U posluženoj izvedbi naprednih zadataka nazivi su usklađeni s x₁/x₂ ili u₁/u₂, kalkulator za tangens označen je s tan⁻¹, a drugi kut kosinusa s 2π − prvi kut. Izvorne arhivske datoteke ostaju nepromijenjene.

Izvorna slika 4.5.2 ima nepouzdan raniji postupak: u (1) treba sačuvati cos(π+x)=−cos x, a (4) treba obraditi redukcijama, bez prečaca sa zbrojem u umnožak. Ti su zadaci zato označeni za obradu, a ne kao provjereni postupci.

## Provjera i preostalo

- Prošla je provjera 40 naprednih jednadžbi u njihovim početnim izrazima i šest koraka prikaza, za više cijelih k u svakoj dopuštenoj grani.
- Prošli su konačni brojevi presjeka iz 4.5.26, uključujući rubna rješenja; beskonačni slučaj zadržava obrazloženje izvora.
- Prošla je numerička provjera intervala svih 12 pripremljenih nejednadžbi u početnim izrazima, s provjerom otvorenih/zatvorenih rubova i nedefiniranih točaka.
- Prošlo je 270.688 usporedbi analitički određenih periodičnih skupova s izvornim funkcijama za sve četiri funkcije, sva četiri znaka, apsolutnu vrijednost, nulu, krajnje vrijednosti i granice izvan raspona.
- Provjereni su redukcijski identiteti, prisutnost T u svim stanjima, generiranje geometrije, 54 kombinacije dijela i odjeljka lekcije te lokalne putanje slika i stranica.
- Ponovno je prošla provjera šest osnovnih jednadžbi iz v4. Njihovi podaci i ključ spremanja napretka nisu promijenjeni.
- Vizualna provjera ovog spajanja u pregledniku nije dovršena: zajednički lokalni preview služio je projekt Puntamika. Taj pregled nije zaustavljen niti zamijenjen. Ne predstavljati ove provjere koda kao obavljen pregled na stvarnom mobilnom uređaju.

Sljedeći sadržajni posao: potpuno obraditi i provjeriti 37 označenih poslanih zadataka. Postojeći postupci ostaju zasebno označeni. Posljednji status objave potvrđuje izvorni Sites deployment, a ne sama ova bilješka.
