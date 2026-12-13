# MODUL R03 – izvještaj provedenih testova

13.12.2026.

| Provjera | Rezultat | Opseg |
|---|---|---|
| Izgradnja i SQLite | Prošla | 6 nastavnih skupina, 30 stranica lekcija, 128 zadataka, 177 zapisa podzadataka, 188 postupaka, 794 koraka, 205 relacijskih veza za pomoćne sadržaje. Uspjeli šifrarnici, putanje izvora, foreign_key_check i integrity_check. |
| Navigacija i sadržaj u stvarnom Chromiumu | Prošla | Otvoreno svih 30 stranica, 128 zadataka i 177 zapisa podzadataka. Otkriven svaki od 794 koraka i uspoređen broj prikazanih prethodnih koraka. Uključuje 20 varijanti R02. |
| LaTeX u pregledniku | Prošao | MathJax je učitao i obradio 1.497 različitih prikazanih matematičkih fragmenata bez grešaka kompajliranja. To je provjera zapisa u sučelju. |
| Podsjetnik | Prošao | Koraci s označenim sažetkom prikazali su ga odmah. Izmjereno 75:25 na 1366 × 900 i 900 × 1024 te 70:30 na 390 × 844. Raspoloživi prostor u panelu postupka mjeren je u pregledniku, ne na fizičkim uređajima. |
| Interakcije | Prošle u testiranim primjerima | Parnost s odgovornom povratnom informacijom, zamjena grafa kotangensa, dvije skupine redukcija, T i A, izdvajanje projekcije, skrivanje formula, uvećavanje kružnice, promjena funkcije i znaka na kružnici nejednadžbi, vježba s otkrivanjem, tri stvarna argumenta u 4.5.2 (4), gumb za prikaz svih koraka i ljubičasta provjera u 4.5.11 (1). |
| Studio i upis na disk | Prošli | U izoliranoj kopiji preko stvarnog lokalnog poslužitelja otvoren Studio i web, dodani zadatak i korak, spremljeni LaTeX, podsjetnik, pomoć, vizualizacija, iznimka i globalni predložak. Usporedio se fizički sadržaj datoteka, generirani web i sadržaj nakon ponovnog pokretanja. Namjerno neispravna putanja grafa vratila je prethodni sadržaj. |
| Izvorne provjere V6 | Prošle na sačuvanom izvornom commitu | 270.688 usporedbi članstva u periodičnim skupovima, 40 naprednih jednadžbi, svih šest grafičkih primjera, 12 nejednadžbi, šest osnovnih jednadžbi i 18 odgovora, 40 kombinacija kalkulatora i kružnice te podjela 12 postupaka na 70 koraka u V6. |
| Potpuna provjera svih rješenja i odobrenje dizajna | Otvoreno | Tehnički testovi i ponovljene provjere V6 ne govore jesu li svi preneseni ili ručno dopisani postupci spremni za učenike. Vizualni test izmjena na korisničinu Windows računalu nije izveden. |

Automatizirana provjera Studija dostupna je u skripte/provjeri_studio.py. Browser test radio je nad istim generiranim nastavnim webom. Testni zadaci i testne izmjene Studija nastali su samo u privremenoj kopiji.
