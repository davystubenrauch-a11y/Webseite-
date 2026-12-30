exec(open('film.py').read());s=open('film.html').read();open('film.html','w').write(s.replace('<canvas','<script type=module src="../iphone3.js"></script><canvas',1))
