import subprocess,re,urllib.parse,concurrent.futures as cf,json
Q=['city drone night','aerial street','old town aerial','friends street night','friends phone','restaurant','friends dinner','cheers','chef cooking','pizza oven','cafe night','street rain night','waiter','candle table','pasta','open sign']
def hol(q):
    t=subprocess.run(['curl','-s','-m','25','https://coverr.co/s?q='+urllib.parse.quote(q)],capture_output=True,text=True).stdout
    r=[]
    for m in re.finditer(r'<img[^>]*alt="([^"]*)"[^>]*src="https://cdn\.coverr\.co/videos/([^/"]+)/thumbnail',t):
        if m.group(2) not in [x[0] for x in r]: r.append((m.group(2),m.group(1)))
    return q,r
with cf.ThreadPoolExecutor(6) as e: A=dict(e.map(hol,Q))
json.dump(A,open('a.json','w'),ensure_ascii=False)
for q,r in A.items(): print('##',q,len(r)); print(' | '.join(f"{i}:{'KI ' if 'ai-gen' in s else ''}{a[:44]}" for i,(s,a) in enumerate(r[:16])))
