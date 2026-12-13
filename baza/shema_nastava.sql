-- MODUL: početna relacijska baza za nastavnu migraciju. SQLite, bez vanjskog poslužitelja.
-- Potpuni ER nacrt je zasebno u ER_model_nacrt_01.dbml; ovdje je samo radni podskup.
-- Primarni ključevi su trajne tekstualne oznake iz JSON-a, ne brojevi redaka.
-- .tex i metapodaci su glavni izvor; ova baza se ponovno gradi, ne uređuje ručno.
PRAGMA foreign_keys=ON;
CREATE TABLE cjeline(id TEXT PRIMARY KEY, naziv TEXT NOT NULL, redoslijed INTEGER NOT NULL UNIQUE, status TEXT NOT NULL);
CREATE TABLE lekcije(id TEXT PRIMARY KEY, cjelina_id TEXT NOT NULL REFERENCES cjeline(id), oznaka TEXT NOT NULL UNIQUE, naziv TEXT NOT NULL, redoslijed INTEGER NOT NULL, status TEXT NOT NULL, objava TEXT NOT NULL, UNIQUE(cjelina_id,redoslijed));
CREATE TABLE izvori(id TEXT PRIMARY KEY, naziv TEXT NOT NULL, vrsta TEXT NOT NULL, napomena TEXT);
CREATE TABLE sadrzaji(id TEXT PRIMARY KEY, tex_putanja TEXT NOT NULL UNIQUE, sha256 TEXT NOT NULL);
CREATE TABLE zadaci(id TEXT PRIMARY KEY, izvor_id TEXT NOT NULL REFERENCES izvori(id), oznaka_izvora TEXT NOT NULL, naziv TEXT NOT NULL, stranica INTEGER, status TEXT NOT NULL, objava TEXT NOT NULL, napomena_id TEXT REFERENCES sadrzaji(id), UNIQUE(izvor_id,oznaka_izvora));
CREATE TABLE zadaci_lekcije(zadatak_id TEXT REFERENCES zadaci(id), lekcija_id TEXT REFERENCES lekcije(id), PRIMARY KEY(zadatak_id,lekcija_id));
CREATE TABLE podzadaci(id TEXT PRIMARY KEY, zadatak_id TEXT NOT NULL REFERENCES zadaci(id), oznaka TEXT, redoslijed INTEGER NOT NULL, tezina INTEGER CHECK(tezina IS NULL OR tezina BETWEEN 1 AND 5), tekst_id TEXT REFERENCES sadrzaji(id), napomena_id TEXT REFERENCES sadrzaji(id), UNIQUE(zadatak_id,redoslijed));
CREATE TABLE rjesenja(id TEXT PRIMARY KEY, podzadatak_id TEXT NOT NULL REFERENCES podzadaci(id), metoda_id TEXT, glavno INTEGER NOT NULL CHECK(glavno IN(0,1)), rezultat_id TEXT REFERENCES sadrzaji(id));
CREATE UNIQUE INDEX jedno_glavno_rjesenje ON rjesenja(podzadatak_id) WHERE glavno=1;
CREATE TABLE koraci(id TEXT PRIMARY KEY, rjesenje_id TEXT NOT NULL REFERENCES rjesenja(id), redoslijed INTEGER NOT NULL, naslov TEXT, sadrzaj_id TEXT NOT NULL REFERENCES sadrzaji(id), podsjetnik_id TEXT REFERENCES sadrzaji(id), UNIQUE(rjesenje_id,redoslijed));
CREATE TABLE uvjeti(podzadatak_id TEXT REFERENCES podzadaci(id), redoslijed INTEGER, sadrzaj_id TEXT NOT NULL REFERENCES sadrzaji(id), PRIMARY KEY(podzadatak_id,redoslijed));
CREATE TABLE vizualizacije(id TEXT PRIMARY KEY, vrsta TEXT NOT NULL, verzija INTEGER NOT NULL, komponenta TEXT NOT NULL, opis TEXT);
CREATE TABLE zadaci_vizualizacije(zadatak_id TEXT REFERENCES zadaci(id), redoslijed INTEGER NOT NULL, vizualizacija_id TEXT NOT NULL REFERENCES vizualizacije(id), pozicija TEXT NOT NULL, parametri_json TEXT NOT NULL, PRIMARY KEY(zadatak_id,redoslijed));
CREATE TABLE koraci_vizualizacije(korak_id TEXT REFERENCES koraci(id), redoslijed INTEGER NOT NULL, vizualizacija_id TEXT NOT NULL REFERENCES vizualizacije(id), pozicija TEXT NOT NULL, parametri_json TEXT NOT NULL, PRIMARY KEY(korak_id,redoslijed));
CREATE INDEX zadaci_lekcije_po_lekciji ON zadaci_lekcije(lekcija_id);
-- Programi/ishodi, bodovanje, testovi i naplata ostaju dio ER nacrta, nisu implementirani u ovom radnom katalogu.

-- Dodatni metodički dijelovi koraka, s posebnim izvorima za Studio.
CREATE TABLE koraci_pomoc (
    korak_id TEXT NOT NULL REFERENCES koraci(id),
    vrsta TEXT NOT NULL CHECK(vrsta IN ('provjera','tablica','grana')),
    redoslijed INTEGER NOT NULL,
    sadrzaj_id TEXT NOT NULL REFERENCES sadrzaji(id),
    PRIMARY KEY (korak_id,vrsta,redoslijed)
);
