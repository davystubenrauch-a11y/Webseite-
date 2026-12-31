import json,os,concurrent.futures as cf
s=open('lade.py').read().split("with cf.Thread")[0]; exec(s)
def h(k): f=json.loads(get('https://api.polyhaven.com/files/'+k)); return [(f['hdri']['2k']['exr']['url'],f'tex/{k}.exr')]
with cf.ThreadPoolExecutor(12) as e:
    J=[x for l in e.map(job,['grass_medium_01','shrub_02','pachira_aquatica_01','tree_small_02','fern_02']) for x in l]+[x for l in e.map(h,['qwantani_sunset_puresky','belfast_sunset_puresky','rosendal_park_sunset_puresky','qwantani_dusk_1_puresky']) for x in l]+[x for l in e.map(tex,['wood_planks_grey','stained_pine','brown_planks_03','dark_wooden_planks','leafy_grass','beige_wall_002','plastered_wall_04']) for x in l]; list(e.map(s,J))
