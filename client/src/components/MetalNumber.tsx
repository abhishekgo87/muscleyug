import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Text } from 'react-native-svg';
import { font } from '@/lib/theme';

/** Digits that shine like the steel letters of the logo. */
export const MetalNumber = ({ value, size, centered = false, label }: {
  value: string | number;
  size: number;
  centered?: boolean;
  /** What a screen reader says instead of the bare digits. */
  label?: string;
}) => {
  const id = `metal${useId().replace(/\W/g, '')}`;
  const text = String(value);
  const width = text.length * size * 0.72;
  return (
    <View accessible accessibilityLabel={label ?? text}>
      <Svg width={width} height={size * 1.1}>
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0.15" stopColor="#FFFFFF" />
            <Stop offset="0.55" stopColor="#E6E9EF" />
            <Stop offset="1" stopColor="#98A1B0" />
          </LinearGradient>
        </Defs>
        <Text
          x={centered ? width / 2 : 0}
          y={size * 0.88}
          textAnchor={centered ? 'middle' : 'start'}
          fill={`url(#${id})`}
          fontFamily={font.bold}
          fontWeight="700"
          fontSize={size}
        >
          {text}
        </Text>
      </Svg>
    </View>
  );
};
