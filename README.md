# MODUL R03 – objedinjena nastavna verzija

Otvori web/index.html za lokalni nastavni pregled ili pokreni POKRENI_STUDIO.bat za pregled i uređivanje. Upute za postojeći privatni repozitorij su u dokumentacija/UPUTE_ZA_GITHUB.md.

R03 koristi izvornu modularnu osnovu R02 i dostupne materijale objavljene verzije V6. Stariji postupci R02 dostupni su kao varijante uz glavni postupak. Nastavni sadržaj i statusi čitaju se iz .tex i JSON izvora, a SQLite katalog regenerira se pri izgradnji.

| Mapa | Namjena |
|---|---|
| baza/sadrzaj | Cjeline, lekcije, zadaci, podzadaci, postupci, koraci, vizualizacije i nastavni materijali. |
| baza/shema_nastava.sql | Relacijska shema izvedenog kataloga. |
| dizajn i predlosci | Globalni izgled i predlošci po uređajima. |
| web-izvor | Izvor nastavnog prikaza i ponovno upotrebljivih interaktivnih komponenti. |
| studio | Lokalno uređivanje sadržaja i dizajna. |
| skripte | Pokretanje Studija, izgradnja, dodavanje zadataka i test trajnog spremanja. |
| dokumentacija | Registar, inventar, usporedba izvora, testovi i otvorene stavke. |
| izvorni-web | Sačuvane reference R02, uključujući prethodne prikaze. |

Ručno izgradi pregled s python skripte/izradi.py. Studio piše u izvorne datoteke, a web/ služi kao izvedeni pregled. Za ponovljivu provjeru spremanja u zasebnoj privremenoj kopiji pokreni python skripte/provjeri_studio.py.
