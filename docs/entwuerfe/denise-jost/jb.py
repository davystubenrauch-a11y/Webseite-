import re,base64,json
b=lambda p,m='image/webp':f'data:{m};base64,'+base64.b64encode(open(p,'rb').read()).decode()
h=open('jost.src.html').read()
h=re.sub(r'@I:(\w+)@',lambda m:b(m[1]+'.webp'),h).replace('@FONT@',b('x/jost/package/files/jost-latin-wght-normal.woff2','font/woff2')).replace('@HZ@',open('hero.z').read()).replace('@OLIVE@',open('olive').read().strip())
h=h.replace('@PICS@',json.dumps([[b(f'g{n}.webp'),b(f'g{n}_d.webp')] for n in ('18','25','15','12','03','24','13','02')]).replace(' ',''))
h=h.replace('1 / 9','1 / 8');open('denise-jost.html','w').write(h);print(len(h)//1024,'KB')
