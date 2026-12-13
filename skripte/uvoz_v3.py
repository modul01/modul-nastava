"""Jednokratni uvoz spremljenih podataka. NE pokretati za redovno uređivanje.
Nakon prvog uvoza izvor istine su datoteke unutar baza/sadrzaj.
"""
from pathlib import Path
import json, re, sys
ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / 'baza/sadrzaj'
SRC = ROOT / 'izvorni-web/izvorni-podaci-v3.json'

def json_write(p, obj):
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(obj, ensure_ascii=False, indent=2)+'\n', encoding='utf8')

def tex(p, value, math=False):
    """Spremi LaTeX fragment, ne cijeli dokument. U tekstu je math u delimiterima."""
    if value is None or value == '': return None
    p = BASE / p
    p.parent.mkdir(parents=True, exist_ok=True)
    value = str(value)
    p.write_text(('\\['+value+'\\]' if math else value)+'\n', encoding='utf8')
    return p.relative_to(BASE).as_posix()

def mixed(p, blocks):
    return tex(p, '\n\n'.join('\\['+str(b['math'])+'\\]' if b.get('math') else str(b.get('text','')) for b in blocks))

def q_convert(q, folder):
    d=folder/q['id']; return {'id':q['id'],'pitanje':tex(d/'pitanje.tex', q['prompt']),'formula':tex(d/'formula.tex',q.get('math'),True),'vrsta':q['kind'],'tocan_indeks':q.get('answer'),'brojcana_vrijednost':q.get('value'),'opcije':[tex(d/f'opcija-{i+1:02}.tex',o.get('math') or o.get('text'),bool(o.get('math'))) for i,o in enumerate(q.get('options',[]))],'pomoc':tex(d/'pomoc.tex',q.get('hint')),'tocno':tex(d/'tocno.tex',q.get('why')),'netocno':tex(d/'netocno.tex',q.get('wrong'))}

def main():
    if BASE.exists() and any(BASE.iterdir()): raise SystemExit('Uvoz zaustavljen: sadržaj već postoji. Ne prepisujemo uređene datoteke.')
    a=json.loads(SRC.read_text()); source=a['source']; lessons=[]
    mapping=['4.3.1','4.3.2','4.3.3','4.3.4','4.3.5','4.3.6']
    for i,l in enumerate(a['lessons']):
        lid='TRIG-SV-L'+str(i+1).zfill(2); d=Path('lekcije')/lid
        row={'id':lid,'oznaka':mapping[i],'cjelina':'4.3','naziv':l['title'],'podnaslov':l['subtitle'],'redoslijed':i+1,'status':'uvezeno_za_provjeru','objava':'provjeriti','uvod':tex(d/'uvod.tex',l['intro']),'teorija':mixed(d/'teorija.tex',l['blocks']),'podsjetnik':tex(d/'podsjetnik.tex',l['remember']),'vizualizacija':l['graph'],'primjer':{'naziv':l['example']['title'],'zadatak':tex(d/'primjer-zadatak.tex',l['example']['math'],True),'rjesenje':mixed(d/'primjer-rjesenje.tex',l['example']['steps'])},'pitanja':[q_convert(q,d/'pitanja') for q in l['questions']]}
        json_write(BASE/d/'podaci.json',row);lessons.append(row)
    for t in source['tasks']:
        zid='TRIG-SV-'+str(t['number']).zfill(4); d=Path('zadaci')/zid
        # Početna klasifikacija po skupinama iz V3. Nepotvrđene ishode i razine ostavljamo praznima.
        ids=[lessons[0]['id']] if t['number']<=4 else [lessons[1]['id']] if t['number']<=10 else [lessons[2]['id']] if t['number']<=16 else [lessons[3]['id']] if t['number']<=22 else [lessons[4]['id']] if t['number']<=25 else [lessons[5]['id']]
        row={'id':zid,'naziv':t['title'],'oznaka_izvora':str(t['number']),'izvor_id':'IZV-SV-V3','stranica':t['source_page'],'lekcije':ids,'programi':[],'ishodi':[],'status':'uvezeno_za_provjeru','objava':'provjeriti','napomena':tex(d/'napomena.tex',t.get('note')),'vizualizacije':([{'id':'VIZ-SV-SLIKA','parametri':{'datoteka':t['graph']},'pozicija':'zadatak','redoslijed':1}] if t.get('graph') else []),'podzadaci':[]}
        for i,p in enumerate(t['parts'],1):
            pid=zid+'-P'+str(i).zfill(2); pd=d/pid
            result=p.get('result',''); ismath=bool(re.search(r'[\\=^_{}<>]',result))
            steps=[{'id':pid+'-R01-K'+str(j).zfill(2),'redoslijed':j,'sadrzaj':mixed(pd/'rjesenje'/f'korak-{j:02}.tex',[b]),'podsjetnik':None,'vizualizacije':[]} for j,b in enumerate(p['steps'],1)]
            row['podzadaci'].append({'id':pid,'oznaka':p['label'],'redoslijed':i,'tezina':None,'tipovi':[],'zadatak':tex(pd/'zadatak.tex',p['formula'],True),'uvjeti':[tex(pd/f'uvjet-{j:02}.tex',v,True) for j,v in enumerate(p['conditions'],1)],'napomena':tex(pd/'napomena.tex',p.get('note')),'rjesenja':[{'id':pid+'-R01','metoda_id':None,'glavno':True,'rezultat':tex(pd/'rezultat.tex',result,ismath),'koraci':steps}]})
        json_write(BASE/d/'podaci.json',row)
    extra={'id':'TRIG-SV-DODATNO','naziv':'Uvodni zadaci i pitalice','uvodni':[{'oznaka':v['label'],'sadrzaj':tex(Path('dodatno')/f'uvodni-{i:02}.tex',v['text']+'\n\n'+'\n\n'.join('\\['+m+'\\]' for m in v.get('math',[]))+'\n\n'+v.get('note',''))} for i,v in enumerate(source['intro_tasks'],1)],'pitalice':[{'oznaka':v['label'],'tvrdnja':tex(Path('dodatno')/f'pitalica-{i:02}-zadatak.tex',v['claim']),'rjesenje':tex(Path('dodatno')/f'pitalica-{i:02}-rjesenje.tex',v['answer']+'\n\n'+v['reason'])} for i,v in enumerate(source['pitfalls'],1)],'kviz':[q_convert(q,Path('dodatno/kviz')) for q in a['quiz']]}
    json_write(BASE/'dodatno/podaci.json',extra)
    print('V3 uvezen: 6 lekcija, 26 zadataka, 75 podzadataka, 18 vođenih pitanja, 10 kviz-pitanja.')
if __name__=='__main__':main()
