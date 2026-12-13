"""MODUL: iz .tex i JSON izvora izgradi lokalni web i SQLite katalog.
Pokretanje iz korijena: python skripte/izradi.py
Ne uređuje izvorni sadržaj i ne objavljuje ništa na internetu.
"""
from pathlib import Path
import hashlib, json, sqlite3, shutil, tempfile, argparse
from postavke import ucitaj
ROOT=Path(__file__).resolve().parents[1]
BASE=ROOT/'baza/sadrzaj'

def read_json(p): return json.loads(p.read_text(encoding='utf8'))
def safe_path(rel):
    p=(BASE/rel).resolve()
    if not p.is_relative_to(BASE.resolve()) or not p.is_file(): raise ValueError(f'Neispravna putanja: {rel}')
    return p

def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--objava',action='store_true',help='Izradi samo sadržaje čija je objava izričito odobrena; bez arhive i starih skenova.'); args=parser.parse_args()
    cj=read_json(BASE/'cjeline.json'); izv=read_json(BASE/'izvori.json'); viz=read_json(BASE/'vizualizacije.json'); lek=sorted([read_json(p) for p in (BASE/'lekcije').glob('*/podaci.json')],key=lambda l:(l['cjelina'],l['redoslijed'])); zad=sorted([read_json(p) for p in (BASE/'zadaci').glob('*/podaci.json')],key=lambda t:t['id']); extra=read_json(BASE/'dodatno/podaci.json')
    # Katalog je izveden i zamjenjuje se tek nakon uspješne provjere svih ključeva.
    with tempfile.TemporaryDirectory(dir=ROOT) as td:
        temp=Path(td); dbfile=temp/'katalog.sqlite'; db=sqlite3.connect(dbfile);db.executescript((ROOT/'baza/shema_nastava.sql').read_text(encoding='utf8'))
        def insert(table,*v): db.execute(f"INSERT INTO {table} VALUES({','.join('?' for _ in v)})",v)
        content={}
        def ref(p):
            if not p:return None
            f=safe_path(p)
            if f.suffix!='.tex':raise ValueError(f'Očekivana .tex datoteka: {p}')
            if p not in content:
                value='\n'.join(line for line in f.read_text(encoding='utf8').splitlines() if not line.lstrip().startswith('%')); ident='TEX-'+hashlib.sha256(p.encode()).hexdigest()[:24]; content[p]=value
                insert('sadrzaji',ident,p,hashlib.sha256(f.read_bytes()).hexdigest())
            return 'TEX-'+hashlib.sha256(p.encode()).hexdigest()[:24]
        # U podacima za preglednik .tex putanja postaje objekt: tekst i izvorna putanja.
        def resolve(v):
            if isinstance(v,str) and v.endswith('.tex'):
                ref(v);return {'tex':content[v],'putanja':v}
            if isinstance(v,list):return [resolve(x) for x in v]
            if isinstance(v,dict):return {k:resolve(x) for k,x in v.items()}
            return v
        for x in cj:insert('cjeline',x['id'],x['naziv'],x['redoslijed'],x['status'])
        for x in izv:insert('izvori',x['id'],x['naziv'],x['vrsta'],x.get('napomena'))
        for x in viz:insert('vizualizacije',x['id'],x['vrsta'],x['verzija'],x['komponenta'],x.get('opis'))
        for l in lek:insert('lekcije',l['id'],l['cjelina'],l['oznaka'],l['naziv'],l['redoslijed'],l['status'],l['objava'])
        def vlinks(table,owner,items):
            for v in items:
                p=v.get('parametri',{}); dat=p.get('datoteka')
                if dat:
                    if v['id']=='VIZ-SV-SLIKA':
                        if Path(dat).name!=dat or not (ROOT/'izvorni-web/v3/assets'/dat).is_file():raise ValueError(f'Graf nedostaje: {dat}')
                    else:safe_path(dat)
                insert(table,owner,v['redoslijed'],v['id'],v['pozicija'],json.dumps(p,ensure_ascii=False))
        for t in zad:
            if not t['podzadaci']:raise ValueError(f"Nema podzadataka: {t['id']}")
            insert('zadaci',t['id'],t['izvor_id'],t['oznaka_izvora'],t['naziv'],t.get('stranica'),t['status'],t['objava'],ref(t.get('napomena')))
            for lid in t['lekcije']:insert('zadaci_lekcije',t['id'],lid)
            vlinks('zadaci_vizualizacije',t['id'],t.get('vizualizacije',[]))
            for p in t['podzadaci']:
                insert('podzadaci',p['id'],t['id'],p['oznaka'],p['redoslijed'],p.get('tezina'),ref(p.get('zadatak')),ref(p.get('napomena')))
                for i,u in enumerate(p['uvjeti'],1):insert('uvjeti',p['id'],i,ref(u))
                for r in p['rjesenja']:
                    insert('rjesenja',r['id'],p['id'],r.get('metoda_id'),int(r['glavno']),ref(r.get('rezultat')))
                    for k in r['koraci']:
                        insert('koraci',k['id'],r['id'],k['redoslijed'],k.get('naslov'),ref(k['sadrzaj']),ref(k.get('podsjetnik')))
                        vlinks('koraci_vizualizacije',k['id'],k.get('vizualizacije',[]))
                        for vrsta in ('provjera','tablica'):
                            if k.get(vrsta):
                                insert('koraci_pomoc',k['id'],vrsta,1,ref(k[vrsta]))
                        for redoslijed, grana in enumerate(k.get('grane',[]),1):
                            insert('koraci_pomoc',k['id'],'grana',redoslijed,ref(grana))
        # Učitava i provjerava svaki .tex na koji upućuju lekcije, pitalice i kvizovi.
        data={'cjeline':cj,'lekcije':resolve(lek),'zadaci':resolve(zad),'dodatno':resolve(extra),'vizualizacije':viz,'objava':args.objava,'broj_zadataka':len(zad),'postavke':ucitaj()}
        fk=db.execute('PRAGMA foreign_key_check').fetchall();assert not fk,fk
        assert db.execute('PRAGMA integrity_check').fetchone()[0]=='ok'
        counts={t:db.execute(f'SELECT COUNT(*) FROM {t}').fetchone()[0] for t in ['cjeline','lekcije','zadaci','podzadaci','rjesenja','koraci','sadrzaji','zadaci_vizualizacije','koraci_vizualizacije','koraci_pomoc']}
        db.commit();db.close()
        if args.objava:
            # Javni build je namjerno konzervativan. Bez potvrđenih prava ništa iz uvoza ne objavljujemo.
            data['lekcije']=[l for l in data['lekcije'] if l['objava']=='odobreno' and l['status']!='stariji_prototip']
            allowed={l['id'] for l in data['lekcije']}
            def safe_task(t):
                # Skenovi i stari grafovi traže zasebnu provjeru; ne kopiramo ih u javni build.
                return not t.get('vizualizacije') and not any(k.get('vizualizacije') for p in t['podzadaci'] for r in p['rjesenja'] for k in r['koraci'])
            data['zadaci']=[t for t in data['zadaci'] if t['objava']=='odobreno' and t['status']!='stariji_prototip' and allowed.intersection(t['lekcije']) and safe_task(t)]
            data['dodatno']=None;data['broj_zadataka']=len(data['zadaci']);data['vizualizacije']=[]
        out=temp/'web';shutil.copytree(ROOT/'web-izvor',out)
        if not args.objava:
            shutil.copytree(ROOT/'izvorni-web/v3',out/'prikazi/v3')
            # Izvorne slike i zasebne renderirane vizualizacije – samo lokalni pregled.
            shutil.copytree(BASE/'vizualizacije',out/'vizualizacije')
        # JS datoteka služi isključivo za lokalno čitanje sadržaja bez servera.
        (out/'podaci.js').write_text('/* Automatski izvedeno iz baze/sadrzaj. NE uređivati ovu datoteku. */\nwindow.MODUL = '+json.dumps(data,ensure_ascii=False).replace('\u2028','\\u2028').replace('\u2029','\\u2029')+';\n',encoding='utf8')
        (out/'.nojekyll').touch(); target=ROOT/('objava' if args.objava else 'web')
        if target.exists():shutil.rmtree(target)
        shutil.move(out,target);shutil.copy2(dbfile,ROOT/'baza/katalog.sqlite')
        (ROOT/'dokumentacija/REZULTAT_PROVJERE.json').write_text(json.dumps(counts,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
        print('Provjera prošla:',counts);print('Otvori:',target/'index.html')
if __name__=='__main__':main()
