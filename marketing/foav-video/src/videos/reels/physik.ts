import RAPIER from '@dimforge/rapier3d-compat';

/** Ein Körper als Quader. Maße sind volle Kantenlängen in Szeneneinheiten. */
export type Koerper = {
  groesse: [number, number, number];
  ort: [number, number, number];
  /** Startdrehung in Grad (x, y, z) */
  drehung?: [number, number, number];
  tempo?: [number, number, number];
  drall?: [number, number, number];
  abprall?: number;
  reibung?: number;
};

export type Lage = {
  ort: [number, number, number];
  /** Quaternion x, y, z, w */
  dreh: [number, number, number, number];
};

const quat = ([x, y, z]: [number, number, number]) => {
  const [a, b, c] = [x, y, z].map((g) => (g * Math.PI) / 360);
  const [sx, cx, sy, cy, sz, cz] = [
    Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b), Math.sin(c), Math.cos(c),
  ];
  return {
    x: sx * cy * cz + cx * sy * sz,
    y: cx * sy * cz - sx * cy * sz,
    z: cx * cy * sz + sx * sy * cz,
    w: cx * cy * cz - sx * sy * sz,
  };
};

/**
 * Rechnet den Fall der Körper vorab und gibt bahn[frame][körper] zurück.
 * Remotion rendert Bilder in beliebiger Reihenfolge, deshalb läuft die Physik
 * nie in der Szene selbst mit. Gleiche Eingaben ergeben immer gleiche Bilder.
 * Boden: Ebene bei y = 0. Körper mindestens rund 1 Einheit groß wählen: Bei sehr
 * kleinen Maßen (Meter, Platte 0,08) sinken sie sichtbar in den Boden ein.
 */
export const rechneBahn = async (
  koerper: Koerper[],
  frames: number,
  { fps = 60, schwerkraft = 9.81 }: { fps?: number; schwerkraft?: number } = {},
): Promise<Lage[][]> => {
  await RAPIER.init();
  const welt = new RAPIER.World({ x: 0, y: -schwerkraft, z: 0 });
  welt.timestep = 1 / fps;
  welt.createCollider(
    RAPIER.ColliderDesc.cuboid(100, 1, 100).setTranslation(0, -1, 0).setFriction(0.8),
  );
  const teile = koerper.map((k) => {
    const rb = welt.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(...k.ort)
        .setRotation(quat(k.drehung ?? [0, 0, 0]))
        .setLinvel(...(k.tempo ?? [0, 0, 0]))
        .setCcdEnabled(true),
    );
    const [x, y, z] = k.drall ?? [0, 0, 0];
    rb.setAngvel({ x, y, z }, true);
    const [b, h, t] = k.groesse;
    welt.createCollider(
      RAPIER.ColliderDesc.cuboid(b / 2, h / 2, t / 2)
        .setRestitution(k.abprall ?? 0.15)
        .setFriction(k.reibung ?? 0.7),
      rb,
    );
    return rb;
  });
  const bahn: Lage[][] = [];
  for (let f = 0; f < frames; f++) {
    bahn.push(
      teile.map((rb) => {
        const o = rb.translation();
        const d = rb.rotation();
        return { ort: [o.x, o.y, o.z], dreh: [d.x, d.y, d.z, d.w] };
      }),
    );
    welt.step();
  }
  welt.free();
  return bahn;
};
