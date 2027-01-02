cd /tmp/claude-0/s/395870897372/scratchpad/passt; O="proz=80 spp=20 thr=4"
python3 -W ignore stuhl.py m=plastic_monobloc_chair_01 k=542,1225,1.5 p=.02,2.95 r=-28 ev=.6 weg=74 ri=-1 f="list(range(4,66))+list(range(74,90))" out=t1 $O
python3 -W ignore stuhl.py m=SchoolChair_01 k=470,1235,1.55 p=-.2,2.95 r=30 weg=50 ri=1 f="range(1,64)" out=t2 $O
python3 -W ignore stuhl.py m=BarberShopChair_01 k=580,1170,1.36 p=.06,3.15 r=-25 gw=.25 weg=64 ri=-1 f="list(range(1,44))+list(range(64,80))" out=t3 $O
