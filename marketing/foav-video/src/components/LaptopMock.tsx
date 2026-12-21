import React from 'react';
import {COLOR, LAPTOP, withAlpha} from '../tokens/foav-motion-tokens';

/** Maße des Laptops bei gegebener Breite des Deckels. */
export const laptopSize = (width: number = LAPTOP.width) => {
  const k = width / LAPTOP.width;
  const screenWidth = width - 2 * LAPTOP.bezel * k;
  const screenHeight = screenWidth * LAPTOP.screenAspect;
  const lidHeight = screenHeight + (LAPTOP.bezelTop + LAPTOP.bezelBottom) * k;
  return {
    k,
    width,
    lidHeight,
    deckDepth: lidHeight * LAPTOP.deckDepth,
    screen: {left: LAPTOP.bezel * k, top: LAPTOP.bezelTop * k, width: screenWidth, height: screenHeight},
  };
};

const mix = (a: string, share: number, b: string) => `color-mix(in srgb, ${a} ${share}%, ${b})`;

/** Tastatur, Trackpad und Scharnier als Zeichnung auf der Handauflage (Blick von oben, wird im Raum gekippt). */
const Deck: React.FC<{readonly width: number; readonly depth: number}> = ({width, depth}) => {
  const kb = LAPTOP.keyboard;
  const well = {x: width * kb.x, y: depth * kb.y, w: width * kb.w, h: depth * kb.h};
  const gap = well.w * kb.gap;
  const keyW = (well.w - gap * (kb.cols + 1)) / kb.cols;
  const keyH = (well.h - gap * (kb.rows + 1)) / kb.rows;
  const keys: React.ReactNode[] = [];
  for (let r = 0; r < kb.rows; r++) {
    for (let c = 0; c < kb.cols; c++) {
      const last = r === kb.rows - 1;
      // Unterste Reihe: Leertaste über fünf Spalten.
      if (last && c > kb.spaceFrom && c < kb.spaceFrom + kb.spaceCols) {
        continue;
      }
      const span = last && c === kb.spaceFrom ? kb.spaceCols : 1;
      keys.push(
        <rect
          key={`${r}-${c}`}
          x={well.x + gap + c * (keyW + gap)}
          y={well.y + gap + r * (keyH + gap)}
          width={keyW * span + gap * (span - 1)}
          height={keyH}
          rx={keyW * kb.keyRadius}
          fill={COLOR.graphiteCard}
          stroke={withAlpha(COLOR.textOnDark, kb.keyEdge)}
          strokeWidth={1}
        />,
      );
    }
  }
  const pad = LAPTOP.trackpad;
  return (
    <svg width={width} height={depth} style={{position: 'absolute', inset: 0}}>
      <rect x={width * LAPTOP.hinge.x} y={0} width={width * LAPTOP.hinge.w} height={depth * LAPTOP.hinge.h} fill={COLOR.obsidian} />
      <rect x={well.x} y={well.y} width={well.w} height={well.h} rx={keyW * kb.keyRadius * 1.6} fill={COLOR.obsidian} />
      {keys}
      <rect
        x={width * pad.x}
        y={depth * pad.y}
        width={width * pad.w}
        height={depth * pad.h}
        rx={width * pad.radius}
        fill={withAlpha(COLOR.textOnDark, pad.fill)}
        stroke={withAlpha(COLOR.obsidian, pad.edge)}
        strokeWidth={1.5}
      />
    </svg>
  );
};

/**
 * Laptop von vorn, leicht von oben gesehen: Der Deckel steht frontal (der Bildschirm bleibt scharf und
 * unverzerrt), die Handauflage mit Tastatur liegt im Raum gekippt davor. Der Deckel klappt um das
 * Scharnier auf (open 0 = zu, 1 = offen). Inhalt des Bildschirms: die Kinder, in der Größe laptopSize().screen.
 */
export const LaptopMock: React.FC<{
  readonly width?: number;
  /** 0 = zugeklappt, 1 = offen. */
  readonly open?: number;
  /** 0 = Bildschirm aus, 1 = an (Lichtschein auf der Tastatur). */
  readonly glow?: number;
  readonly style?: React.CSSProperties;
  readonly children?: React.ReactNode;
}> = ({width = LAPTOP.width, open = 1, glow = 0, style, children}) => {
  const size = laptopSize(width);
  const {k} = size;
  const lidAngle = -(180 - LAPTOP.deckAngle - LAPTOP.closedGap) * (1 - open);
  const silver = mix(COLOR.mutedGray, LAPTOP.silver, COLOR.surfaceGray);
  const silverDark = mix(COLOR.mutedGray, LAPTOP.silverDark, COLOR.obsidian);
  const lidRadius = `${LAPTOP.lidRadius * k}px ${LAPTOP.lidRadius * k}px ${LAPTOP.lidRadiusBottom * k}px ${LAPTOP.lidRadiusBottom * k}px`;

  return (
    <div
      style={{
        position: 'relative',
        width: size.width,
        height: size.lidHeight,
        perspective: LAPTOP.perspective * k,
        perspectiveOrigin: `50% ${LAPTOP.eyeY * 100}%`,
        ...style,
      }}
    >
      {/* Handauflage: hängt am Scharnier (Unterkante des Deckels) und kippt zum Betrachter. */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: size.lidHeight,
          width: size.width,
          height: size.deckDepth,
          transformOrigin: '50% 0%',
          transform: `rotateX(${LAPTOP.deckAngle}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: `${LAPTOP.lidRadiusBottom * k}px ${LAPTOP.lidRadiusBottom * k}px ${LAPTOP.lidRadius * k}px ${LAPTOP.lidRadius * k}px`,
            backgroundImage: `linear-gradient(180deg, ${silverDark} 0%, ${silver} 100%)`,
            overflow: 'hidden',
          }}
        >
          <Deck width={size.width} depth={size.deckDepth} />
          {/* Lichtschein des Bildschirms auf der Tastatur. */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: glow,
              backgroundImage: `linear-gradient(180deg, ${withAlpha(COLOR.textOnDark, LAPTOP.glow)} 0%, ${withAlpha(COLOR.textOnDark, 0)} 70%)`,
            }}
          />
        </div>
        {/* Vorderkante: steht senkrecht, mit Griffmulde in der Mitte. */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: '100%',
            width: '100%',
            height: LAPTOP.lip * k,
            transformOrigin: '50% 0%',
            transform: `rotateX(${-LAPTOP.deckAngle}deg)`,
            borderRadius: `0 0 ${LAPTOP.lip * k}px ${LAPTOP.lip * k}px`,
            backgroundImage: `linear-gradient(180deg, ${silver} 0%, ${silverDark} 100%)`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: `${(1 - LAPTOP.scoop) * 50}%`,
              top: 0,
              width: `${LAPTOP.scoop * 100}%`,
              height: '45%',
              borderRadius: `0 0 ${LAPTOP.lip * k}px ${LAPTOP.lip * k}px`,
              backgroundColor: withAlpha(COLOR.obsidian, LAPTOP.scoopShade),
            }}
          />
        </div>
      </div>

      {/* Deckel: Vorderseite mit Bildschirm, Rückseite aus Metall. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: '50% 100%',
          transform: `rotateX(${lidAngle}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: lidRadius,
            backgroundImage: `linear-gradient(0deg, ${silverDark} 0%, ${silver} 100%)`,
            transform: 'rotateY(180deg)',
            backfaceVisibility: 'hidden',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: lidRadius,
            backgroundColor: COLOR.obsidian,
            boxShadow: `inset 0 0 0 ${LAPTOP.rim * k}px ${silverDark}`,
            backfaceVisibility: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: (LAPTOP.bezelTop * k) / 2,
              width: LAPTOP.camera * k,
              height: LAPTOP.camera * k,
              translate: '-50% -50%',
              borderRadius: '50%',
              backgroundColor: COLOR.graphiteCard,
              boxShadow: `inset 0 0 0 1px ${withAlpha(COLOR.textOnDark, LAPTOP.cameraEdge)}`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: size.screen.left,
              top: size.screen.top,
              width: size.screen.width,
              height: size.screen.height,
              overflow: 'hidden',
              borderRadius: LAPTOP.screenRadius * k,
              backgroundColor: COLOR.obsidian,
              backgroundImage: `linear-gradient(115deg, ${withAlpha(COLOR.textOnDark, LAPTOP.sheen)} 0%, ${withAlpha(COLOR.textOnDark, 0)} 42%)`,
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};
