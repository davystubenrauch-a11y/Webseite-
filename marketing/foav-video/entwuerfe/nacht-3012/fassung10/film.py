import sys
for n in sys.argv[1:]:
    r=open(n+'.js').read();z=r.index('\n')
    open(n+'.html','w').write("<meta charset=utf-8><style>@font-face{font-family:G;src:url(mat/geist-bold.ttf)}body{margin:0}@font-face{font-family:K;src:url(../leer/kursiv.woff2)}</style><canvas id=c width=1080 height=1920></canvas><script type=module src=../n6/iphone3.js></script>\n<script>\n"+r[:z]+"\nconst cv=document.getElementById('c'),X=cv.getContext('2d',{willReadFrequently:true}),off=new OffscreenCanvas(W,H);let c=off.getContext('2d',{willReadFrequently:true});\n"+open('../n6/gem.js').read()+open('kino.js').read()+r[z:]+"</script>\n")
