# Provjera R02 – 13.12.2026.

Provedeno u lokalnom okruženju:
- Izgradnja iz istih `.tex` i JSON izvora: 6 cjelina, 9 lekcija, 46 zadataka, 95 podzadataka, 95 rješenja, 329 koraka, 823 sadržaja; 3 veze zadatak-vizualizacija, 42 veze korak-vizualizacija.
- SQLite foreign_key_check i integrity_check uspješni; referencirane .tex datoteke i grafički izvori provjereni tijekom izgradnje.
- Lokalni Studio HTTP API: učitavanje kataloga, promjena boje i stvarni upis JSON-a, neispravna boja odbijena, spremanje .tex i ponovna izgradnja, neispravna putanja odbijena, zahtjev bez lokalnog tokena odbijen, stvaranje nacrta zadatka i novog koraka. Privremene testne promjene uklonjene, vraćeni originali, ponovno izgrađen katalog.
- Node provjera sintakse web-izvor/app.js i studio/studio.js uspješna. Python sintaksa Studio/postavke uspješna.
- Konzervativni build --objava uspješan; nema odobrenih zadataka/lekcija i ne uključuje arhivu. Ne objavljivati ga kao gotov MODUL.

Nije provedeno: Chromium je vratio ERR_BLOCKED_BY_ADMINISTRATOR za lokalni URL. Nije potvrđen stvarni vizualni prikaz, korisnički drag/drop, responsive izgled i MathJax prikaz u pregledniku. Nije provedena matematička revizija svih starijih zapisa, stvarna GitHub Actions izvedba, objava na hosting ni migracija V6. Prvo testirati na vlastitom računalu; R02 je radni paket, ne produkcijska verzija.
