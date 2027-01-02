# „Passt das?“: echter Raum, echte Gegenstaende, Schrift hinter den Moebeln. python3 film.py <ordner> <skala> <bilder> [teil/teile]
import sys,os,math
from bau import *
cv2.setNumThreads(1)
AUS=sys.argv[1];SK=float(sys.argv[2]);SUB=int(os.environ.get('SUB','5'));OW,OH=int(W*SK),int(H*SK);N=1215
# ---------- Kurven
kl=lambda x,a=0.,b=1.:min(max(x,a),b)
ab=lambda t,a,d:kl((t-a)/d)
aus=lambda x:1-(1-x)**4
ein=lambda x:x**3
ea=lambda x:4*x**3 if x<.5 else 1-(-2*x+2)**3/2
exo=lambda x:1 if x>=1 else 1-2**(-9*x)
def feder(x,d=.13,w=.42):return 1-math.exp(-x*d)*math.cos(x*w) if x>0 else 0
def nach(x,d=.13,w=.42):return math.exp(-x*d)*math.sin(x*w) if x>0 else 0
mix=lambda a,b,p:tuple(u+(v-u)*p for u,v in zip(a,b))
# ---------- Flaechen (Fotokoordinaten)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def lade(n):
    a=cv2.imread(f'o_{n}.png',-1).astype(np.float32);m=a[...,3]/255;r=np.argwhere(m>.01);y0,x0=r.min(0)-2;y1,x1=r.max(0)+3;y0=max(y0,0);x0=max(x0,0)
    return dict(b=np.dstack([a[y0:y1,x0:x1,:3]*m[y0:y1,x0:x1,None],m[y0:y1,x0:x1]*255]).astype(np.float32),x=x0,y=y0,w=x1-x0,h=y1-y0,m=m)
T={n:lade(n) for n in('sofa','tisch','lampe','pflanze','stuhl','schrank','bild','vl','vr','teppich')}
# Sofa aus dem Endbild faerben liegt extra
def weich(m,d,s):return cv2.GaussianBlur(cv2.dilate(m.astype(np.float32),np.ones((d,d),np.uint8)),(0,0),s)
sh=np.clip(cv2.GaussianBlur(SOFA,(0,0),2.5)/np.maximum(cv2.GaussianBlur(TEP,(0,0),2.5),1),.25,1);wz=np.clip(1-np.maximum(np.maximum(300-xx,xx-785)/55.,np.maximum(1120-yy,yy-1262)/60.),0,1)[...,None];SOSCH=(1-(1-sh)*wz)**2.1
LUFT=np.exp(-1.3*(((xx-541)/285)**4+((yy-1236)/34)**2))[...,None].astype(np.float32)
# Landebilder: um jedes Teil das echte Endbild mit seinem Schatten
LAND={n:weich(T[n]['m'],d,s) for n,d,s in(('tisch',41,11),('stuhl',41,11),('lampe',21,8),('pflanze',19,7),('schrank',25,8),('bild',11,4))}
LAND['tisch'][:1180]*=.0;LAND['tisch']=np.maximum(LAND['tisch'],weich(T['tisch']['m'],5,1.5)*(yy>1150));zw=np.zeros((H,W),np.float32);cv2.ellipse(zw,(572,1122),(54,58),0,0,360,1,-1);LAND['tisch']=np.maximum(LAND['tisch'],cv2.GaussianBlur(zw,(0,0),6))
va=np.zeros((H,W),np.float32);va[655:1215,205:372]=1;vb=np.zeros((H,W),np.float32);vb[655:1215,735:868]=1;va=cv2.GaussianBlur(va,(0,0),3);vb=cv2.GaussianBlur(vb,(0,0),3)
TEPM=weich(T['teppich']['m'],5,2)
# Sofa-Farben im Endbild
sm=T['sofa']['m'];SM=(cv2.imread('sofamaske.png',0).astype(np.float32)/255)[...,None]
gr=(VOLL@np.array([.11,.59,.30],np.float32)/205.)[...,None]
def farbe(c,p,g):return VOLL*(1-SM)+np.clip(np.array(c,np.float32)*gr**p*g,0,255)*SM
GRUEN=farbe((66,92,64),1.35,1.18);BLAU=farbe((112,70,44),1.3,1.2)
# Abend: Tageslicht raus, Fenster blau, Lampe waermt
lum=(VOLL@np.array([.11,.59,.30],np.float32))
fen=np.zeros((H,W),np.float32)
for a,b in((338,484),(600,746)):fen[712:1030,a:b]=1
fen=cv2.GaussianBlur(fen,(0,0),2);d2=((xx-163)/1.0)**2+((yy-1075)*1.05)**2
lh=np.exp(-d2/(2*150**2))*.95+np.exp(-d2/(2*430**2))*.52
basis=(VOLL/255)**2.0
nacht=basis*np.array([.30,.20,.155],np.float32)
warm=basis*np.array([.50,.71,.97],np.float32)*lh[...,None]*1.25
glas=(np.clip(lum/255,0,1)**2.2)[...,None]*np.array([.36,.19,.10],np.float32)
E_=nacht*(1-fen[...,None])+glas*fen[...,None]+warm*(1-.9*fen[...,None])
lb=T['lampe']['m'].copy();lb[1135:]=0;E_=E_*(1-lb[...,None])+(basis*np.array([.80,.97,1.10],np.float32)*1.25)*lb[...,None]
E_=E_/(1+np.maximum(E_-.72,0)*.9);E_=np.clip(E_,0,1);ABEND=(E_**(1/2.0)*255).astype(np.float32)
ABEND=ABEND+.35*cv2.GaussianBlur(np.maximum(ABEND-190,0),(0,0),26)
ABEND=np.clip(ABEND,0,255).astype(np.float32)
LEER=LEER.astype(np.float32);VOLL=VOLL.astype(np.float32);TEP=TEP.astype(np.float32)
# ---------- Zeichnen
def kmat(k):
    cx,cy,z=k[:3];r=math.radians(k[3] if len(k)>3 else 0);c,s=math.cos(r)*z*SK,math.sin(r)*z*SK
    return np.array([[c,-s,OW/2-c*cx+s*cy],[s,c,OH/2-s*cx-c*cy],[0,0,1]],np.float64)
def flaeche(a,M):return cv2.warpAffine(a,M[:2],(OW,OH),flags=cv2.INTER_CUBIC if SK>.7 else cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
def leg(o,b,M,deck=1.,clip=None):
    # b: RGBA vormultipliziert, M: Bild->Ausgabe
    h,w=b.shape[:2];P=M@np.array([[0,w,w,0],[0,0,h,h],[1,1,1,1]],np.float64);x0,y0=np.floor(P[:2].min(1)).astype(int)-1;x1,y1=np.ceil(P[:2].max(1)).astype(int)+2
    if clip:x0,y0,x1,y1=max(x0,int(clip[0])),max(y0,int(clip[1])),min(x1,int(clip[2])),min(y1,int(clip[3]))
    x0,y0,x1,y1=max(x0,0),max(y0,0),min(x1,OW),min(y1,OH)
    if x1<=x0 or y1<=y0 or deck<=0:return
    Q=M.copy();Q[0,2]-=x0;Q[1,2]-=y0;sc=math.hypot(M[0,0],M[1,0])
    s=cv2.warpAffine(b,Q[:2],(x1-x0,y1-y0),flags=cv2.INTER_LINEAR if sc<1.05 else cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=(0,0,0,0))
    al=np.clip(s[...,3:]/255,0,1)*deck;o[y0:y1,x0:x1]=o[y0:y1,x0:x1]*(1-al)+np.clip(s[...,:3],0,255)*deck
def ding(n,dx=0,dy=0,rot=0,sx=1,sy=1,px=.5,py=1.):
    t=T[n];cx,cy=t['w']*px,t['h']*py;r=math.radians(rot);c,s=math.cos(r),math.sin(r)
    A=np.array([[c*sx,-s*sy,0],[s*sx,c*sy,0],[0,0,1]]);A[0,2]=t['x']+cx+dx-(A[0,0]*cx+A[0,1]*cy);A[1,2]=t['y']+cy+dy-(A[1,0]*cx+A[1,1]*cy);return A
_g={}
def glyph(c,g,f):
    k=(c,g,f)
    if k not in _g:
        ft=ImageFont.truetype(F,g);w=int(ft.getlength(c))+40;im=Image.new('L',(w,int(g*1.35)),0);ImageDraw.Draw(im).text((20,0),c,255,font=ft);m=np.asarray(im).astype(np.float32);_g[k]=np.dstack([m*(f[2]/255.),m*(f[1]/255.),m*(f[0]/255.),m])
    return _g[k]
DUN=(24,22,20);HELL=(250,246,240)
def satz(o,z,g,y,fn,far=DUN,C=np.eye(3),sp=-.045,x=None):
    """fn(i,n)->(dx,dy,rot,skala,deckung) je Buchstabe; Ausgabekoordinaten 1080x1920, C = Ruettler"""
    ft=ImageFont.truetype(F,g);b=sum(ft.getlength(c)+g*sp for c in z)-g*sp;X=(W-b)/2 if x is None else x;n=len(z)
    for i,c in enumerate(z):
        a=ft.getlength(c)
        if c!=' ':
            r=fn(i,n)
            if r is not None and r[4]>0:
                dx,dy,ro,s,de=r;G=glyph(c,g,far);px,py=20+a/2,g*.75;t=math.radians(ro);co,si=math.cos(t)*s,math.sin(t)*s
                M=np.array([[co,-si,X+a/2+dx-co*px+si*py],[si,co,y+py+dy-si*px-co*py],[0,0,1]]);leg(o,G,np.diag([SK,SK,1.])@C@M,de)
        X+=a+g*sp
def zoomC(z,cx=540,cy=960,dx=0,dy=0,r=0):
    c,s=math.cos(math.radians(r))*z,math.sin(math.radians(r))*z;return np.array([[c,-s,cx+dx-c*cx+s*cy],[s,c,cy+dy-s*cx-c*cy],[0,0,1]])
_c={}
def stuhl(o,d,t,C):
    k=(d,t)
    if k not in _c:
        p=f'{d}/{t:04d}.png'
        if not os.path.exists(p):_c[k]=None
        else:
            a=cv2.imread(p,-1).astype(np.float32);a[...,:3]*=a[...,3:]/255
            if t<11:a[(a[...,:3].max(-1)<5)&(a[...,3]<200)]=0
            if len(_c)>6:_c.clear()
            _c[k]=a
    a=_c[k]
    if a is None:return
    h,w=a.shape[:2];s=W*1.08/w;leg(o,a,np.diag([SK,SK,1.])@C@np.array([[s,0,-W*.04],[0,s,-H*.04],[0,0,1]]))
TUER=(66,66,1013,1862)
def tclip(M):a=M@np.array([TUER[0],TUER[1],1.]);b=M@np.array([TUER[2],TUER[3],1.]);return(a[0],a[1],b[0],b[1])
# ---------- Zeitplan
I1,I2,I3,K3,IS=5,81,141,201,261
HOP,RUG=348,366
P=dict(tisch=384,stuhl=404,vorhang=424,lampe=444,pflanze=464,schrank=484,bild=504);LICHT=525
WEIT=535;GR=680;BL=732;AB=786;RAUS=884;WAND=1036;LOGO=1060
STOSS=[(I1,10),(I2,13),(I3,34),(IS,40),(RUG,10),(384,16),(444,7),(464,14),(484,8),(504,7),(GR,8),(BL,8)]
def ruettel(t):
    x=y=r=0
    for a,s in STOSS:
        d=t-a
        if 0<=d<40:e=s*math.exp(-d*.17);y+=e*math.sin(d*1.25+.9);x+=e*.45*math.sin(d*.95+a);r+=e*.018*math.sin(d*.8+a)
    return x,y,r
def wurf(t,a,i,n,ri=1,v=1.):
    """Buchstaben fliegen dem weggestossenen Stuhl hinterher"""
    d=t-a-abs(i-(0 if ri>0 else n-1))*1.1
    if d<=0:return 0,0,0
    return ri*(d*26+d*d*2.6)*v,-d*17+d*d*1.5,ri*d*(5+i%3*3)
PL=['teppich','vorhang','sofa','schrank','bild','pflanze','lampe','tisch','stuhl']
def raumbild(t):
    """Zustand des Raums als ein Foto: gelandete Teile mit echtem Schatten"""
    sch=getattr(raumbild,'k',None);key=tuple(t>=v for v in(IS,HOP,RUG,*P.values(),LICHT+2,LICHT+6,LICHT+14))
    if sch==key and not(LICHT<=t<LICHT+14):return raumbild.v
    b=LEER
    if t>=RUG:b=b*(1-TEPM[...,None])+TEP*TEPM[...,None]
    if t>=RUG:so=SOFA;r=weich(sm,31,9);r=r[...,None]*(wz>0);b=b*(1-r)+so*r
    for n in('vorhang','schrank','bild','pflanze','lampe','tisch','stuhl'):
        if t>=P[n]:
            if n=='vorhang':
                continue
            r=LAND[n].copy()
            for m in P:
                if t<P[m] and m!='vorhang':r=r*(1-np.clip(weich(T[m]['m'],9,2)*1.3,0,1))
            b=b*(1-r[...,None])+VOLL*r[...,None]
    if t>=LICHT:
        u=ab(t,LICHT,14);fl=[0,.75,.15,.2,.9,.55][int(t-LICHT)] if t-LICHT<6 else .55+.45*aus(u);b=b*(1-fl)+VOLL*fl
    b=b.astype(np.float32);raumbild.k=key;raumbild.v=b;return b
def kamera(t):
    """Ausschnitt des echten Raums. Sprünge = Schnitte auf den Aufprall"""
    if t<HOP-4:z=1.72+.05*ab(t,IS,90);return(541,1100-2*ab(t,IS,90),z)
    if t<P['tisch']-9:p=ea(ab(t,HOP-4,20));return mix((541,1098,1.766),(541,1250,1.5+.0006*(t-HOP)),p)
    if t<P['stuhl']-9:p=ab(t,P['tisch']-9,30);return(528,1215,1.66+.10*aus(p))
    if t<P['vorhang']-8:p=ab(t,P['stuhl']-9,26);return(665-10*p,1285,1.55+.07*p)
    if t<P['lampe']-8:p=ab(t,P['vorhang']-8,26);return(541,960,1.50-.10*ea(p))
    if t<P['schrank']-9:p=ab(t,P['lampe']-8,34);return(372+12*p,1050,1.62+.09*p)
    if t<LICHT-5:p=ab(t,P['schrank']-9,34);return(700-6*p,1080,1.60+.08*p)
    if t<GR-7:
        p=ea(ab(t,LICHT-5,34));d=ab(t,LICHT+10,150);return mix((541,1060,1.55),(541,985,1.13-.10*d),p)
    if t<AB-8:
        p=exo(ab(t,GR-7,16));d=ab(t,GR,105);return mix((541,985,1.03),(541,1165,1.62+.10*d),p)
    if t<RAUS:p=ea(ab(t,AB-8,30));d=ab(t,AB,104);return mix((541,1165,1.72),(470,1050,1.18+.07*d),p)
    if t<WAND:p=ea(ab(t,RAUS,40));d=ab(t,RAUS,160);return mix((470,1050,1.25),(541,1010,1.06+.03*d),p)
    p=ab(t,WAND,LOGO-WAND);return mix((541,1010,1.09),(541,860,1.09),ea(p))[:2]+(1.09*math.exp(math.log(13)*p**2.4),)
# Teppich rutscht auf dem Boden unter das Sofa (Perspektive ueber Tiefe)
fz=1341*1.49
def teppich(o,M,t):
    u=aus(ab(t,HOP+3,RUG-HOP-3));dz=(1-u)*2.9
    t_=T['teppich'];q=np.float32([(262,1240),(818,1240),(1010,1480),(70,1480)]);r=[]
    for x,y in q:
        Z=fz/(y-917);X=(x-542)*Z;Z2=max(Z-dz,1.05);r.append((542+X/Z2,917+fz/Z2))
    A=cv2.getPerspectiveTransform(q-np.float32([t_['x'],t_['y']]),np.float32(r));G=M@A
    s=cv2.warpPerspective(t_['b'],G,(OW,OH),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT);c=tclip(M);k=np.zeros((OH,OW,1),np.float32);k[max(0,int(c[1])):max(0,int(c[3])),max(0,int(c[0])):max(0,int(c[2]))]=1;s=s*k
    al=s[...,3:]/255;o*=(1-al);o+=s[...,:3]
FLUG=dict(tisch=(0,1,-60),stuhl=(1,.5,70),lampe=(-1,.8,-80),pflanze=(-1,1.2,-50),bild=(1,1,90),schrank=(1,.35,30),sofa=(0,1.25,-14))
FOLGE=['stuhl','tisch','bild','lampe','schrank','pflanze','vorhang','sofa','teppich']
def bild(t):
    rx,ry,rr=ruettel(t)
    # ---------------- Stuehle
    if t<K3+18:
        if t<73:n,k,d,a0=1,(542,1225,1.5),'t1',t;tt=min(FR+9,65) if FR<67 else FR+7
        elif t<129:n,k,d,a0=2,(470,1235,1.55),'t2',t-73;tt=FR-67
        else:n,k,d,a0=3,(580,1170,1.36),'t3',t-129;tt=min(FR-127,43) if FR<K3 else FR-K3+64
        z=1+(.075*ab(t,0,75) if n==1 else .07*ab(t,73,56) if n==2 else -.05*(1-exo(ab(t,I3,10)))+.06*ab(t,I3,70))
        C=zoomC(z*1.03,540,1180,rx,ry,rr*(1 if n<3 else 2));G=np.diag([SK,SK,1.])@C@np.array([[k[2],0,540-k[0]*k[2]],[0,k[2],960-k[1]*k[2]],[0,0,1]])
        o=flaeche(LEER,G)
        im=(I1,I2,I3)[n-1]
        def fn(reihe):
            def f(i,m):
                if n==1:
                    hop=-95*math.exp(-max(0,t-im-i*1.1)*.1)*abs(math.sin(max(0,t-im-i*1.1)*.23)) if t>im else 0
                    if reihe==0:e=(0,hop,nach(t-im-i,.11,.36)*(7-i*2.5),1,1)
                    else:
                        u=t-im-2-i*2.2
                        if u<=0:return None
                        e=(0,(1-feder(u,.15,.34))*420,(1-feder(u,.13,.3))*(-25+i*17),min(1,.4+.6*aus(kl(u/9))),1)
                    w=wurf(t,67,i,m,-1)
                elif n==2:
                    u=t-73-i*1.6-reihe*4
                    if u<=0:return None
                    e=((1-feder(u,.17,.33))*(900 if reihe==0 else -900),0,(1-feder(u,.15,.3))*(18 if reihe==0 else -18),1,1);h=t-im-abs(i-1.5)*1.3
                    e=(e[0],e[1]-(70*math.exp(-h*.1)*abs(math.sin(h*.25)) if h>0 else 0),e[2],1+.10*nach(h,.14,.4),1);w=wurf(t,118,i,m,1)
                else:
                    u=t-im-abs(i-(1.5 if reihe==0 else 2))*1.0
                    if t<im:
                        v=t-129-i*1.0
                        if v<=0:return None
                        e=(0,-(1-aus(kl(v/10)))*900,0,1,1)
                    else:
                        s=math.exp(-u*.085) if u>0 else 1;e=((i-m/2+.5)*46*math.exp(-max(u,0)*.1)*abs(math.sin(max(u,0)*.2)),-250*abs(math.sin(max(u,0)*.145))*math.exp(-max(u,0)*.075),nach(u,.07,.3)*(26 if i%2 else -24),1+.14*nach(u,.1,.35),1)
                    w=wurf(t,K3+1,i,m,-1,1.2)
                return(e[0]+w[0],e[1]+w[1],e[2]+w[2],e[3],e[4])
            return f
        yo=(245,530)
        satz(o,'Passt',330,yo[0],fn(0),C=C);satz(o,'das?',330,yo[1],fn(1),C=C)
        # weicher Bodenschatten
        st=dict(zip((1,2,3),((540,1400,300,90,.16),(560,1440,310,95,.20),(590,1440,270,80,.25))))[n];la=ab(t,im-9,9)**2*(1-ab(t,{1:67,2:117,3:K3}[n],6))
        if la>0:q=C@np.array([st[0],st[1],1.]);yq,xq=np.ogrid[0:OH,0:OW];o*=(1-st[4]*la*np.exp(-1.6*(((xq-q[0]*SK)/(st[2]*z*SK))**2+((yq-q[1]*SK)/(st[3]*z*SK))**2)))[...,None].astype(np.float32)
        stuhl(o,d,int(tt),C);return o
    # ---------------- Raum
    k=kamera(t);k=(k[0]-rx/k[2],k[1]-ry/k[2],k[2],rr);M=kmat(k);c=tclip(M)
    if t<IS+1:M=kmat((541-rx/1.72,1100,1.72))
    S_=lambda n,*a,**kw:leg(o,T[n]['b'],M@ding(n,*a,**kw),1,c)
    if t<HOP+1:
        nah=ab(t,IS-11,11)**2
        o=flaeche((LEER*(SOSCH if t>=IS else 1-.6*nah*LUFT)).astype(np.float32),M)
        if t<IS+9:
            def f(i,n):
                u=t-K3-17-i*1.3
                if u<=0:return None
                e=feder(u,.2,.3);r=ab(t,IS-1+i*.3,7);return(0,(1-e)*260-0,0,(1-.0*r),1-r) if t<IS else((i-n/2+.5)*(t-IS)*24,-(t-IS)*46,(i-n/2)*(t-IS)*2.4,1,1)
            satz(o,'Oder',330,250,f);satz(o,'das?',330,535,f)
        if t>=IS+3:
            def f(i,n):
                u=t-IS-3-i*1.5
                if u<=0:return None
                r=t-HOP+10-i*.8;r=r if r>0 else 0
                return(0,(1-feder(u,.13,.36))*520-r*r*6,(1-feder(u,.12,.33))*(-14+i*6),1,1)
            satz(o,'Das',300,250,f);satz(o,'passt.',300,505,f)
        u=t-IS
        if t>=IS-13:
            if u<0:S_('sofa',0,-1000*(1-(1+u/13)**2),-5*(-u/13))
            else:
                q=.10*math.exp(-u*.16)*math.cos(u*.5);a=max(0,abs(math.sin(u*.2))*26*math.exp(-u*.15)) if u<32 else 0;S_('sofa',0,-a,nach(u,.14,.33)*1.6,1+q*.5,1-q)
        return o
    flug={n:RAUS+8+i*3.0 for i,n in enumerate(FOLGE)}
    if t<RUG:
        d=t-HOP;h=150*math.sin(kl(d/(RUG-HOP))*math.pi)
        o=flaeche((LEER*(1-(.25+.4*(1-h/150))*LUFT)).astype(np.float32),M);teppich(o,M,t);S_('sofa',0,-h,3*math.sin(d*.35),1+.03*math.sin(d*.5),1);return o
    if t<RAUS:
        if t<GR-3:B=raumbild(t)
        elif t<AB:B=None
        else:B=None
        if B is not None:o=flaeche(B,M)
        elif t<AB-1:
            A_,B_,s0=(VOLL,GRUEN,GR) if t<BL-2 else (GRUEN,BLAU,BL);o=None
            g=np.zeros((H,1),np.float32);m=np.zeros((H,W,1),np.float32)
            for j,(a,b) in enumerate(((0,472),(472,613),(613,W))):
                e=ea(ab(t,s0-2+j*5,13));yk=1095+175*e;m[:,a:b,0]=np.clip((yk-yy[:,a:b])/5,0,1)
            R=slice(1080,1275);C_=A_.copy();C_[R]=A_[R]*(1-m[R])+B_[R]*m[R];o=flaeche(C_,M)
        else:
            d=t-AB;fl=[.9,1.,.35,.7,1.,.8][int(max(0,d))] if d<6 else .8+.2*aus(ab(d,6,14));o=flaeche(VOLL*(1-fl)+ABEND*fl,M)
        # Vorhang faehrt auf
        if t>=P['vorhang']-7 and t<LICHT+14:
            e=feder(t-P['vorhang']+7,.17,.24)
            for n,px in(('vl',0.),('vr',1.)):leg(o,T[n]['b'],M@ding(n,0,0,nach(t-P['vorhang']-3,.09,.25)*(1.6 if n=='vl' else -1.6),max(.05,e),1,px,0.),1-ab(t,LICHT+4,9),c)
        sag=None
        if P['tisch']<=t<LICHT+2:
            # „Passt.“ antwortet auf jede Landung
            l=[v for v in P.values() if v<=t][-1];nr=list(P.values()).index(l);nx=[v for v in P.values() if v>l];nx=(nx[0]-8) if nx else LICHT-3
            sag=(l,nr,nx)
        if sag and t<sag[2]+3:
            l,nr,nx=sag;gs=(300,300,300,300,300,300,300)[nr];yo=(250,350,640,300,300,270,270)[nr]
            def f(i,n):
                u=t-l+1-i*.35
                if u<=-1:return None
                u=max(u,0);e=feder(u+2,.30,.50);r=max(0,t-nx+4)
                art=nr%4
                if art==0:v=(0,(1-e)*-120,0,1)
                elif art==1:v=((1-e)*190,0,(1-e)*9,1)
                elif art==2:v=(0,0,0,.55+.45*e)
                else:v=(0,(1-e)*130,(1-e)*-12,1)
                return(v[0],v[1]-r*r*9,v[2],v[3],1)
            satz(o,'Passt.',gs,yo,f)
        # schon stehende Teile wieder davor
        if P['tisch']<=t<LICHT+13:
            for n in('sofa','schrank','bild','pflanze','lampe','tisch','stuhl'):
                if n=='sofa' or t>=P[n]:leg(o,T[n]['b'],M@ding(n),1-ab(t,LICHT+4,9),c)
        # Teile im Anflug
        for n in('schrank','bild','pflanze','lampe','tisch','stuhl'):
            u=t-P[n]
            if u>=0 and u<26 and n in('pflanze','lampe','tisch'):
                q={'pflanze':.07,'lampe':.05,'tisch':.05}[n]*math.exp(-u*.17)*math.cos(u*.55);q=q if u<24 else 0
                S_(n,0,0,{'pflanze':2.4,'lampe':2.2,'tisch':0}[n]*nach(u,.13,.42),1+q*.6,1-q)
            elif 0<=u<26 and n=='bild':S_(n,0,0,7*nach(u,.14,.4),1,1,.1,1.)
            if -13<=u<0:
                v=-u/13
                if n=='tisch':S_(n,0,-760*(1-(1-v)**2),-16*v)
                elif n=='pflanze':S_(n,-30*v,-900*(1-(1-v)**2),14*v)
                elif n=='lampe':S_(n,-60*v,-950*(1-(1-v)**2),-20*v)
                elif n=='bild':S_(n,40*v,-700*(1-(1-v)**2),40*v)
                elif n=='stuhl':S_(n,520*v**2.2,90*v**2.2)
                elif n=='schrank':S_(n,420*v**2.2,60*v**2.2)
                if n=='schrank' or n=='bild':S_('stuhl')
        # Schrift
        if WEIT+6<=t<GR:
            def f(v,hell=0):
                def g(i,n):
                    u=t-WEIT-6-v-i*1.15
                    if u<=0:return None
                    r=max(0,t-GR+11-i*.25);return(0,(1-feder(u,.16,.26))*110-r*r*7,(1-feder(u,.15,.26))*9,1,aus(kl(u/7)))
                return g
            satz(o,'So kann man sich',100,285,f(0),sp=-.04);satz(o,'Wohnen vorstellen.',100,393,f(14),sp=-.04)
        for a,b,z_ in((GR,BL,'In Grün?'),(BL,AB,'In Blau?')):
            if a-3<=t<b:
                def f(i,n):
                    u=t-a+3-i*1.2
                    if u<=0:return None
                    r=max(0,t-b+9-i*.5);e=feder(u,.17,.36);return((1-e)*(0 if i<3 else 380),(1-e)*(-300 if i<3 else 0)-r*r*9,(1-e)*12,1,1)
                satz(o,z_,250,320,f)
        if t>=AB+4:
            def f(i,n):
                u=t-AB-4-i*1.6
                if u<=0:return None
                r=max(0,t-RAUS+15-i*.5);de=[1,.3,.9,.5][int(u)] if u<4 else 1;return(0,-r*r*9,0,1,de)
            satz(o,'Abends?',236,300,f,HELL)
        return o
    # ---------------- alles fliegt raus
    if t<LOGO:
        da={n:t<flug[n] for n in FOLGE};key=('r',)+tuple(da.values())
        if getattr(bild,'k',None)!=key:
            b=LEER
            if da['teppich']:b=b*(1-TEPM[...,None])+TEP*TEPM[...,None]
            if da['sofa']:r=weich(sm,31,9)[...,None]*(wz>0);b=b*(1-r)+SOFA*r
            for n in('schrank','bild','pflanze','lampe','tisch','stuhl'):
                if da[n]:
                    r=LAND[n].copy()
                    for m in('schrank','bild','pflanze','lampe','tisch','stuhl'):
                        if not da[m]:r=r*(1-np.clip(weich(T[m]['m'],9,2)*1.3,0,1))
                    b=b*(1-r[...,None])+VOLL*r[...,None]
            if da['vorhang']:b=b.copy();I=np.eye(3)
            # fehlende Nachbarn aus dem Landebild nehmen
            bild.k=key;bild.v=b.astype(np.float32)
        B=bild.v;e=aus(ab(t,RAUS-1,8));o=flaeche(B,M)
        for n in('vl','vr','sofa','schrank','bild','pflanze','lampe','tisch','stuhl'):
            if da.get('vorhang' if n in('vl','vr') else n):S_(n)
        if e<1:o=o*e+flaeche(ABEND,M)*(1-e)
        if not da['teppich'] and t<flug['teppich']+16:
            d=t-flug['teppich'];teppich(o,M,HOP+3+(RUG-HOP-3)*(1-ein(kl(d/15))**.5) if d<15 else HOP+3)
        for n in FOLGE[::-1]:
            d=t-flug[n]
            if d>0 and d<26 and n in FLUG:x,y,r=FLUG[n];S_(n,x*(d*14+d*d*2.2),-y*(d*24+d*d*3.1),r*d/15)
            if d>0 and d<20 and n=='vorhang':
                for m,px in(('vl',0.),('vr',1.)):S_(m,0,-d*d*4.5,0,1,1,px,0.)
        if t>RAUS+44:
            def f(v):
                def g(i,n):
                    u=t-RAUS-46-v-i*1.2
                    if u<=0:return None
                    return(0,(1-feder(u,.18,.3))*-130,(1-feder(u,.16,.3))*-10,1,aus(kl(u/6)))
                return g
            zo=k[2]/1.09 if t>WAND else 1;C=zoomC(zo**.8,540,760)
            if zo<9:satz(o,'Und gekauft ist',124,330,f(0),sp=-.045,C=C);satz(o,'noch nichts.',160,470,f(20),sp=-.045,C=C)
        if t>LOGO-9:w_=ab(t,LOGO-9,9);o=o*(1-w_)+PUTZ*w_
        return o
    o=PUTZ.copy();u=t-LOGO
    def f(i,n):
        v=u-1-i*2.4
        if v<=0:return None
        e=feder(v,.15,.3);return(0,(1-e)*330,(1-e)*(16-i*9),1,aus(kl(v/5)))
    satz(o,'foav',330,690,f,sp=-.05)
    def f2(i,n):
        v=u-26-i*.55
        if v<=0:return None
        return(0,(1-feder(v,.2,.24))*50,0,1,aus(kl(v/7)))
    satz(o,'Renderings aus München.',60,1085,f2,sp=-.02);return o
pz=cv2.warpAffine(LEER,mat((541,860,13.5)),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE);pz=cv2.GaussianBlur(pz,(0,0),60);PUTZ=cv2.resize(pz,(OW,OH)).astype(np.float32);PUTZ=np.clip(PUTZ*.25+np.array([228,233,236],np.float32)*.75*(1.02),0,246)
vig=(1-.09*(((xx/W-.5)*1.5)**2+((yy/H-.5)*1.25)**2));vig=cv2.resize(vig,(OW,OH))[...,None]
def schaerfe(o):return o+.45*(o-cv2.GaussianBlur(o,(0,0),1.5*SK+.3))
SCHNITT=[0,73,129,K3+18,P['tisch']-9,P['stuhl']-9,P['vorhang']-8,P['lampe']-8,P['schrank']-9,LICHT-5,AB-1,LOGO,N]
SCHNELL=[(0,7),(67,84),(117,143),(K3,K3+18),(IS-13,IS+14),(HOP,RUG)]+[(v-13,v+1) for v in P.values()]+[(GR-8,GR+6),(RAUS+4,RAUS+44),(WAND,LOGO+8)]
def rechne(f):
    global FR;FR=f
    s=0;a=max(c for c in SCHNITT if c<=f);b=min([c for c in SCHNITT if c>f]+[N]);n=SUB*(3 if any(u<=f<=v for u,v in SCHNELL) else 1)
    for j in range(n):s=s+np.clip(bild(min(max(f+(j/n-.5)*.55,a),b-.001)),0,255)**2
    o=np.sqrt(s/n);o=schaerfe(o)*vig;return np.clip(o+np.random.default_rng(f).normal(0,1.5,(OH,OW,1)),0,255).astype(np.uint8)
if __name__=='__main__':
    os.makedirs(AUS,exist_ok=True);L=list(eval(sys.argv[3]));
    if len(sys.argv)>4:a,b=map(int,sys.argv[4].split('/'));n=-(-len(L)//b);L=L[a*n:(a+1)*n]
    for f in L:
        p=f'{AUS}/{f:04d}.jpg'
        if not os.path.exists(p):cv2.imwrite(p,rechne(f),[cv2.IMWRITE_JPEG_QUALITY,97])
