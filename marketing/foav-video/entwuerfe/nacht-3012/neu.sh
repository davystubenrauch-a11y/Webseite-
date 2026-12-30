# neu.sh film : Ordner einrichten
mkdir -p $1; cd $1; ln -sfn ../mat mat; ln -sfn ../gem.js kopf.js; cp ../../ring/r.js r.js; cp ../../nfc3/film.py film.py; cp ../../ring/schau.sh .; ln -sf ../mat/geist-bold.ttf geist-bold.ttf
sed -i 's#</style>#@font-face{font-family:K;src:url(kursiv.woff2)}</style>#' film.py; ln -sf ../../leer/kursiv.woff2 kursiv.woff2
