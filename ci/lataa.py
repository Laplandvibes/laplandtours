import json,urllib.request,urllib.parse,hashlib,time,sys,os
UA={'User-Agent':'photo-licence-check/1.0 (generic client; python-urllib)'}
os.makedirs('ulos',exist_ok=True)
def hae(u):
    for k in range(5):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
        except Exception as e: print('…',str(e)[:80],getattr(e,'headers',{}).get('Retry-After') if getattr(e,'headers',None) else '',flush=True); time.sleep(20)
    return b''
T=['Sampo lapland.jpg','A Finnish icebreaker.jpg','Someroharju, Finland (Unsplash).jpg']
u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','titles':'|'.join('File:'+t for t in T),'prop':'imageinfo|categories','cllimit':'100','iiprop':'url|size|extmetadata|sha1','iiurlwidth':'1920'})
d=json.loads(hae(u)); o={}
for p in d['query']['pages'].values():
    i=p['imageinfo'][0]; m=i['extmetadata']; t=p['title'][5:]; o[t]={'l':m['LicenseShortName']['value'],'a':m.get('Artist',{}).get('value','')[:200],'k':m.get('ImageDescription',{}).get('value','')[:300],'d':m.get('DateTimeOriginal',{}).get('value','')[:40],'sha1':i['sha1'],'w':i['width'],'h':i['height'],'luokat':[c['title'] for c in p.get('categories',[])]}
    time.sleep(8); b=hae(i['url'].split('?')[0]) if 'Someroharju' not in t else b''; h=hashlib.sha1(b).hexdigest(); n=t.replace(' ','_')
    if h!=i['sha1']:
        print('alkuperäistä ei saatu, haetaan 1920 px',t,flush=True); time.sleep(8); b=hae(i['thumburl'].split('?')[0]); o[t]['pienennos']=True
    open('ulos/'+n,'wb').write(b); print('OK   ',t,len(b)//1024,'kt','sha1 täsmää' if h==i['sha1'] else '1920 px',flush=True)
json.dump(o,open('ulos/tiedot.json','w'),ensure_ascii=False,indent=1); print(json.dumps(o,ensure_ascii=False)[:3000])
