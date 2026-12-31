python3 haus.py f="[x/2 for x in range(269,304,2)]+[x/2 for x in range(268,281,2)]" out=halb halb=1 proz=67 spp=12 mb=1 thr=4 > h1.log 2>&1 &
python3 haus.py f="[x/2 for x in range(282,304,2)]+[x/2 for x in range(267,238,-2)]" out=halb halb=1 proz=67 spp=12 mb=1 thr=4 > h2.log 2>&1 &
wait
