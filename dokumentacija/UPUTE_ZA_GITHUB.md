# Nadogradnja postojećeg modul-nastava na R03

## Prvo otvori pregled

1. Raspakiraj ZIP u zasebnu mapu. Uđi u modul-nastava.
2. Za pregled otvori web/index.html u pregledniku. Za Studio dvaput klikni POKRENI_STUDIO.bat. Koristiš svoj postojeći Python.
3. Ako je stari Studio još pokrenut, zatvori njegov prozor prije pokretanja novog jer koriste isti lokalni port. Studio se otvara na [127.0.0.1:8765](http://127.0.0.1:8765/studio/index.html).
4. **Uredi zadatak i korake** služi za naziv, iznimke omjera, LaTeX koraka, podsjetnik, pomoćnu provjeru i JSON parametre vizualizacija. **Univerzalni dizajn** mijenja predloške i globalne postavke, a **Matematički sadržaj** otvara sve izvorne .tex datoteke. Spremanje iznova gradi lokalni nastavni web.

## Nakon odluke o nadogradnji

1. U GitHub Desktopu otvori postojeći privatni repozitorij **modul-nastava**. Odaberi **Fetch origin**, pa **Pull origin** ako postoji nova verzija za preuzimanje.
2. U **Changes** pregledaj lokalne razlike. Probne izmjene Studija koje želiš odbaciti označi pojedinačno. Ako postoji vrijedna lokalna izmjena, prvo spremi njezinu kopiju izvan klona.
3. Odaberi **Branch → New branch**, upiši **r03-nastava** i zadrži osnovu na postojećoj glavnoj grani.
4. Odaberi **Repository → Show in Explorer**. Iz raspakiranog paketa kopiraj sadržaj mape modul-nastava u otvorenu mapu repozitorija i potvrdi zamjenu istoimenih datoteka. Sačuvaj postojeću mapu .git.
5. Pokreni POKRENI_STUDIO.bat iz kopije u repozitoriju. Provjeri barem 4.3.1, 4.5.2, 4.5.11, jedan zadatak iz 4.6 i karticu za uređivanje zadatka. U prikazu **Changes** vidjet ćeš nove izvore i dokumentaciju. Mape web i objava i izvedeni SQLite katalog se regeneriraju i Git ih preskače.
6. U GitHub Desktopu upiši opis **MODUL R03 – objedinjena nastavna verzija** i klikni **Commit to r03-nastava**. Commit sprema povijest samo na računalu. **Publish branch** ili **Push origin** šalje commit na postojeći privatni GitHub.
7. Tek kad odobriš R03, možeš spojiti granu u glavnu. Commit i push u privatni repo ne objavljuju ovu verziju na postojećoj adresi nastavnog weba. Objavljivanje je zaseban korak.

Ako trebaš vratiti stanje prije nadogradnje, u GitHub Desktopu vrati se na glavnu granu.
