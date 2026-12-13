# Upute za GitHub i MODUL Studio (Windows)

## 1. Privatni repozitorij
- https://github.com/signup – ako nemaš račun. https://github.com/new – naziv `modul-nastava`, **Private**, bez README-a, .gitignore predloška i licence (naš paket ima svoje datoteke).
- Instaliraj https://desktop.github.com/ i prijavi se. File → Clone repository → odaberi `modul-nastava` → odaberi lokalnu mapu. Ako kloniranje praznog repozitorija nije ponuđeno, inicijaliziraj ga na GitHubu jednom malom README datotekom pa kloniraj i zamijeni taj README našim.
- Raspakiraj R02 ZIP. Kopiraj SVE iz unutarnje mape `modul-nastava` u klonirani direktorij (ne cijelu vanjsku mapu). Ne briši skrivenu `.git` mapu iz kloniranog repozitorija. Nemoj učitavati sam ZIP kao jedinu datoteku.
- GitHub Desktop: pregled Changes → Summary `R02 – nastavna baza i lokalni Studio` → Commit to main → Push origin (ako se pojavi Publish branch, odaberi to). Provjeri repozitorij na github.com. Ne dijeli lozinke, tokene ni osobne podatke učenika.
- Skrivene mape `.github` i `.gitignore` dio su našeg izvornog paketa. `web/`, `objava/`, SQLite i privremene datoteke ignoriraju se pri commitu; nastaju automatski.

## 2. Pokreni Studio
- Instaliraj Python 3.12 iz https://www.python.org/downloads/windows/ (Add Python to PATH ako je ponuđeno). Dvoklikni `POKRENI_STUDIO.bat`. Ne treba instalirati biblioteke. Otvara se http://127.0.0.1:8765/studio/index.html.
- Univerzalni dizajn: promijeni boje, dimenzije, raspored, uređaj; povuci sekcije ili razdjelnik postupka i podsjetnika. Klikni Spremi predloške u izvorne JSON datoteke. Promjena se vidi u generiranom webu, ne u javnoj V6.
- Matematički sadržaj: traži ID/naziv datoteke, odaberi `.tex`, uredi, pregledaj, spremi. Dodavanje zadatka: odaberi lekciju i naziv. Nastaje jedinstveni ID, početni zadatak i rješenje; nacrt nije automatski javno objavljen. Dodavanje koraka: odaberi zadatak i rješenje.
- Uređivanje koda: isti JSON/.tex možeš mijenjati kroz GitHub web ili editor (npr. VS Code). Nakon pulla ili lokalne promjene klikni Učitaj izmjene iz koda; Studio će ponovno učitati izvore i izgraditi web. Ne uređuj generiranu mapu web/.
- Spremanje u Studiju je spremanje na računalo, ne automatski GitHub commit. U Desktopu vidiš stvarne izmjene. Commit uz opis, zatim Push. Prije početka rada Fetch/Pull. Ne radi paralelne izmjene iste datoteke.
- Za razvoj u GitHub Desktopu: Current branch → New branch `razvoj` → Create branch. Radi na njoj, commit i push; nakon provjere spoji kroz pull request u `main`. Nema automatske objave u R02.

## 3. Hosting (tek nakon provjere sadržaja)
GitHub je spremište, nije automatski javna stranica. GitHub Pages na besplatnom planu uglavnom traži javni repozitorij; zato ne objavljuj privatni repozitorij. Predlažemo Cloudflare Pages: https://developers.cloudflare.com/pages/get-started/git-integration/ . Repozitorij ostaje privatan, a generirani web može biti javno dostupan. Vidljivost weba nije isto što i vidljivost repozitorija.
- Prvo izvesti i usporediti V6, odobriti prava, sadržaj i vizualizacije, testirati lokalno. U ovom paketu još ništa nije označeno odobrenim za javnu objavu.
- Nakon odobrenja otvori Cloudflare račun → Workers & Pages → Create → Pages / Import an existing Git repository → autoriziraj samo repozitorij `modul-nastava` → Production branch `main`, framework preset None, build command `python3 skripte/izradi.py --objava`, build output directory `objava`. Provjeri dostupnost Pythona 3.12 u build okruženju. Isprobaj preview prije spajanja. Ako se sučelje promijeni, slijedi službenu dokumentaciju.
- Nikada ne objavljuj `web/`, korijen repozitorija, `izvorni-web/`, `studio/` ni sirovu bazu. Javni build trenutno konzervativno izostavlja zadatke s arhivskim slikama i vizualizacijama; potrebno je razviti i provjeriti odobreni sustav za javne vizualizacije.
- Domena nije nužna za GitHub ili probni hosting. Nakon stabilne objave dodaj vlastitu domenu. Nastavna i razvojna verzija moraju biti razdvojene. Učenicima ne dijeli preview s neprovjerenim sadržajem.

## 4. Što tražimo iz Worka
Pripremi aktualnu V6 (ili noviju ako postoji) kao ZIP sa svim HTML/CSS/JS/JSON/TeX, slikama, točnim ID-evima, izvornim konfiguracijama i testnim izvještajem. Sačuvaj svih 101 ranije evidentiranih zapisa 4.5/4.6 uz stvarni aktualni status; 12 nejednadžbi u koracima i 27 grafičkih prikaza; noviji prototip 46 jednadžbi, parnost, formule redukcije, podsjetnik. Bez regeneriranja, bez redizajna. Usporedi s R02 po izvoru, ID-u i sadržaju; prednost imaju posljednje odobrene izmjene. Dovršenost nastavne obrade nije isto što i tehnička migracija.

Službene upute: https://docs.github.com/en/desktop/adding-and-cloning-repositories/cloning-and-forking-repositories ; https://docs.github.com/en/pages/quickstart ; https://developers.cloudflare.com/pages/configuration/build-configuration/ .
