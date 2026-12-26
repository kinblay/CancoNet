"""Actualitza el repte exprés i les revisions. No toca els arrays SONGS_* del mestre."""
from pathlib import Path
import json,csv,argparse,re,sys,collections
ROOT=Path(__file__).resolve().parents[1]
def js(v):
    return json.dumps(v,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
def require(test,txt):
    if not test: raise ValueError(txt)
def check():
    parser=argparse.ArgumentParser()
    parser.add_argument('--check',action='store_true')
    args=parser.parse_args()
    idx=ROOT/'index.html'; original=idx.read_text(encoding='utf-8')
    data={}
    for lang in ['ca','es','eu','int']:
        path=ROOT/'data'/('songs_'+lang+'.csv')
        with path.open(encoding='utf-8-sig',newline='') as f: rows=list(csv.DictReader(f))
        for r in rows:
            require(r['a'] and r['t'] and r['id'].isdigit() and r['dzId'].isdigit() and int(r['dzId'])>0,'Dades incompletes '+str(r))
            ident=int(r['id'])
            require(ident not in data,'ID de joc repetit '+str(ident))
            data[ident]=r
        require(len({x['dzId'] for x in rows})==len(rows),'Deezer ID repetit a '+lang)
        print(lang,len(rows),'fitxes, sense any al mestre',sum(not r['y'] for r in rows))
    def read(name):return json.loads((ROOT/'social'/name).read_text(encoding='utf-8'))
    fixed={}
    for x in read('revisio-ca.json'):
        ident=x['id'];r=data[ident]
        require(ident not in fixed and int(r['dzId'])==x['dz'] and r['a']==x['a'] and r['t']==x['t'],'Revisió desfasada '+str(ident))
        if x.get('y'):
            require(x['font'].startswith('https://') and 1900<=x['y']<=2100,'Cal validar l’any de '+str(ident))
            require((int(r['y']) if r['y'] else None) in [x['old'],x['y']],'Ha canviat l’any al mestre '+str(ident))
        fixed[ident]={k:x[k] for k in ('dz','old','y') if k in x}
        if x.get('hold'): fixed[ident]['hold']=True
    qs=[]
    for q in read('reptes.json'):
        require(q['n']==len(qs)+1 and q['bona'] in (0,1,2) and len(q['opcions'])==len(set(q['opcions']))==3,'Pregunta no vàlida')
        require(q['font'].startswith('https://') and 0<len(q['linies'])<=3,'Falta la font o el text')
        if q.get('song'):
            require(q['song'] in data and not fixed.get(q['song'],{}).get('hold'),'Cançó absent o en reserva')
        qs.append({k:q[k] for k in ('linies','opcions','bona','pista')})
    require(len(qs) and not len(qs)%3,'Els reptes van de tres en tres')
    text=original
    for name,val in [('CN_REPTES',qs),('CN_REVISIO',fixed)]:
        text,n=re.subn('^const '+name+'=.*;$',lambda _: 'const '+name+'='+js(val)+';',text,flags=re.M)
        require(n==1,'No s’ha trobat '+name)
    if args.check: require(text==original,'Cal executar python tools/prepara_represa.py')
    elif text!=original: idx.write_text(text,encoding='utf-8')
    print(len(qs),'reptes,',sum('y' in x for x in fixed.values()),'anys revisats i',sum(bool(x.get('hold')) for x in fixed.values()),'reserves')
if __name__=='__main__':check()
