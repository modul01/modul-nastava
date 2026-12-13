"""Jednokratni prijenos 20 zadataka iz starijeg prototipa u .tex.
Za ponovljivi uvoz: pokreni Node nad izvornim skriptom bez DOM navigacije,
spremi raw/item/renderStep rezultate u JSON. Ovdje čitamo taj zapis.
Za normalno uređivanje mijenjaj .tex i podaci.json, NE pokreći ovaj uvoz.
Potrebno: beautifulsoup4 (samo za migraciju, ne za gradnju weba).
"""
from pathlib import Path
import re, json, sys
from bs4 import BeautifulSoup, NavigableString, Tag
from uvoz_v3 import BASE, json_write, tex

# Pretvorba starih prikaznih znakova u LaTeX. Ne izmišljamo novi postupak.
def math_string(s):
    s=s.replace('−','-').replace('–','-').replace('　',' ')
    for a,b in [('⁻¹','^{-1}'),('₁,₂','_{1,2}'),('₀','_0'),('₁','_1'),('₂','_2'),('²','^{2}'),('π',r'\pi '),('Δ',r'\Delta '),('ℝ',r'\mathbb{R}'),('ℤ',r'\mathbb{Z}'),('∉',r'\notin '),('∈',r'\in '),('≠',r'\ne '),('≤',r'\leq '),('≥',r'\geq '),('·',r'\cdot '),('±',r'\pm '),('∖',r'\setminus '),('⟨',r'\langle '),('⟩',r'\rangle ')]: s=s.replace(a,b)
    s=re.sub(r'√\(([^()]*)\)',r'\\sqrt{\1}',s)
    s=re.sub(r'√(\\Delta\s*|\d+)',r'\\sqrt{\1}',s)
    s=re.sub(r'(?<![A-Za-z\\])(sin|cos|ctg|tg)(?![A-Za-z])',lambda m: '\\'+m[1]+' ' if m[1] in ('sin','cos') else '\\mathrm{'+m[1]+'}',s)
    s=s.replace('{0}',r'\{0\}') if r'\setminus' in s else s
    return s.strip()

def math_node(node):
    if isinstance(node,NavigableString):return math_string(str(node))
    if not isinstance(node,Tag):return ''
    if 'frac' in node.get('class',[]):
        n=node.find_all('span',recursive=False)
        if len(n)==2:return r'\frac{'+math_node(n[0])+'}{'+math_node(n[1])+'}'
    return ''.join(math_node(n) for n in node.children)

def main():
    source=Path(sys.argv[1]); data=json.loads(source.read_text()); titles=['Uvjeti','Uvodimo supstituciju','Rješavamo kvadratnu jednadžbu','Provjeravamo dobivene vrijednosti','Vraćamo supstituciju i rješavamo osnovne jednadžbe','Konačno rješenje']
    for group in sorted({v['group'] for v in data}):
        lid='TRIG-JED-L'+str(group).zfill(2); d=Path('lekcije')/lid
        json_write(BASE/d/'podaci.json',{'id':lid,'oznaka':'4.5.'+str(group),'cjelina':'4.5','naziv':{'7':'Svođenje na kvadratnu – sinus i kosinus','8':'Svođenje na kvadratnu – tangens i kotangens','9':'Svođenje na kvadratnu – primjena identiteta'}[str(group)],'redoslijed':int(group),'status':'stariji_prototip','objava':'provjeriti','uvod':tex(d/'uvod.tex','Sačuvani stariji prototip za prijenos. Novija odobrena verzija od 46 zadataka i V6 imaju prednost; postupke ne treba ponovno rješavati.'),'teorija':None,'podsjetnik':None,'vizualizacija':None,'primjer':None,'pitanja':[]})
    for task in data:
        g,i=task['group'],task['index']; d0=task['data']; zid=f'TRIG-JED-{int(g):02}{i:02}'; d=Path('zadaci')/zid; pid=zid+'-P01'; pd=d/pid; rid=pid+'-R01'; steps=[]; result=None
        for k,html in enumerate(task['steps'],1):
            soup=BeautifulSoup(html,'html.parser'); lines=[]; visual=[]
            for n in soup.find_all(['div','p','h3','strong','svg']):
                if n.name=='svg':
                    # Graf je sačuvana slika iz prototipa. Parametri i originalni generator ostaju u privatnoj arhivi.
                    rel=Path('vizualizacije/stari-prototip')/f'{zid}-K{k:02}-{len(visual)+1:02}.svg'; p=BASE/rel; p.parent.mkdir(parents=True,exist_ok=True)
                    s=str(n); s=s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ',1)
                    for a,b in {'ink':'#17243a','green':'#168550','red':'#c3424a','blue':'#4168d5','accent':'#6654b5'}.items():s=s.replace(f'var(--{a})',b)
                    s=s.replace('currentColor','#17243a');p.write_text(s,encoding='utf8')
                    visual.append({'id':'VIZ-JED-SVG','pozicija':'uz_korak','redoslijed':len(visual)+1,'parametri':{'datoteka':rel.as_posix()}})
                    continue
                if n.find_parent('svg'):continue
                if 'equation' in n.get('class',[]): lines.append('\\['+math_node(n)+'\\]')
                elif n.name in ('p','h3','strong') and not n.find('div'): lines.append(n.get_text(' ',strip=True))
                elif n.name=='div' and not n.find(True) and n.get_text(strip=True):lines.append(n.get_text(strip=True))
            # U izvornom prototipu neki zapisi su generirani kao obični tekst; zadržavamo ih za reviziju.
            sp=tex(pd/'rjesenje'/f'korak-{k:02}.tex','\n\n'.join(lines))
            steps.append({'id':rid+f'-K{k:02}','redoslijed':k,'naslov':titles[k-1],'sadrzaj':sp,'podsjetnik':None,'vizualizacije':visual})
            if k==6:
                end=soup.select_one('.end'); result=tex(pd/'rezultat.tex','\n\n'.join('\\['+math_node(e)+'\\]' for e in end.select('.equation')) if end else '\n\n'.join(lines))
        # Strojni parametri su u JSON-u, tekstovi i formule u .tex.
        json_write(BASE/d/'podaci.json',{'id':zid,'naziv':'Zadatak '+str(g)+'. ('+str(i)+')','oznaka_izvora':f'4.5.{g}. ({i})','izvor_id':'IZV-JED-STARI','stranica':None,'lekcije':['TRIG-JED-L'+str(g).zfill(2)],'programi':[],'ishodi':[],'status':'stariji_prototip','objava':'provjeriti','napomena':tex(d/'napomena.tex','Prijenos starijeg prototipa s 20 zadataka. LaTeX pretvorbu i račun usporediti s novijom odobrenom verzijom prije nastave.'),'vizualizacije':[],'podzadaci':[{'id':pid,'oznaka':'','redoslijed':1,'tezina':None,'tipovi':[],'zadatak':tex(pd/'zadatak.tex',math_string(d0['e']),True),'uvjeti':[],'napomena':None,'rjesenja':[{'id':rid,'metoda_id':None,'glavno':True,'rezultat':result,'koraci':steps}]}]})
    print('Stariji prototip: 20 zadataka i 120 koraka. Status: za usporedbu s V6.')
if __name__=='__main__':main()
