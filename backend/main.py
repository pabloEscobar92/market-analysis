from pathlib import Path
from datetime import datetime, timedelta, timezone
from urllib.parse import urlparse
import json
from services.openai_service import research
ROOT = Path(__file__).resolve().parents[1]
now = datetime.now(timezone.utc)
prompt = (ROOT/'backend/prompts/bitcoin.txt').read_text(encoding='utf-8')
data = research(f'Intervalo UTC: {now-timedelta(days=1)} a {now}.\n{prompt}')
if not isinstance(data.get('resumen'), str): raise ValueError('Resumen inválido')
for key in ('noticias','tweets'):
    if not isinstance(data.get(key),list): raise ValueError(key)
    seen=set(); valid=[]
    for item in data[key]:
        if not isinstance(item,dict) or not all(isinstance(item.get(k),str) and item[k] for k in ('titulo','resumen','fuente','url','fecha','impacto')): continue
        u=urlparse(item['url'])
        if u.scheme!='https' or not u.hostname or item['url'] in seen: continue
        if key=='tweets' and (u.hostname not in ('x.com','twitter.com','www.x.com','www.twitter.com') or '/status/' not in u.path): continue
        try:
            published=datetime.fromisoformat(item['fecha'].replace('Z','+00:00'))
            if not now-timedelta(days=1)<=published<=now: continue
        except (ValueError,TypeError): continue
        if item['impacto'] not in ('alcista','bajista','neutral'): continue
        seen.add(item['url']); valid.append(item)
    data[key]=valid[:10 if key=='noticias' else 5]
if not data['noticias'] and not data['tweets']: raise ValueError('Sin resultados válidos; se conserva el informe anterior')
data.update(fecha=now.date().isoformat(), actualizado=now.isoformat())
folder=ROOT/'data/bitcoin'; (folder/'history').mkdir(parents=True,exist_ok=True)
for path in (folder/'latest.json',folder/'history'/f'{now.date()}.json'):
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
