wart(){ until [ -f $1 ] && [ -n "$2" -o 1 ]; do sleep 10; done; sleep 8; }
wart b-b/0240.jpg; python3 dreh.py roh 1080 1340 1
wart s-b/0404.jpg; python3 dreh.py roh 120 440 2
wart b-a/0116.jpg; python3 dreh.py roh 0 120 3
echo ALLES
