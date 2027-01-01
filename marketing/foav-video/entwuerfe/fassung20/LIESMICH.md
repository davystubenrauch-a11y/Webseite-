# Fassung 20: „Das ist kein Film. Das ist eine Website.“ auf dem echten MacBook (in Arbeit)
OK der Gründer zu den Standbildern und zum Hook: 01.01. Der Film selbst ist noch nicht gezeigt.
- `seiten5.html` + `seiten5.js`: sieben Websites im Browser, Bewegung als Funktion des Bildes. `knips5.js` nimmt sie auf (`sb/`).
- `kamera.js` + `keys.js`: ein Kameraweg für Blender und Film. `mac5.py` rechnet Schlüsselbilder (Studiolicht, Bildschirmlicht, Tiefe), `film3d5.py` Stuhl, Sessel und Hook-Flug.
- `buehne.js` + `motor.js`: setzt alles zusammen (Zwischenbilder über die Tiefe). `f5.js` gibt Bilder aus.
- Ton: `scripts/ton_motion.py`, Film `v-mac`.
- `schicht.py`: trennt Gerät und Hintergrund in zwei Ebenen mit glatter Kante (ohne sie fransen die Ränder aus). `ende.sh` rechnet den Film in Stücken, `sprung5.py` sucht Bildsprünge.
