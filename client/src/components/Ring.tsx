import { ReactNode, useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Stop } from 'react-native-svg';

const BOX = 340;
const RADIUS = 152;
const GLOW_WIDTHS = [34, 29, 24, 19];

const Arc = ({ progress, width, stroke, opacity, radius = RADIUS }: {
  progress: number;
  width: number;
  stroke: string;
  opacity: number;
  radius?: number;
}) => {
  const length = 2 * Math.PI * radius;
  return (
    <Circle
      cx={BOX / 2}
      cy={BOX / 2}
      r={radius}
      fill="none"
      stroke={stroke}
      strokeWidth={width}
      strokeOpacity={opacity}
      strokeLinecap="round"
      strokeDasharray={[length, length]}
      strokeDashoffset={length * (1 - progress)}
    />
  );
};

/** MuscleYug's glowing ring. `progress` fills it and `light` makes it shine, both from 0 to 1. */
export const Ring = ({ size, progress, light = 1, children }: {
  size: number;
  progress: number;
  light?: number;
  children?: ReactNode;
}) => {
  // In a browser gradient ids are shared by the whole page, so each ring needs its own.
  const id = `ring${useId().replace(/\W/g, '')}`;
  return (
    <View style={[styles.box, { width: size, height: size }]}>
      <Svg style={StyleSheet.absoluteFill} width={size} height={size} viewBox={`0 0 ${BOX} ${BOX}`}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#1D4FD8" />
            <Stop offset="0.5" stopColor="#3B82F6" />
            <Stop offset="1" stopColor="#9CC5FF" />
          </LinearGradient>
        </Defs>
        <Circle cx={BOX / 2} cy={BOX / 2} r={RADIUS} fill="none" stroke="#1B3158" strokeWidth={12} />
        {progress > 0.004 && (
          <G transform={`rotate(-90 ${BOX / 2} ${BOX / 2})`}>
            {GLOW_WIDTHS.map((width) => (
              <Arc key={width} progress={progress} width={width} stroke="#4C93FF" opacity={0.02 + 0.15 * light} />
            ))}
            <Arc progress={progress} width={13} stroke={`url(#${id})`} opacity={0.55 + 0.45 * light} />
            <Arc progress={progress} width={3} stroke="#F2F8FF" opacity={0.1 + 0.85 * light} radius={RADIUS + 2.5} />
          </G>
        )}
      </Svg>
      {children}
    </View>
  );
};

/** What fits inside the ring, as a share of its size. */
export const RING_INSIDE = 294 / BOX;

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center' }
});
