set -e
P="nice -n 5 python3 film3d.py p=100 t=4"
B="r=.2,.33,.9,1 n=14"; T="r=.17,.40,.97,.76 n=14"
$P was=stuhl farbe=#1c7a57 "f=list(range(232,280))+list(range(280,300,2))+list(range(300,326))" out=s-g $T
$P was=barber "f=list(range(116,150,2))+list(range(150,206,4))+list(range(206,241))" out=b-b $B
$P was=stuhl farbe=#b3243c "f=list(range(300,334))+list(range(334,346,2))+list(range(346,372))" out=s-r $T
$P was=stuhl farbe=#2a55c8 "f=list(range(346,380))+list(range(380,406,2))" out=s-b $T
$P was=barber "f=list(range(0,117))" out=b-a n=14
