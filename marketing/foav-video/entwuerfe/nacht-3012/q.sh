# q.sh PID datei : wartet auf PID, fuehrt dann jede Zeile der Datei als Befehl aus, bis ENDE
while kill -0 $1 2>/dev/null; do sleep 3; done; n=1; leer=0
while [ $leer -lt 900 ]; do z=$(sed -n ${n}p $2); if [ -z "$z" ]; then sleep 4; leer=$((leer+1)); continue; fi; [ "$z" = ENDE ] && break; leer=0; echo "== $z $(date +%T)"; eval "$z"; echo "fertig $(date +%T)"; n=$((n+1)); done
