# baut stadt.py aus der Stadt des Pizzeria-Films, mit eigenem Lokal, eigener Kamera
s=open('../netz/blender/stadt_ende.py').read()
kopf=s[:s.index('# ---------- Schrift im Raum')]
def t(a,b,n=1):
    global kopf
    assert kopf.count(a)>=1,a[:60]; kopf=kopf.replace(a,b)
t("ziegel=mat('ziegel',hx('8e2a1c'),.8,putz=.5,bump=.2)","ziegel=mat('ziegel',hx('24493d'),.75,putz=.5,bump=.15)")
t("rot=mat('rot',hx('c4301c'),.6)","rot=mat('rot',hx('1f5a47'),.6)")
t("blech2=mat('blech2',hx('3a0f0a'),.5)","blech2=mat('blech2',hx('10201b'),.5)")
t("[(0,3.62),(-.8,3.35),(-1.6,2.95),(-2.1,2.62)]","[(0,4.02),(-.45,3.9),(-.85,3.74),(-1.1,3.6)]")
t("(x,-2.1,2.62),(x,-2.12,2.34),(x+q/2,-2.12,2.24),(x+q,-2.12,2.34),(x+q,-2.1,2.62)","(x,-1.1,3.6),(x,-1.12,3.42),(x+q/2,-1.12,3.35),(x+q,-1.12,3.42),(x+q,-1.1,3.6)")
t("'PIZZERIA',1.9","'MORGENDUFT',1.5"); t("q.data.space_character=1.13","q.data.space_character=1.1")
# Karte: Haeuser als helles Grau
t("mat(f'putz{i}',hx(c),.85,putz=.35,bump=.12)","mat(f'putz{i}',hx(c),.85,putz=.35,bump=.12,flach=(.80,.81,.83))")
t("mat(f'dach{i}',hx(c),.8,putz=2.5,bump=.5)","mat(f'dach{i}',hx(c),.8,putz=2.5,bump=.5,flach=(.80,.81,.83))")
open('stadt.py','w').write(kopf+open('neu.py').read())
