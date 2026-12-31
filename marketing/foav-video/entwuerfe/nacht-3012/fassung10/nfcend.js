const W=1080,H=1920,ENDE=170;
const vorab=[['l','nfcletzt.png']];
function szene(f){const z=1+f*.004;c.save();c.translate(540,960);c.scale(z,z);c.translate(-540,-960);c.drawImage(IMG.l,0,0,W,H);c.restore();ende(f,4,ENDE,'NFC-Platten für Bewertungen')}
