import React from 'react';

/* Low-poly isometric illustrations, drawn as inline SVG (no image assets).
   Every solid is a box: a top face and two visible side faces, shaded for a
   light coming from the upper left. */

type Tone = { top: string; left: string; right: string };

const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
const tone = (hex: string): Tone => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255];
  const mul = (k: number) => `rgb(${clamp(r * k)},${clamp(g * k)},${clamp(b * k)})`;
  return { top: mul(1.14), left: mul(0.86), right: mul(0.64) };
};

const pts = (a: number[][]) => a.map(p => p.join(',')).join(' ');

/** cx, cy = centre of the box footprint on the ground; z = lift; w along the
 *  right-going axis, d along the left-going axis, h = height. */
const Box: React.FC<{ cx: number; cy: number; z?: number; w: number; d: number; h: number; t: Tone }> = ({ cx, cy, z = 0, w, d, h, t }) => {
  const x = cx - (w - d) / 2;
  const y = cy - (w + d) / 4 - z;
  const P0 = [x, y], P1 = [x + w, y + w / 2], P2 = [x + w - d, y + w / 2 + d / 2], P3 = [x - d, y + d / 2];
  const up = (p: number[]) => [p[0], p[1] - h];
  return (
    <g>
      <polygon points={pts([up(P3), up(P2), P2, P3])} fill={t.left} />
      <polygon points={pts([up(P2), up(P1), P1, P2])} fill={t.right} />
      <polygon points={pts([up(P0), up(P1), up(P2), up(P3)])} fill={t.top} />
    </g>
  );
};

/** Robot head face: dark visor with two glowing eyes on one side face. */
const Visor: React.FC<{ cx: number; cy: number; z: number; s: number; h: number; face: 'left' | 'right' }> = ({ cx, cy, z, s, h, face }) => {
  const y0 = cy - s / 2 - z;
  const at = (u: number, v: number) =>
    face === 'left'
      ? [cx - s + s * u, y0 + s / 2 + (s / 2) * u - h * v]
      : [cx + s * u, y0 + s - (s / 2) * u - h * v];
  const eye = (u: number) => at(u, 0.5);
  return (
    <g>
      <polygon points={pts([at(0.14, 0.25), at(0.86, 0.25), at(0.86, 0.75), at(0.14, 0.75)])} fill="#0f172a" />
      {[0.36, 0.64].map(u => (
        <circle key={u} cx={eye(u)[0]} cy={eye(u)[1]} r={Math.max(1.6, s * 0.07)} fill="#7dd3fc" />
      ))}
    </g>
  );
};

const HEAD = tone('#e6ebf4');
const SEAT = tone('#2b3447');
const WOOD = tone('#c9a56f');
const LEG = tone('#7c5d38');
const PAPER = tone('#f4f6fa');

/** A seated agent: seat, body, head, antenna. */
const Agent: React.FC<{ cx: number; cy: number; lift: number; color: string; face: 'left' | 'right' }> = ({ cx, cy, lift, color, face }) => {
  const headTopY = cy - 11 - 42 - lift + 11 - 20; // centre of head top face
  return (
    <g>
      <Box cx={cx} cy={cy} w={8} d={8} h={lift} t={SEAT} />
      <Box cx={cx} cy={cy} z={lift} w={30} d={30} h={12} t={SEAT} />
      <Box cx={cx} cy={cy} z={lift + 12} w={22} d={22} h={30} t={tone(color)} />
      <Box cx={cx} cy={cy} z={lift + 42} w={22} d={22} h={20} t={HEAD} />
      <Visor cx={cx} cy={cy} z={lift + 42} s={22} h={20} face={face} />
      <line x1={cx} y1={headTopY} x2={cx} y2={headTopY - 10} stroke="#64748b" strokeWidth="2" />
      <circle cx={cx} cy={headTopY - 12} r="3.4" fill={color} />
    </g>
  );
};

/** Laptop on the table; the lid (in the agent's colour) faces its owner. */
const Laptop: React.FC<{ cx: number; cy: number; color: string; owner: 'left' | 'right' }> = ({ cx, cy, color, owner }) => {
  const Z = 74;
  const base = tone('#cfd6e2');
  const lid = tone(color);
  if (owner === 'left') {
    return (
      <g>
        <Box cx={cx} cy={cy} z={Z} w={24} d={34} h={3} t={base} />
        <Box cx={cx - 10.5} cy={cy - 5.25} z={Z + 3} w={3} d={34} h={24} t={lid} />
      </g>
    );
  }
  return (
    <g>
      <Box cx={cx} cy={cy} z={Z} w={34} d={24} h={3} t={base} />
      <Box cx={cx + 10.5} cy={cy - 5.25} z={Z + 3} w={34} d={3} h={24} t={lid} />
    </g>
  );
};

const Bubble: React.FC<{ x: number; y: number; label: string; color: string; delay: number }> = ({ x, y, label, color, delay }) => (
  <g className="iso-bubble" style={{ animationDelay: `${delay}s` }}>
    <rect x={x - 17} y={y - 13} width="34" height="24" rx="8" fill="var(--c-surface-card)" stroke={color} strokeWidth="2" />
    <polygon points={`${x - 4},${y + 10} ${x + 4},${y + 10} ${x},${y + 16}`} fill="var(--c-surface-card)" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    <rect x={x - 5} y={y + 8} width="10" height="3" fill="var(--c-surface-card)" />
    <text x={x} y={y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fontFamily="'JetBrains Mono', monospace" fill={color}>{label}</text>
  </g>
);

const C_A = '#6d5cff'; // purple
const C_B = '#10b981'; // emerald
const C_C = '#3b82f6'; // sapphire

/** Three agents around a shared work table, each with a laptop. */
export const IsoScene: React.FC<{ inline?: boolean }> = ({ inline }) => (
  <svg className={inline ? 'iso-scene iso-inline' : 'iso-scene'} aria-hidden={inline || undefined} viewBox="0 0 640 430" role="img" aria-label="Three robot agents sitting around a shared table, each with a laptop, discussing a problem">
    <ellipse className="iso-shadow" cx="320" cy="330" rx="250" ry="92" />
    <g transform="translate(0,30)">

    {/* agents behind the table */}
    <Agent cx={320} cy={128} lift={14} color={C_C} face="left" />
    <Agent cx={185} cy={203} lift={30} color={C_A} face="right" />
    <Agent cx={455} cy={202} lift={30} color={C_B} face="left" />

    {/* table legs, then top */}
    {[[320, 182], [144, 270], [496, 270], [320, 358]].map(([x, y]) => (
      <Box key={`${x}-${y}`} cx={x} cy={y} w={10} d={10} h={60} t={LEG} />
    ))}
    <Box cx={320} cy={270} z={60} w={200} d={200} h={14} t={WOOD} />

    {/* shared document in the middle */}
    <Box cx={320} cy={270} z={74} w={40} d={40} h={1.5} t={PAPER} />

    {/* laptops */}
    <Laptop cx={320} cy={214} color={C_C} owner="right" />
    <Laptop cx={246} cy={233} color={C_A} owner="left" />
    <Laptop cx={394} cy={233} color={C_B} owner="right" />

    {/* thought bubbles */}
    <Bubble x={185} y={64} label="A?" color={C_A} delay={0} />
    <Bubble x={455} y={64} label="B" color={C_B} delay={0.9} />
    <Bubble x={320} y={8} label="…" color={C_C} delay={1.7} />
    </g>
  </svg>
);

/** A single bot standing with an idea ("!") — sits beside the words "one AI". */
export const IdeaBot: React.FC = () => (
  <svg className="idea-bot" viewBox="0 0 120 172" aria-hidden="true" focusable="false">
    <ellipse className="iso-shadow" cx="60" cy="146" rx="34" ry="10" />
    <Box cx={50} cy={140} w={9} d={9} h={26} t={SEAT} />
    <Box cx={72} cy={140} w={9} d={9} h={26} t={SEAT} />
    <Box cx={60} cy={136} z={26} w={26} d={26} h={34} t={tone(C_A)} />
    <Box cx={60} cy={136} z={60} w={26} d={26} h={24} t={HEAD} />
    <Visor cx={60} cy={136} z={60} s={26} h={24} face="right" />
    <line x1={60} y1={136 - 13 - 60 + 13 - 24} x2={60} y2={136 - 13 - 60 + 13 - 24 - 10} stroke="#64748b" strokeWidth="2" />
    <g className="iso-bubble">
      <rect x="22" y="2" width="46" height="34" rx="11" fill="#fde68a" stroke="#f59e0b" strokeWidth="2.5" />
      <polygon points="40,35 52,35 48,44" fill="#fde68a" stroke="#f59e0b" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="40" y="33" width="12" height="4" fill="#fde68a" />
      <text x="45" y="30" textAnchor="middle" fontSize="28" fontWeight="800" fontFamily="'JetBrains Mono', monospace" fill="#b45309">!</text>
    </g>
  </svg>
);
