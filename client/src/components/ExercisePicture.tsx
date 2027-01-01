import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode, useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Image, StyleSheet, View, ViewStyle } from 'react-native';
import { exerciseIcon } from '@/data/areas';
import { PICTURES } from '@/data/pictures';
import { color, radius } from '@/lib/theme';
import { Icon } from './Icon';

const HOLD_MS = 900;
const FADE_MS = 350;

const Plate = ({ children, style }: { children: ReactNode; style?: ViewStyle }) => (
  <LinearGradient colors={color.picture} start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }} style={[styles.plate, style]}>
    {children}
  </LinearGradient>
);

/** A small still picture for lists, or the icon while an exercise has no picture. */
export const ExerciseThumb = ({ id, width }: { id: string; width: number }) => {
  const picture = PICTURES[id]?.small;
  return (
    <Plate style={{ width, borderRadius: 10 }}>
      {picture ? <Image source={picture} style={styles.image} /> : <Icon name={exerciseIcon(id)} size={width / 2} />}
    </Plate>
  );
};

/** Shows the start and the end of the movement in turn. Give it a key, so a new exercise starts afresh. */
export const ExercisePicture = ({ id, label }: { id: string; label: string }) => {
  const [first, second] = PICTURES[id]?.poses ?? [];
  const [fade] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!second) return;
    const to = (toValue: number) =>
      Animated.timing(fade, { toValue, duration: FADE_MS, delay: HOLD_MS, useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([to(1), to(0)]));
    let gone = false;
    AccessibilityInfo.isReduceMotionEnabled().then((still) => {
      if (!still && !gone) loop.start();
    });
    return () => {
      gone = true;
      loop.stop();
    };
  }, [fade, second]);

  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label}>
      <Plate>
        {first ? (
          <Animated.Image source={first} style={[styles.image, second !== undefined && { opacity: Animated.subtract(1, fade) }]} />
        ) : (
          <Icon name={exerciseIcon(id)} size={110} />
        )}
        {second && <Animated.Image source={second} style={[styles.image, styles.over, { opacity: fade }]} />}
      </Plate>
    </View>
  );
};

const styles = StyleSheet.create({
  plate: { aspectRatio: 1.5, borderRadius: radius, borderWidth: 1, borderColor: color.line, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  over: { position: 'absolute' }
});
