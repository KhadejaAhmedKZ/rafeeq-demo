/**
 * Rafeeq's smiling star companion, drawn in code so it stays sharp at any size.
 *
 *   <StarBuddy size={120} />
 *   <StarBuddy size={64} mood="calm" />   // closed eyes, for breathing screens
 *
 * When the team has final character artwork, replace the drawing here and
 * every screen updates.
 */
import Svg, { Circle, Path } from 'react-native-svg';

import { colors } from '@/theme';

function starPoints(cx, cy, outer, inner) {
  const pts = [];
  for (let i = 0; i < 10; i += 1) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}

const STAR = starPoints(50, 54, 44, 21);

export function StarBuddy({ size = 96, mood = 'happy', color = colors.star, accessibilityLabel = 'Rafeeq' }) {
  const face = colors.primaryDark;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessibilityLabel={accessibilityLabel} role="img">
      <Path d={STAR} fill={color} stroke={color} strokeWidth={9} strokeLinejoin="round" />
      {mood === 'calm' ? (
        <>
          <Path d="M36 52 Q40 56 44 52" stroke={face} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Path d="M56 52 Q60 56 64 52" stroke={face} strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <Circle cx={40} cy={52} r={3.6} fill={face} />
          <Circle cx={60} cy={52} r={3.6} fill={face} />
        </>
      )}
      <Path d="M41 62 Q50 70 59 62" stroke={face} strokeWidth={3.4} fill="none" strokeLinecap="round" />
      <Circle cx={33} cy={60} r={4} fill="#F28C6B" opacity={0.35} />
      <Circle cx={67} cy={60} r={4} fill="#F28C6B" opacity={0.35} />
    </Svg>
  );
}
