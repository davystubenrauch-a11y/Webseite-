import json,urllib.request as u,os,concurrent.futures as cf
H={'User-Agent':'asset-script'}
def get(x):
    for i in range(3):
        try: return u.urlopen(u.Request(x,headers=H),timeout=60).read()
        except Exception as e: er=e
    raise er
K='sofa_02 sofa_03 modern_arm_chair_01 mid_century_lounge_chair modern_coffee_table_01 modern_coffee_table_02 coffee_table_round_01 dining_table dining_chair_02 modern_wooden_cabinet potted_plant_01 potted_plant_02 potted_plant_04 wooden_display_shelves_01 side_table_tall_01 modern_ceiling_lamp_01 hanging_industrial_lamp hanging_picture_frame_02 throw_pillows_01 ceramic_vase_01 ceramic_vase_03 ceramic_vase_04 book_encyclopedia_set_01 decorative_book_set_01 Ottoman_01 round_wooden_table_01 wooden_table_02 calathea_orbifolia_01 anthurium_botany_01 bar_chair_round_01'.split()
def job(k):
    f=json.loads(get('https://api.polyhaven.com/files/'+k))['blend']['1k']['blend']; return [(f['url'],f'ph/{k}/{k}.blend')]+[(v['url'],f'ph/{k}/{n}') for n,v in f['include'].items()]
def tex(k):
    f=json.loads(get('https://api.polyhaven.com/files/'+k)); r=[]
    for m in('Diffuse','Rough','nor_gl'):
        if m in f: r.append((f[m]['2k']['jpg']['url'],f'tex/{k}_{m}.jpg'))
    return r
def s(j):
    if os.path.exists(j[1]): return
    os.makedirs(os.path.dirname(j[1]),exist_ok=True); open(j[1],'wb').write(get(j[0]))
with cf.ThreadPoolExecutor(12) as e:
    J=[x for l in e.map(job,K) for x in l]+[x for l in e.map(tex,['herringbone_parquet','diagonal_parquet','laminate_floor_02','curly_teddy_natural','beige_wall_001','marble_01','poly_wool_herringbone']) for x in l]; list(e.map(s,J))
print(len(J))
