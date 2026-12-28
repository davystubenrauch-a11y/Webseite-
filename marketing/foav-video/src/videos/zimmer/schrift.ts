import * as THREE from 'three';
import {FONT} from '../../tokens/foav-motion-tokens';
import {lauf} from './plan';
import {EASE} from '../../tokens/foav-motion-tokens';

/** Satz aus einzelnen Buchstaben: steigen versetzt mit leichter Drehung aus einer Kante auf, gehen nach oben ab. */
export class Satz {
  gruppe = new THREE.Group();
  private teile: {m: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>; x: number; i: number}[] = [];
  constructor(readonly text: string, readonly x: number, readonly y: number, readonly gr: number, readonly an: number, readonly aus: number) {
    const c = document.createElement('canvas').getContext('2d')!; const font = `800 ${gr}px "${FONT.family}"`; c.font = font; c.letterSpacing = `${-0.045 * gr}px`;
    const breite = c.measureText(text).width; const start = x - breite / 2;
    [...text].forEach((z, i) => {
      if (z === ' ') return;
      const vor = c.measureText(text.slice(0, i + 1)).width - c.measureText(z).width;
      const k = document.createElement('canvas'); const w = Math.ceil(gr * 1.3), h = Math.ceil(gr * 1.5); k.width = w * 2; k.height = h * 2; const g = k.getContext('2d')!;
      g.scale(2, 2); g.font = font; g.fillStyle = '#fff'; g.fillText(z, gr * 0.15, gr * 1.1);
      const t = new THREE.CanvasTexture(k); t.anisotropy = 4;
      const mat = new THREE.ShaderMaterial({transparent: true, depthTest: false, depthWrite: false, uniforms: {t: {value: t}, farbe: {value: new THREE.Color()}, a: {value: 1}, hoch: {value: 0}},
        vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 u; uniform sampler2D t; uniform vec3 farbe; uniform float a,hoch; void main(){ vec2 q=vec2(u.x,u.y+hoch); if(q.y>1.||q.y<0.||u.y<.1) discard; gl_FragColor=vec4(farbe,texture2D(t,q).a*a); }`});
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); this.gruppe.add(m);
      this.teile.push({m, x: start + vor - gr * 0.15 + w / 2, i: this.teile.length});
    });
  }
  stelle(f: number, farbe: THREE.Color) {
    this.gruppe.visible = f > this.an && f < this.aus + 34;
    if (!this.gruppe.visible) return;
    for (const {m, x, i} of this.teile) {
      const rein = lauf(f, this.an + i * 1.6, this.an + i * 1.6 + 30, EASE.out); const raus = lauf(f, this.aus + i * 0.8, this.aus + i * 0.8 + 18, EASE.in);
      m.position.set(x - 540, 960 - (this.y - this.gr * 0.35) + 0, 0); m.rotation.z = (1 - rein) * 0.16;
      m.material.uniforms.hoch.value = (1 - rein) * 0.95 - raus * 0.95; m.material.uniforms.a.value = Math.min(1, rein * 3) * (1 - raus * raus); m.material.uniforms.farbe.value.copy(farbe);
    }
  }
}
