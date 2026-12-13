"""Lokalni MODUL Studio. Pokreće se samo na vlastitom računalu; ne izlagati internetu.
Spremanje mijenja izvorne datoteke. GitHub Desktop potom sprema povijest (commit/push).
"""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import json, secrets, subprocess, sys, threading, webbrowser, urllib.parse, argparse, re, shutil
from postavke import ROOT, PUTANJE, ucitaj, provjeri
BASE=ROOT/'baza/sadrzaj'; TOKEN=secrets.token_urlsafe(32); LOCK=threading.Lock()

def json_read(p): return json.loads(p.read_text(encoding='utf8'))
def json_write(p,data): p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
def izgradi():
    p=subprocess.run([sys.executable,str(ROOT/'skripte/izradi.py')],cwd=ROOT,capture_output=True,text=True,encoding='utf8',errors='replace')
    if p.returncode: raise ValueError('Izgradnja nije uspjela: '+p.stderr[-3000:])
def tex_putanje(): return sorted(p.relative_to(BASE).as_posix() for p in BASE.rglob('*.tex') if p.is_file())
def katalog():
    return {'postavke':ucitaj(),'datoteke':tex_putanje(),'lekcije':[{'id':x['id'],'naziv':x['oznaka']+' '+x['naziv']} for p in sorted((BASE/'lekcije').glob('*/podaci.json')) for x in [json_read(p)]], 'zadaci':[{'id':x['id'],'naziv':x['naziv'],'podzadaci':[{'id':y['id'],'oznaka':y['oznaka'],'rjesenja':[{'id':z['id'],'koraci':len(z['koraci'])} for z in y['rjesenja']]} for y in x['podzadaci']]} for p in sorted((BASE/'zadaci').glob('*/podaci.json')) for x in [json_read(p)]]}
def sigurna_tex(rel):
    if rel not in tex_putanje(): raise ValueError('Odaberi postojeću .tex datoteku iz kataloga.')
    p=(BASE/rel).resolve()
    if not p.is_relative_to(BASE.resolve()): raise ValueError('Neispravna putanja.')
    return p

def datoteka_zadatka(zid):
    if not isinstance(zid,str) or not re.fullmatch(r'[A-Za-z0-9-]+',zid):
        raise ValueError('Neispravan ID zadatka.')
    path=(BASE/'zadaci'/zid/'podaci.json').resolve()
    if not path.is_relative_to((BASE/'zadaci').resolve()) or not path.is_file():
        raise ValueError('Nepoznat zadatak.')
    return path

def azuriraj_zadatak(data, backups):
    path=datoteka_zadatka(data['id'])
    zadatak=json_read(path)
    naziv=data['naziv'].strip()
    if not naziv or len(naziv)>200:
        raise ValueError('Naziv treba imati od 1 do 200 znakova.')
    zadatak['naziv']=naziv
    postavke=data.get('iznimke',{})
    if set(postavke)-{'racunalo','tablet','mobitel'}:
        raise ValueError('Nepoznat uređaj.')
    za_provjeru=ucitaj()
    for uredaj, vrijednosti in postavke.items():
        if set(vrijednosti)-{'udio_postupka','podsjetnik','navigacija'}:
            raise ValueError('Nepoznata postavka predloška.')
        za_provjeru['zadatak'][uredaj].update(vrijednosti)
    provjeri(za_provjeru)
    zadatak['iznimke']=postavke
    korak_id=data.get('korak')
    if korak_id:
        korak=next((k for p in zadatak['podzadaci'] for r in p['rjesenja']
                    for k in r['koraci'] if k['id']==korak_id),None)
        if korak is None:
            raise ValueError('Nepoznat korak.')
        naslov=data['naslov'].strip()
        if not naslov or len(naslov)>150:
            raise ValueError('Naslov koraka treba imati od 1 do 150 znakova.')
        korak['naslov']=naslov
        for polje in ('sadrzaj','podsjetnik','provjera'):
            vrijednost=data[polje]
            if not isinstance(vrijednost,str):
                raise ValueError('Očekuje se LaTeX tekst.')
            if not vrijednost.strip() and polje!='sadrzaj':
                korak[polje]=None
                continue
            if korak.get(polje):
                odrediste=sigurna_tex(korak[polje])
            else:
                odrediste=path.parent/f'{korak_id}-{polje}.tex'
                korak[polje]=odrediste.relative_to(BASE).as_posix()
            backups[odrediste]=odrediste.read_bytes() if odrediste.exists() else None
            odrediste.write_text(vrijednost,encoding='utf8')
        viz=data.get('vizualizacije',[])
        if not isinstance(viz,list) or any(not isinstance(v,dict) or
                not {'id','pozicija','redoslijed','parametri'} <= v.keys() for v in viz):
            raise ValueError('Očekuje se popis vizualizacija s parametrima.')
        korak['vizualizacije']=viz
    backups[path]=path.read_bytes()
    json_write(path,zadatak)

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):super().__init__(*a,directory=str(ROOT),**kw)
    def response_json(self,obj,status=200):
        data=json.dumps(obj,ensure_ascii=False).encode();self.send_response(status);self.send_header('Content-Type','application/json; charset=utf-8');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
    def valid_host(self):return self.headers.get('Host')==f'127.0.0.1:{self.server.server_port}'
    def do_GET(self):
        if not self.valid_host():self.send_error(403);return
        u=urllib.parse.urlsplit(self.path); path=u.path
        if path=='/api/katalog': self.response_json({**katalog(),'token':TOKEN});return
        if path=='/api/zadatak':
            try:
                item=json_read(datoteka_zadatka(urllib.parse.parse_qs(u.query)['id'][0]))
                self.response_json(item)
            except Exception as e:self.response_json({'pogreska':str(e)},400)
            return
        if path=='/api/tex':
            try:self.response_json({'tekst':sigurna_tex(urllib.parse.parse_qs(u.query)['putanja'][0]).read_text(encoding='utf8')})
            except Exception as e:self.response_json({'pogreska':str(e)},400)
            return
        if path=='/':self.send_response(302);self.send_header('Location','/studio/index.html');self.end_headers();return
        # Samo Studio i generirani lokalni pregled, nikad proizvoljne datoteke računala.
        decoded=urllib.parse.unquote(path); p=(ROOT/decoded.lstrip('/')).resolve()
        if not any(p.is_relative_to(ROOT/d) for d in ('studio','web')) or not p.is_file():self.send_error(404);return
        super().do_GET()
    def do_POST(self):
        origin=f'http://127.0.0.1:{self.server.server_port}'
        if not self.valid_host() or self.headers.get('Origin')!=origin or self.headers.get('X-MODUL-Token')!=TOKEN:self.send_error(403);return
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<=2_000_000:raise ValueError('Prevelik zahtjev.')
            d=json.loads(self.rfile.read(n)); backups={}; nova_mapa=None
            with LOCK:
                try:
                    if self.path=='/api/postavke':
                        provjeri(d['postavke'])
                        for k,rel in PUTANJE.items():
                            p=ROOT/rel;backups[p]=p.read_bytes();json_write(p,d['postavke'][k])
                    elif self.path=='/api/tex':
                        p=sigurna_tex(d['putanja']);backups[p]=p.read_bytes();p.write_text(d['tekst'],encoding='utf8')
                    elif self.path=='/api/novi-zadatak':
                        naziv=d['naziv'].strip();lid=d['lekcija']
                        if not naziv or len(naziv)>200:raise ValueError('Upiši naziv zadatka.')
                        old=set((BASE/'zadaci').iterdir()); p=BASE/'izvori.json';backups[p]=p.read_bytes()
                        proc=subprocess.run([sys.executable,str(ROOT/'skripte/dodaj_zadatak.py'),lid,naziv],capture_output=True,text=True,encoding='utf8',errors='replace')
                        new=set((BASE/'zadaci').iterdir())-old
                        if len(new)==1:nova_mapa=new.pop()
                        if proc.returncode or nova_mapa is None:raise ValueError('Dodavanje nije uspjelo: '+proc.stderr)
                    elif self.path=='/api/novi-korak':
                        zid=d['zadatak'];rid=d['rjesenje'];naziv=d['naslov'].strip()
                        if not naziv or len(naziv)>150:raise ValueError('Upiši naslov koraka.')
                        if zid not in {x['id'] for x in katalog()['zadaci']}:raise ValueError('Nepoznat zadatak.')
                        p=BASE/'zadaci'/zid/'podaci.json'; row=json_read(p); r=next((r for y in row['podzadaci'] for r in y['rjesenja'] if r['id']==rid),None)
                        if r is None:raise ValueError('Nepoznato rješenje.')
                        from uuid import uuid4
                        kid=rid+'-K-'+uuid4().hex; broj=max([k['redoslijed'] for k in r['koraci']]+[0])+1
                        dest=p.parent/(kid+'.tex'); dest.write_text('% Upiši postupak i objasni zašto radimo ovaj korak.\n',encoding='utf8');backups[dest]=None;backups[p]=p.read_bytes()
                        r['koraci'].append({'id':kid,'redoslijed':broj,'naslov':naziv,'sadrzaj':dest.relative_to(BASE).as_posix(),'podsjetnik':None,'vizualizacije':[]});json_write(p,row)
                    elif self.path=='/api/zadatak':azuriraj_zadatak(d,backups)
                    elif self.path=='/api/izgradi':pass
                    else:raise ValueError('Nepoznata radnja.')
                    izgradi()
                except Exception:
                    for p,b in backups.items():
                        if b is None:p.unlink(missing_ok=True)
                        else:p.write_bytes(b)
                    if nova_mapa:shutil.rmtree(nova_mapa)
                    raise
            self.response_json({'ok':True,'nova_mapa':nova_mapa.name if nova_mapa else None})
        except Exception as e:self.response_json({'pogreska':str(e)},400)

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--port',type=int,default=8765);p.add_argument('--bez-preglednika',action='store_true');args=p.parse_args()
    izgradi();server=ThreadingHTTPServer(('127.0.0.1',args.port),Handler);url=f'http://127.0.0.1:{args.port}/studio/index.html';print('MODUL Studio:',url,flush=True)
    if not args.bez_preglednika:webbrowser.open(url)
    try:server.serve_forever()
    except KeyboardInterrupt:server.server_close()
