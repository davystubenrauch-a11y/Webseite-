# erst jedes 2. Bild (30 fps); 'echo' fuer 60 folgt spaeter
python3 stadt.py f="list(range(48,422,2))" out=voll spp=12 mb=1 takt=2 thr=4 > vollA.log 2>&1
python3 stadt.py f="list(range(720,1002,2))" out=voll spp=12 mb=1 takt=2 thr=4 > vollB.log 2>&1
