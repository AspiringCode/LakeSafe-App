import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { C } from '../theme';

const shapes = {
  watch: <>
    <Path d="M2 12s3.6-5.5 10-5.5S22 12 22 12s-3.6 5.5-10 5.5S2 12 2 12Z" />
    <Circle cx={12} cy={12} r={2.6} />
  </>,
  wear: <>
    <Path d="M8 3H6L3 8v12h18V8l-3-5h-2l-4 5-4-5ZM12 8v12M3 12h18M3 16h18" />
    <Rect x={10.5} y={10.6} width={3} height={2.8} rx={0.5} fill={C.white} />
    <Rect x={10.5} y={14.6} width={3} height={2.8} rx={0.5} fill={C.white} />
  </>,
  know: <Path d="M12 2v4m-3 5 2-5h2l2 5 1 4H8l1-4ZM2 17c2.5 0 2.5-1.4 5-1.4s2.5 1.4 5 1.4 2.5-1.4 5-1.4 2.5 1.4 5 1.4M3 21c2.4 0 2.4-1.4 4.6-1.4 2.2 0 2.2 1.4 4.4 1.4s2.2-1.4 4.4-1.4c2.2 0 2.2 1.4 4.6 1.4" />,
  ready: <>
    <Circle cx={12} cy={12} r={9} />
    <Circle cx={12} cy={12} r={4} />
    <Path d="m5.7 5.7 3.5 3.5m5.6 5.6 3.5 3.5m0-12.6-3.5 3.5m-5.6 5.6-3.5 3.5" />
  </>,
};

export default function LessonIcon({ id }) {
  return (
    <Svg width={25} height={25} viewBox="0 0 24 24" fill="none" stroke={C.dark} strokeWidth={1.65} strokeLinecap="round" strokeLinejoin="round" accessible={false}>
      {shapes[id]}
    </Svg>
  );
}
