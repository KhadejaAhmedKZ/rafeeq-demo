// Crisp vector illustrations for the Learn tab (replace the blurry PNGs).
import React from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

const C = {
  bg: '#F1E6FA',
  soft: '#E4D2F4',
  softer: '#EBDDF7',
  mid: '#B994DE',
  plum: '#5B2D8C',
  deep: '#45206F',
  white: '#FFFFFF',
};

export type TopicKind = 'night' | 'meds' | 'school' | 'care' | 'development' | 'syndromes' | 'tests' | 'treatments' | 'ramadan';

function Sparkle({ x, y, r, color = C.mid }: { x: number; y: number; r: number; color?: string }) {
  const k = r * 0.28;
  return <Path d={`M${x} ${y - r} Q${x + k} ${y - k} ${x + r} ${y} Q${x + k} ${y + k} ${x} ${y + r} Q${x - k} ${y + k} ${x - r} ${y} Q${x - k} ${y - k} ${x} ${y - r}Z`} fill={color} />;
}

function Backdrop() {
  return (
    <G>
      <Rect x={0} y={0} width={360} height={210} fill={C.bg} />
      <Circle cx={300} cy={30} r={70} fill={C.softer} />
      <Circle cx={40} cy={200} r={80} fill={C.softer} />
      <Circle cx={180} cy={112} r={74} fill={C.soft} />
    </G>
  );
}

function Night() {
  return (
    <G>
      {/* cloud */}
      <Path d="M70 178 a22 22 0 0 1 30 -26 a30 30 0 0 1 56 8 a18 18 0 0 1 4 36 h-82 a16 16 0 0 1 -8 -18z" fill={C.white} opacity={0.85} />
      {/* moon */}
      <Path d="M196 52 A60 60 0 1 0 236 158 A50 50 0 1 1 196 52Z" fill={C.plum} />
      <Sparkle x={250} y={60} r={11} />
      <Sparkle x={272} y={98} r={7} />
      <Sparkle x={120} y={70} r={8} />
      <Circle cx={236} cy={124} r={3} fill={C.mid} />
      <Circle cx={140} cy={46} r={3} fill={C.mid} />
    </G>
  );
}

function Meds() {
  return (
    <G>
      {/* capsule */}
      <G rotation={-35} origin="160, 112">
        <Rect x={100} y={88} width={120} height={48} rx={24} fill={C.white} stroke={C.plum} strokeWidth={4} />
        <Path d="M160 88 h36 a24 24 0 0 1 0 48 h-36z" fill={C.plum} />
        <Rect x={112} y={98} width={28} height={8} rx={4} fill={C.softer} />
      </G>
      {/* tablet */}
      <Circle cx={244} cy={140} r={30} fill={C.plum} />
      <Circle cx={244} cy={140} r={30} fill="none" stroke={C.deep} strokeWidth={3} />
      <Path d="M222 140 h44" stroke={C.mid} strokeWidth={4} strokeLinecap="round" />
      <Sparkle x={258} y={66} r={9} />
      <Circle cx={110} cy={160} r={4} fill={C.mid} />
    </G>
  );
}

function School() {
  return (
    <G>
      {/* wings */}
      <Rect x={96} y={104} width={60} height={76} fill={C.plum} />
      <Rect x={204} y={104} width={60} height={76} fill={C.plum} />
      <Path d="M90 106 L126 86 L162 106Z" fill={C.deep} />
      <Path d="M198 106 L234 86 L270 106Z" fill={C.deep} />
      {/* centre */}
      <Rect x={146} y={78} width={68} height={102} fill={C.plum} />
      <Path d="M138 82 L180 50 L222 82Z" fill={C.deep} />
      {/* flag */}
      <Rect x={178} y={20} width={4} height={34} fill={C.deep} />
      <Path d="M182 22 h22 l-6 7 l6 7 h-22z" fill={C.plum} />
      {/* windows */}
      {[110, 132, 218, 240].map((x) => [118, 146].map((y) => <Rect key={`${x}-${y}`} x={x} y={y} width={12} height={14} rx={2} fill={C.white} />))}
      {[156, 174, 192].map((x) => <Rect key={x} x={x} y={92} width={11} height={16} rx={2} fill={C.white} />)}
      {/* door */}
      <Path d="M166 180 v-34 a14 14 0 0 1 28 0 v34z" fill={C.white} />
      <Rect x={84} y={178} width={192} height={6} rx={3} fill={C.deep} />
    </G>
  );
}

function Care() {
  return (
    <G>
      {/* hands */}
      <Path d="M100 150 q20 -6 44 10 l36 22 l36 -22 q24 -16 44 -10 l-10 26 q-20 -2 -34 8 l-36 22 l-36 -22 q-14 -10 -34 -8z" fill={C.mid} />
      {/* heart */}
      <Path d="M180 152 C140 126 124 104 124 82 C124 62 140 48 158 48 C168 48 176 54 180 62 C184 54 192 48 202 48 C220 48 236 62 236 82 C236 104 220 126 180 152Z" fill={C.plum} />
      <Path d="M148 74 q4 -12 16 -12" stroke={C.white} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.6} />
      <Sparkle x={262} y={62} r={10} />
      <Sparkle x={100} y={80} r={7} />
    </G>
  );
}

function Development() {
  // stacked learning blocks + a small thought bubble
  return (
    <G>
      <Rect x={120} y={128} width={52} height={52} rx={8} fill={C.plum} />
      <Rect x={178} y={128} width={52} height={52} rx={8} fill={C.mid} />
      <Rect x={149} y={70} width={52} height={52} rx={8} fill={C.deep} />
      <Path d="M138 146h16M146 138v16" stroke={C.white} strokeWidth={5} strokeLinecap="round" />
      <Circle cx={204} cy={154} r={9} fill="none" stroke={C.white} strokeWidth={5} />
      <Path d="M165 108l10-22 10 22M168 101h14" stroke={C.white} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Circle cx={262} cy={70} r={22} fill={C.white} />
      <Circle cx={244} cy={98} r={7} fill={C.white} />
      <Path d="M252 72a6 6 0 0 1 10 0 6 6 0 0 1 10 0c0 7-10 12-10 12s-10-5-10-12z" fill={C.plum} />
      <Sparkle x={100} y={88} r={8} />
    </G>
  );
}

function Syndromes() {
  // brain outline with a brain-wave line
  return (
    <G>
      <Path d="M180 46c-14-10-36-6-42 10-16 0-28 14-24 30-12 8-12 28 2 36-2 16 12 30 28 26 8 14 28 16 36 4z" fill={C.plum} />
      <Path d="M180 46c14-10 36-6 42 10 16 0 28 14 24 30 12 8 12 28-2 36 2 16-12 30-28 26-8 14-28 16-36 4z" fill={C.deep} />
      <Path d="M180 48v104" stroke={C.soft} strokeWidth={3} />
      <Path d="M150 80c8 0 12 6 12 12M206 76c-8 2-10 8-10 14M148 116c8-2 14 2 16 8M212 118c-8-2-14 2-16 8" stroke={C.mid} strokeWidth={4} strokeLinecap="round" fill="none" />
      <Path d="M70 176h50l10-16 12 30 12-40 12 26h44l10-12 10 12h60" stroke={C.plum} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Sparkle x={268} y={60} r={9} />
    </G>
  );
}

function Tests() {
  // monitor with EEG traces + electrode cap dots
  return (
    <G>
      <Rect x={104} y={50} width={152} height={100} rx={12} fill={C.deep} />
      <Rect x={114} y={60} width={132} height={80} rx={6} fill={C.white} />
      <Path d="M122 80h18l6-8 8 16 8-12 6 4h70" stroke={C.plum} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d="M122 100h30l6 10 8-18 8 12h64" stroke={C.mid} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d="M122 122h50l6-6 6 10 6-6h50" stroke={C.plum} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Rect x={170} y={150} width={20} height={18} fill={C.deep} />
      <Rect x={146} y={166} width={68} height={8} rx={4} fill={C.deep} />
      <Sparkle x={274} y={70} r={9} />
      <Circle cx={88} cy={150} r={5} fill={C.mid} />
    </G>
  );
}

function Treatments() {
  // leaf (diet / natural) + medical plus badge
  return (
    <G>
      <Path d="M150 170c-30-40-10-100 70-110 6 70-30 112-70 110z" fill={C.plum} />
      <Path d="M152 168c18-30 38-56 64-100" stroke={C.soft} strokeWidth={4} strokeLinecap="round" fill="none" />
      <Path d="M176 120l-18-6M190 96l-16-8M168 142l-20-2" stroke={C.soft} strokeWidth={3} strokeLinecap="round" />
      <Circle cx={244} cy={142} r={30} fill={C.white} />
      <Circle cx={244} cy={142} r={30} fill="none" stroke={C.deep} strokeWidth={4} />
      <Path d="M244 126v32M228 142h32" stroke={C.deep} strokeWidth={8} strokeLinecap="round" />
      <Sparkle x={112} y={74} r={9} />
    </G>
  );
}

function Ramadan() {
  // crescent moon + hanging lantern
  return (
    <G>
      <Path d="M150 46a54 54 0 1 0 40 92 44 44 0 1 1-40-92z" fill={C.plum} />
      <Path d="M236 30v26" stroke={C.deep} strokeWidth={3} />
      <Path d="M222 60h28l-4-8h-20z" fill={C.deep} />
      <Path d="M220 62h32c4 20 4 50-4 70h-24c-8-20-8-50-4-70z" fill={C.mid} />
      <Path d="M228 70h16c2 16 2 36-2 52h-12c-4-16-4-36-2-52z" fill={C.white} opacity={0.85} />
      <Path d="M224 132h24l-4 10h-16z" fill={C.deep} />
      <Sparkle x={274} y={84} r={8} />
      <Sparkle x={108} y={160} r={7} />
      <Circle cx={196} cy={44} r={3} fill={C.mid} />
    </G>
  );
}

/** Topic thumbnail. Fills its box, cropping the edges if needed. */
export function TopicArt({ kind, height = 92 }: { kind: TopicKind; height?: number }) {
  return (
    <Svg width="100%" height={height} viewBox="0 0 360 210" preserveAspectRatio="xMidYMid slice">
      <Backdrop />
      {kind === 'night' ? <Night /> : kind === 'meds' ? <Meds /> : kind === 'school' ? <School /> : kind === 'development' ? <Development />
        : kind === 'syndromes' ? <Syndromes /> : kind === 'tests' ? <Tests /> : kind === 'treatments' ? <Treatments /> : kind === 'ramadan' ? <Ramadan /> : <Care />}
    </Svg>
  );
}

/** Clipboard with checklist, for the practice-scenarios card. */
export function ClipboardArt({ width = 150, height = 113 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 160 120">
      <Circle cx={112} cy={66} r={48} fill={C.soft} />
      <G rotation={8} origin="90, 62">
        <Rect x={50} y={14} width={78} height={100} rx={10} fill={C.plum} />
        <Rect x={57} y={24} width={64} height={84} rx={6} fill={C.white} />
        <Rect x={72} y={8} width={34} height={14} rx={6} fill={C.deep} />
        <Circle cx={89} cy={8} r={5} fill="none" stroke={C.deep} strokeWidth={3} />
        {[42, 62, 82].map((y) => (
          <G key={y}>
            <Path d={`M64 ${y} l5 5 l9 -10`} stroke={C.plum} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <Rect x={84} y={y - 2} width={30} height={5} rx={2.5} fill={C.mid} />
          </G>
        ))}
      </G>
    </Svg>
  );
}
