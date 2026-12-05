/**
 * The picture at the top of "My world": a flower, car or dinosaur that gets
 * bigger with each stage. Simple shapes drawn in code; swap for illustrations
 * later without changing the screen.
 */
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { colors } from '@/theme';

function Face({ x, y, s = 1 }) {
  return (
    <G>
      <Circle cx={x - 6 * s} cy={y - 2 * s} r={2.6 * s} fill={colors.primaryDark} />
      <Circle cx={x + 6 * s} cy={y - 2 * s} r={2.6 * s} fill={colors.primaryDark} />
      <Path
        d={`M${x - 6 * s} ${y + 5 * s} Q${x} ${y + 11 * s} ${x + 6 * s} ${y + 5 * s}`}
        stroke={colors.primaryDark}
        strokeWidth={2.4 * s}
        fill="none"
        strokeLinecap="round"
      />
    </G>
  );
}

function Flower() {
  return (
    <G>
      <Path d="M100 175 V95" stroke="#4E9C82" strokeWidth={7} strokeLinecap="round" />
      <Path
        d="M100 140 C78 132 70 116 74 104 C92 108 100 122 100 140 Z"
        fill={colors.mint}
        stroke="#4E9C82"
        strokeWidth={3}
      />
      <Path
        d="M100 128 C122 120 130 104 126 92 C108 96 100 110 100 128 Z"
        fill={colors.mint}
        stroke="#4E9C82"
        strokeWidth={3}
      />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <Ellipse key={a} cx={100} cy={62} rx={13} ry={22} fill={colors.lavender} transform={`rotate(${a} 100 82)`} />
      ))}
      <Circle cx={100} cy={82} r={20} fill={colors.star} />
      <Face x={100} y={82} />
      <Path d="M70 172 H130 L124 200 H76 Z" fill={colors.primary} />
      <Rect x={66} y={166} width={68} height={12} rx={5} fill={colors.primaryDark} />
    </G>
  );
}

function Car() {
  return (
    <G>
      <Path
        d="M44 150 Q46 118 72 112 L88 92 Q94 86 104 86 H124 Q136 86 142 96 L156 114 Q170 118 168 150 Z"
        fill={colors.lavender}
        stroke={colors.primary}
        strokeWidth={3}
      />
      <Path d="M94 97 H120 Q128 97 132 104 L140 114 H86 Z" fill={colors.sky} />
      <Circle cx={74} cy={152} r={17} fill={colors.primaryDark} />
      <Circle cx={74} cy={152} r={7} fill={colors.surface} />
      <Circle cx={142} cy={152} r={17} fill={colors.primaryDark} />
      <Circle cx={142} cy={152} r={7} fill={colors.surface} />
      <Circle cx={162} cy={128} r={5} fill={colors.star} />
      <Face x={60} y={130} s={0.8} />
    </G>
  );
}

function Dinosaur() {
  return (
    <G>
      <Path
        d="M40 150 Q36 128 60 132 L78 138 Z"
        fill={colors.mint}
        stroke="#4E9C82"
        strokeWidth={3}
        strokeLinejoin="round"
      />
      <Ellipse cx={104} cy={140} rx={42} ry={28} fill={colors.mint} stroke="#4E9C82" strokeWidth={3} />
      <Path d="M128 128 Q138 92 150 80" stroke="#4E9C82" strokeWidth={22} strokeLinecap="round" fill="none" />
      <Path d="M128 128 Q138 92 150 80" stroke={colors.mint} strokeWidth={16} strokeLinecap="round" fill="none" />
      <Ellipse cx={156} cy={74} rx={22} ry={16} fill={colors.mint} stroke="#4E9C82" strokeWidth={3} />
      <Circle cx={160} cy={70} r={3} fill={colors.primaryDark} />
      <Path
        d="M162 80 Q168 84 174 80"
        stroke={colors.primaryDark}
        strokeWidth={2.4}
        fill="none"
        strokeLinecap="round"
      />
      {[84, 100, 116].map((x) => (
        <Path key={x} d={`M${x - 7} 114 L${x} 102 L${x + 7} 114 Z`} fill={colors.star} />
      ))}
      <Rect x={82} y={160} width={12} height={22} rx={5} fill="#4E9C82" />
      <Rect x={114} y={160} width={12} height={22} rx={5} fill="#4E9C82" />
    </G>
  );
}

const DRAWINGS = { plant: Flower, car: Car, dinosaur: Dinosaur };

export function WorldScene({ theme = 'plant', stage = 3, width = 300, height = 210 }) {
  const Drawing = DRAWINGS[theme] ?? Flower;
  // Grows from 60% at stage 1 to 100% at stage 5, anchored at the bottom.
  const scale = 0.6 + (Math.min(Math.max(stage, 1), 5) - 1) * 0.1;
  return (
    <Svg width={width} height={height} viewBox="0 0 300 210">
      <Rect x={0} y={0} width={300} height={210} fill={colors.sky} />
      <Circle cx={248} cy={46} r={24} fill={colors.star} />
      <G fill={colors.surface}>
        <Circle cx={46} cy={50} r={16} />
        <Circle cx={66} cy={44} r={20} />
        <Circle cx={88} cy={52} r={14} />
      </G>
      <Ellipse cx={150} cy={214} rx={190} ry={36} fill={colors.mint} />
      <G transform={`translate(${150 - 100 * scale} ${202 - 202 * scale}) scale(${scale})`}>
        <Drawing />
      </G>
    </Svg>
  );
}
