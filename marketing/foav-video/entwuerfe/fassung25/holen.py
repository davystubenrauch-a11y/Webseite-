import json,os,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
def g(u,z):
    os.makedirs(os.path.dirname(z),exist_ok=True);subprocess.run(['curl','-sS','-f','-A','Mozilla/5.0','-o',z,u],check=True)
J=[]
for n in sys.argv[1:]:
    g(f'https://api.polyhaven.com/files/{n}',f'm/{n}.json');f=json.load(open(f'm/{n}.json'))['gltf']['2k']['gltf']
    J.append((f['url'],f'm/{n}/{n}.gltf'));J+=[(v['url'],f'm/{n}/{k}') for k,v in f['include'].items()]
with ThreadPoolExecutor(6) as p:list(p.map(lambda a:g(*a),J))
