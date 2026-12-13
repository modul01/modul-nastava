# MODUL – obvezna specifikacija prikaza riješenih zadataka

ID: MODUL-UI-20261213-01
Datum: 13.12.2026.
Status: odobren zahtjev korisnice; nije potvrđena implementacija ni testiranje.
Referentna verzija: R03. Izvor: razgovor o prikazu R03, korisničke snimke zaslona i posljednja korekcija korisnice. Ova specifikacija ima prednost nad ranijim prijedlogom zamjene prethodnog koraka novim ili prikazom teksta zadatka desno.

## Navigacija
- Sklopivi bočni izbornik za odabir cjeline, lekcije i zadatka. Ukloniti velike kartice i nizove gumba za izbor lekcija i zadataka iz glavnog prostora.
- U glavnom prikazu ostaviti gumbe Prethodna/Sljedeća lekcija i Prethodni/Sljedeći zadatak, te gumb Sljedeći korak za otkrivanje postupka.

## Tekst zadatka i postupak
- Tekst zadatka stalno vidljiv na vrhu zaslona, neovisno o skrolanju; ne ponavljati ga desno.
- Svaki korak zauzima točno jedan raspoloživi okvir prikaza ispod fiksnog teksta zadatka, uz uračunatu visinu navigacije i podsjetnika prema uređaju.
- Koraci se nižu vertikalno. Klik na Sljedeći korak otkriva novi korak ispod prethodnog i automatski pomiče prikaz do njega. Svi prethodni otvoreni koraci ostaju dostupni skrolanjem gore-dolje; ne zamjenjivati ih novim korakom.
- Ako sadržaj pojedinog koraka prelazi raspoloživu visinu, taj okvir ima vlastiti unutarnji scroll.
- Istodobno se uvijek vide tekst zadatka i trenutni korak rješavanja.

## Dosad smo dobili
- Stalno vidljiv kumulativni podsjetnik desno na računalu i tabletu (postupak : podsjetnik 75:25); na mobitelu stalno dolje (70:30 raspoložive visine za postupak i podsjetnik).
- Uz svaki rezultat prikazati broj pripadajućeg izvornog koraka, bez izmišljanja rezultata za korake bez sažetka.
- Rezultat se prikazuje odmah pri otkrivanju pripadajućeg koraka, ne unaprijed. Prethodni rezultati ostaju vidljivi.
- Kompaktan i centriran matematički zapis, dosljedan prored, bez nepotrebnog rastezanja redaka i praznina.

## Grafovi i matematički izgled
- Ujednačen, kompaktan prored i centrirani matematički izrazi; ne razvlačiti retke ni ostavljati nepotreban razmak između računa.
- Grafovi uredni, s matematički točnim koordinatnim osima, mjerilom, označenim karakterističnim točkama i skladnim proporcijama; ne deformirati parabolu ili druge funkcije.
- Zadržati sve ranije odobrene postavke brojevnih kružnica, projekcije, boje, tablice predznaka, interaktivnost i pomoćne postupke. Ova promjena ne odobrava redizajn tih komponenti mimo prethodnih dogovora.

## Tehnička primjena i kriteriji prihvata
- Jedan univerzalni predložak riješenih zadataka, dostupan za uređivanje u MODUL Studiju, a ne zasebne izmjene svakog zadatka.
- Sačuvati matematičku bazu, postojeće zadatke, rješenja, LaTeX, identifikatore i odobrene funkcionalnosti.
- Provjeriti stvarni prikaz na računalu, tabletu i mobitelu, na kratkom i dugom koraku, automatsko pomicanje, povratak na prethodne korake, stalno vidljiv tekst zadatka, numeriranje i sinkronizaciju podsjetnika te točnost grafova.
- Status promijeniti u ugrađeno/testirano samo nakon dokaza. Ne mijenjati postojeći GitHub repozitorij bez potvrde korisnice.
