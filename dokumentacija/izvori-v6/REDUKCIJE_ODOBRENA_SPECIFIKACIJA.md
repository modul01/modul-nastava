# Konačni podsjetnik za redukcije – što je sačuvano od dogovora

Izvor: dostupni sažeci razgovora „Nastavak bez Worka” od 11.12.2026. Odobreno je u prototipu; ugradnja u objavljeni Site nije potvrđena. Ovaj dokument je specifikacija dogovora, a ne rekonstrukcija nedostupnog izvornog koda.

## Skupine formula

| Skupina | Formula |
|---|---|
| π±t | sin(π−t) = sin t |
| π±t | sin(π+t) = −sin t |
| π±t | cos(π−t) = −cos t |
| π±t | cos(π+t) = −cos t |
| π/2±t | sin(π/2−t) = cos t |
| π/2±t | sin(π/2+t) = cos t |
| π/2±t | cos(π/2−t) = sin t |
| π/2±t | cos(π/2+t) = −sin t |

## Obvezan izgled i ponašanje

- Zelena početna točka T(t) uvijek ostaje vidljiva.
- Za prvu skupinu uspoređuju se T, A(π−t) i B(π+t); za drugu T, A(π/2−t) i B(π/2+t).
- Tri gumba: **Sve tri točke**, **T i A**, **T i B**. Ne smiju se dobiti izolirani A ili B bez T.
- Uključiti pripadajuće ortogonalne projekcije svih trenutačno vidljivih točaka.
- Sinusi i kosinusi prikazuju se na stvarnim koordinatnim osima, od ishodišta do projekcijske točke, u bojama pripadnih točaka.
- Puni obojeni odsječci su pravokutne trake priljubljene uz os; ne pomicati ih na zasebne paralelne pravce.
- Zajedničke projekcije uspoređuju se na istom pravcu, s jasnim odnosima koordinata. Oznake su uz odgovarajuće projekcijske točke.
- Sačuvati klizač t, izdvajanje prikaza sinusa/kosinusa i mogućnost skrivanja formula.
- Sve buduće kružnice trebaju slijediti konačni odobreni vizual. Točne pojedinosti koje nisu vidljive u dostupnim datotekama ne izmišljati; dopuniti izvorni prototip kad se pribavi njegov kod.

## Metodički kontekst

Učenici u ovoj fazi nisu učili adicijske formule. Pri obradi zadataka poput 4.5.2 koristiti ove redukcije uz prikaz upravo transformiranih argumenata i njihovih projekcija. Ne uvoditi adicijske formule ni pretvaranje zbroja u umnožak kao prečac.
