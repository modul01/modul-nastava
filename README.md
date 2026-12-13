# MODUL – Nastava / R02

Privatni radni repozitorij. **Ovo nije cjeloviti izvoz V6 i nije zamjena za postojeći nastavni web.** R02 nadograđuje R01 bez brisanja izvornog sadržaja.

## Počni ovdje (Windows)
1. Prati `dokumentacija/UPUTE_ZA_GITHUB.md`. Raspakiraj ZIP i kopiraj sadržaj mape `modul-nastava` u klonirani privatni repozitorij.
2. Instaliraj Python 3.12 (https://www.python.org/downloads/windows/). Pokreni `POKRENI_STUDIO.bat` dvoklikom. Otvara se lokalni Studio na http://127.0.0.1:8765/studio/index.html. Prozor naredbenog retka ostaje otvoren dok radiš; zatvori ga kada završiš.
3. Ako želiš samo pregled, otvori `web/index.html` iz raspakiranog paketa. To je radna kopija, ne objavljeni web.
4. Izmjene u Studiju spremaju se u izvorne datoteke na računalu. GitHub Desktop: Commit → Push. Prije sljedećeg uređivanja Fetch/Pull origin. Ne uređuj iste datoteke na dvije lokacije istodobno.
5. Učenicima do provjerene migracije ostaje postojeći web. Ne objavljuj arhivu ili neprovjerene materijale.

## Gdje se što nalazi
| Mapa | Namjena |
|---|---|
| `baza/sadrzaj/zadaci/` | Jedna mapa po trajnom ID-u; .tex zadatka, uvjeta, koraka, rezultata i JSON metapodaci. |
| `baza/sadrzaj/lekcije/` | Teorija, vođeni primjeri, pitanja. |
| `baza/sadrzaj/vizualizacije/` | Sačuvani grafički prikazi; `vizualizacije.json` opisuje komponente i verzije. |
| `baza/katalog.sqlite` | Izvedeni relacijski katalog; ne uređivati ručno. |
| `baza/shema_nastava.sql` | Radni podskup ER modela, PK/FK i ograničenja. |
| `baza/ER_model_nacrt_01.dbml` | Širi model iz prethodnog razgovora, nije finaliziran. |
| `dizajn/` | Globalne boje, fontovi i dimenzije; Studio i kod koriste isti JSON. |
| `predlosci/` | Univerzalni raspored lekcije i riješenog zadatka; zasebni uređaji. |
| `web-izvor/` | HTML, CSS i JavaScript; komentari na hrvatskom. MathJax lokalno s licencom. |
| `studio/` | Lokalno vizualno i LaTeX uređivanje. Nije dio javnog weba. |
| `skripte/` | Izgradnja, provjera, lokalni poslužitelj i dodavanje zadataka. |
| `izvorni-web/` | Privatna arhiva V3 i starijeg prototipa; ne uređivati. |
| `web/` | Generirani lokalni pregled (ne ide na GitHub). |
| `objava/` | Generirani sadržaj odobren za javnu objavu; u R02 trenutno nema odobrenih lekcija/zadataka. |
| `dokumentacija/` | Upute, raniji dogovori, stanje, plan arhitekture i testovi. |

## Uređivanje
- Studio: `Univerzalni dizajn` mijenja JSON, `Matematički sadržaj` mijenja .tex, `Dodavanje zadatka` izrađuje nacrt i korake. Učitaj izmjene iz koda ponovno nakon uređivanja u datotekama. U pravilu jedan urednik istodobno.
- GitHub ili uređivač koda: promijeni istu izvornu JSON/.tex datoteku, nikada generirani `web/` ili `katalog.sqlite`. ID se ne mijenja. `.tex` fragmenti koriste `\(...\)` i `\[...\]`, ne puni LaTeX dokument s preambulom.
- Ručno: `python skripte/izradi.py`. Dodavanje: `python skripte/dodaj_zadatak.py TRIG-SV-L01 "Naziv"` (provjeri ID lekcije u katalogu). Za objavu `python skripte/izradi.py --objava` – konzervativni filtar prava i statusa, bez privatne arhive i starih skenova. Ne objavljuj ovu praznu/partialnu nastavnu stranicu kao zamjenu V6.
- `dokumentacija/DOGOVORI_I_STANJE_R02.md` je kontrolni popis: dogovor nije implementacija. `CENTRALNI_REGISTAR.md` čuva 48 ranijih dogovora iz izvoza; ne prepisivati povijest.

## Granice R02
46 zapisa zadataka (26 svojstava + 20 starijih jednadžbi), 95 podzadataka, 329 koraka, 823 .tex. V6, noviji prototip 46 jednadžbi, 12 nejednadžbi, novija parnost i redukcije nisu migrirani. Treba aktualni izvoz, ne ponovno rješavanje. Neki stariji inline zapisi još nisu u potpunosti LaTeX; sadržaj nije matematički auditiran. Studio podržava univerzalne predloške, povlačenje sekcija i omjera, stvarni upis u lokalne datoteke, dodavanje zadatka/koraka, postojeći LaTeX. Nema potpuno slobodnog drag-and-drop editora svih elemenata, pojedinačnih iznimaka, editora interaktivnih vizualizacija, server-side GitHub sinkronizacije, produkcijske administracije, korisničkih računa, AI razgovora ni naplate. Pregled u Chromiumu blokiran je pravilima okruženja; API i izgradnja testirani. Prije uporabe u nastavi provjeri lokalni prikaz. Ne otvaraj lokalni Studio internetu.
