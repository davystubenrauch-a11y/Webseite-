import json,urllib.request,os,sys
def g(u):return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'})).read()
def sp(u,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    if not os.path.exists(p):open(p,'wb').write(g(u))
for a in sys.argv[1:]:
    t,n=a.split(':');f=json.loads(g('https://api.polyhaven.com/files/'+n))
    if t=='h':sp(f['hdri']['4k']['exr']['url'],f'ph/{n}.exr')
    if t=='m':
        k=f['gltf']['2k']['gltf'];sp(k['url'],f'ph/{n}/{n}.gltf')
        for q,v in k['include'].items():
            assert '..' not in q and not q.startswith('/');sp(v['url'],f'ph/{n}/{q}')
    if t=='t':
        for m in('Diffuse','Rough','nor_gl'):
            sp(f[m]['4k' if m=='Diffuse' else '2k']['jpg']['url'],f'ph/{n}/{m}.jpg')
    print(n)
