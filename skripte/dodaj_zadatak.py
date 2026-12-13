"""Dodavanje praznog zadatka sa stabilnim ID-em, bez mijenjanja programskog koda.
Primjer: python skripte/dodaj_zadatak.py TRIG-SV-L01 "Moj zadatak"
Nastavnica zatim uređuje .tex datoteke i podaci.json u novoj mapi.
"""
from pathlib import Path
from uuid import uuid4
import argparse,json
from uvoz_v3 import BASE,json_write,tex
p=argparse.ArgumentParser(description=__doc__);p.add_argument('lekcija');p.add_argument('naziv');args=p.parse_args()
if not any(json.loads(x.read_text())['id']==args.lekcija for x in (BASE/'lekcije').glob('*/podaci.json')):raise SystemExit('Lekcija ne postoji; prvo odaberi njezin ID iz baze/sadrzaj/lekcije.')
zid='MOD-'+uuid4().hex;pid=zid+'-P01';rid=pid+'-R01';d=Path('zadaci')/zid;pd=d/pid
izvori=BASE/'izvori.json';sources=json.loads(izvori.read_text());sid='IZV-MODUL-VLASTITI'
if not any(s['id']==sid for s in sources):
    sources.append({'id':sid,'naziv':'Vlastiti MODUL materijal','vrsta':'vlastiti','napomena':'Odobrenje javne objave zasebno evidentirati na zadatku.'});json_write(izvori,sources)
row={'id':zid,'naziv':args.naziv,'oznaka_izvora':zid,'izvor_id':sid,'stranica':None,'lekcije':[args.lekcija],'programi':[],'ishodi':[],'status':'nacrt','objava':'provjeriti','napomena':None,'vizualizacije':[],'podzadaci':[{'id':pid,'oznaka':'','redoslijed':1,'tezina':None,'tipovi':[],'zadatak':tex(pd/'zadatak.tex','% Ovdje napiši tekst i formulu zadatka.\n'),'uvjeti':[],'napomena':None,'rjesenja':[{'id':rid,'metoda_id':None,'glavno':True,'rezultat':tex(pd/'rezultat.tex','% Ovdje napiši konačno rješenje.\n'),'koraci':[{'id':rid+'-K01','redoslijed':1,'naslov':'Prvi korak','sadrzaj':tex(pd/'rjesenje/korak-01.tex','% Ovdje napiši prvi korak i zašto ga radimo.\n'),'podsjetnik':None,'vizualizacije':[]}]}]}]}
json_write(BASE/d/'podaci.json',row);print('Novi zadatak:',BASE/d)
