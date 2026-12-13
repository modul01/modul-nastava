"""Provjera trajnog spremanja u izoliranoj kopiji projekta."""
from contextlib import contextmanager
import json
from pathlib import Path
import shutil
import socket
import subprocess
import sys
import tempfile
import time
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[1]


@contextmanager
def posluzitelj(root, port):
    proc = subprocess.Popen(
        [sys.executable, str(root / 'skripte/studio.py'), '--port', str(port), '--bez-preglednika'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    try:
        yield
    finally:
        proc.terminate()
        proc.wait(timeout=10)


def test(root, port):
    origin = f'http://127.0.0.1:{port}'
    token = ''

    def zahtjev(path, body=None, kod=200):
        data = None if body is None else json.dumps(body).encode()
        headers = {'Origin': origin, 'X-MODUL-Token': token, 'Content-Type': 'application/json'}
        try:
            response = urlopen(Request(origin + path, data=data, headers=headers), timeout=12)
        except HTTPError as err:
            assert err.code == kod, (path, err.code, err.read())
            return json.loads(err.read())
        with response:
            assert response.status == kod
            return response.read()

    def katalog():
        for _ in range(60):
            try:
                return json.loads(zahtjev('/api/katalog'))
            except URLError:
                time.sleep(.15)
        raise RuntimeError('Studio se nije pokrenuo.')

    with posluzitelj(root, port):
        cat = katalog()
        token = cat['token']
        assert b'MODUL Studio' in zahtjev('/studio/index.html')
        assert b'R03' in zahtjev('/web/index.html')
        zid = json.loads(zahtjev('/api/novi-zadatak', {'lekcija': 'TRIG-GRAF-2', 'naziv': 'Provjera R03'}))['nova_mapa']
        url = '/api/zadatak?id=' + quote(zid)
        row = json.loads(zahtjev(url))
        solution = row['podzadaci'][0]['rjesenja'][0]
        zahtjev('/api/novi-korak', {'zadatak': zid, 'rjesenje': solution['id'], 'naslov': 'Drugi korak'})
        row = json.loads(zahtjev(url))
        step = row['podzadaci'][0]['rjesenja'][0]['koraci'][-1]
        edit = {'id': zid, 'naziv': 'Trajni test R03', 'korak': step['id'], 'naslov': 'Pomoćni korak',
                'sadrzaj': r'\[\sin x=0\]', 'podsjetnik': r'\[x=k\pi\]',
                'provjera': 'Evidencija provjere.', 'iznimke': {'tablet': {'udio_postupka': 74}},
                'vizualizacije': [{'id': 'VIZ-R03-SVG', 'pozicija': 'uz_korak', 'redoslijed': 1,
                                  'parametri': {'datoteka': 'vizualizacije/r03/TRIG-NEJ-0101-02-01.svg'}}]}
        zahtjev('/api/zadatak', edit)
        updated = json.loads(zahtjev(url))
        assert updated['iznimke']['tablet']['udio_postupka'] == 74
        record = updated['podzadaci'][0]['rjesenja'][0]['koraci'][-1]
        for field in ('sadrzaj', 'podsjetnik', 'provjera'):
            assert json.loads(zahtjev('/api/tex?putanja=' + quote(record[field])))['tekst'] == edit[field]
            assert (root / 'baza/sadrzaj' / record[field]).read_text() == edit[field]
        change = {**edit, 'naslov': 'Neuspjela izmjena', 'sadrzaj': 'Neuspjela izmjena',
                  'vizualizacije': [{**edit['vizualizacije'][0], 'parametri': {'datoteka': 'nedostaje.svg'}}]}
        zahtjev('/api/zadatak', change, kod=400)
        assert json.loads(zahtjev(url)) == updated
        assert (root / 'baza/sadrzaj' / record['sadrzaj']).read_text() == edit['sadrzaj']
        postavke = cat['postavke']
        postavke['dizajn']['razmak'] += 1
        zahtjev('/api/postavke', {'postavke': postavke})
        zahtjev('/api/tex', {'putanja': record['sadrzaj'], 'tekst': r'\[\sin x=1\]'})
        assert 'Trajni test R03'.encode() in zahtjev('/web/podaci.js')

    with posluzitelj(root, port):
        assert katalog()['postavke'] == postavke
        assert json.loads(zahtjev(url)) == updated
        assert json.loads(zahtjev('/api/tex?putanja=' + quote(record['sadrzaj'])))['tekst'] == r'\[\sin x=1\]'
        print('PROLAZ: Studio i web, novi zadatak/korak, LaTeX, podsjetnik, pomoć, vizualizacija, iznimka, predložak, povrat nakon pogreške i ponovno pokretanje.')


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as td:
        root = Path(td) / 'modul'
        shutil.copytree(ROOT, root, ignore=shutil.ignore_patterns('web', 'objava', '__pycache__', '.git'))
        with socket.socket() as sock:
            sock.bind(('127.0.0.1', 0))
            port = sock.getsockname()[1]
        test(root, port)
