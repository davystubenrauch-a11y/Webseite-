# reihe.sh PID : wartet auf PID, rendert dann der Reihe nach, was in reihe.txt steht (film name teilbilder), bis ENDE
while kill -0 $1 2>/dev/null; do sleep 3; done
n=1; leer=0; while [ $leer -lt 900 ]; do z=$(sed -n ${n}p reihe.txt); if [ -z "$z" ]; then sleep 4; leer=$((leer+1)); continue; fi; [ "$z" = ENDE ] && break; leer=0; set -- $z; echo "== $z $(date +%T)"; bash ganz.sh $1 $2 $3; n=$((n+1)); echo "fertig $1 $(date +%T)"; done
