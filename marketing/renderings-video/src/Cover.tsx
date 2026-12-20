// Titelbild 1080×1920: alles Wichtige im 3:4-Raster (y 240–1680) und im 1:1-Kern (y 420–1500)
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';

const FONT = 'Geist, system-ui, sans-serif';
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#0A0B0E', overflow: 'hidden' }}>
    <style>{`@font-face{font-family:Geist;src:url(${staticFile('geist-latin.woff2')}) format('woff2');font-weight:100 900}`}</style>
    <Img src={staticFile('bad-schiefer-abend.jpg')} style={{ position: 'absolute', left: -230, top: 0, width: 1540, height: 1920, objectFit: 'cover', filter: 'blur(50px) brightness(.45)' }} />
    <Img src={staticFile('bad-schiefer-abend.jpg')} style={{ position: 'absolute', left: 0, top: 285, width: 1080, height: 1350 }} />
    <div style={{ position: 'absolute', left: 0, top: 285, width: 1080, height: 520, background: 'linear-gradient(to bottom, rgba(10,11,14,.72), rgba(10,11,14,.35) 60%, transparent)' }} />
    <div style={{ position: 'absolute', left: 0, top: 1335, width: 1080, height: 300, background: 'linear-gradient(to top, rgba(10,11,14,.7), transparent)' }} />
    <div style={{ position: 'absolute', left: 90, right: 90, top: 452, fontFamily: FONT, fontWeight: 700, fontSize: 118, lineHeight: 1.02, letterSpacing: '-0.03em', color: '#F4F5F7', textShadow: '0 4px 30px rgba(0,0,0,.5)' }}>
      <span style={{ opacity: 0.6 }}>Dein Bad,</span><br /><span style={{ opacity: 0.6 }}>bevor es</span> entsteht.
    </div>
    <Img src={staticFile('foav-logo.svg')} style={{ position: 'absolute', left: 90, top: 1392, width: 230 }} />
    <div style={{ position: 'absolute', right: 90, top: 1414, fontFamily: FONT, fontSize: 19, fontWeight: 500, color: '#F4F5F7', opacity: 0.6 }}>KI-Visualisierung</div>
  </AbsoluteFill>
);
