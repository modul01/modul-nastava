"""Provjera univerzalnih postavki prije izgradnje ili spremanja iz Studija."""
from pathlib import Path
import json, re
ROOT=Path(__file__).resolve().parents[1]
PUTANJE={'dizajn':'dizajn/globalne-postavke.json','zadatak':'predlosci/rijeseni-zadatak.json','lekcija':'predlosci/stranica-lekcije.json'}
def ucitaj():
    p={k:json.loads((ROOT/v).read_text(encoding='utf8')) for k,v in PUTANJE.items()}
    provjeri(p)
    return p

def provjeri(p):
    def broj(v,a,b):
        if type(v) is not int or not a<=v<=b: raise ValueError(f'Vrijednost {v} mora biti cijeli broj od {a} do {b}.')
    d=p['dizajn']; d.setdefault('font','system'); z=p['zadatak']; l=p['lekcija']
    if d['font'] not in ('system','arial','georgia','verdana'):
        raise ValueError('Odaberi jedan od dostupnih fontova.')
    for k in ('boja_naglaska','boja_pozadine','boja_teksta','boja_gumba_tekst'):
        if not re.fullmatch(r'#[0-9a-fA-F]{6}',d[k]): raise ValueError(f'Neispravna boja: {k}')
    for k,a,b in [('velicina_teksta',12,26),('velicina_matematike',14,32),('rub_gumba',0,30),('visina_gumba',36,80),('razmak',4,40),('sirina_stranice',800,1600)]: broj(d[k],a,b)
    for k in ('racunalo','tablet','mobitel'):
        u=z[k];broj(u['udio_postupka'],50,85)
        if u['podsjetnik'] not in (('dolje',) if k=='mobitel' else ('lijevo','desno','dolje')): raise ValueError('Neispravan položaj podsjetnika.')
        if u['navigacija'] not in ('gore','dolje'): raise ValueError('Neispravan položaj navigacije.')
    for k in ('tekst_prethodni','tekst_sljedeci'):
        if not isinstance(z[k],str) or not 1<=len(z[k])<=80: raise ValueError('Tekst gumba mora imati 1–80 znakova.')
    if z['polozaj_gumba'] not in ('lijevo','sredina','desno','rasporedi'):raise ValueError('Neispravan položaj gumba.')
    if type(z['prikazi_podsjetnik']) is not bool:raise ValueError('Podsjetnik: očekuje se true ili false.')
    if z['prikaz_vizualizacije'] not in ('uz_korak','ispod_koraka'):raise ValueError('Neispravan raspored vizualizacije.')
    if sorted(l['redoslijed_sekcija'])!=sorted(['hero','napomena','cjeline','lekcije','sadrzaj']):raise ValueError('Svaka sekcija mora biti navedena točno jednom.')
    for k in ('stupci_racunalo','stupci_tablet','stupci_mobitel'):broj(l[k],1,4)
    return p
