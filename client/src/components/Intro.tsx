import { Image as AnimatedImage } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';
import { color, font } from '@/lib/theme';
import { Ring, RING_INSIDE } from './Ring';

// intro-man.webp holds its first picture for START and then plays for LOADING, in step with the ring.
const START = 150;
const LOADING = 2600;
const LINE_IN = 300;
const FADE_OUT = 3450;
const END = 3700;
/** The animation is skipped when its picture takes longer than this to load. */
const LOAD_LIMIT = 2500;

const RING = 340;

const part = (value: number): number => Math.max(0, Math.min(1, value));

/** The opening animation: a thin man becomes muscular while the ring around him fills. A tap skips it. */
export const Intro = ({ onDone }: { onDone: () => void }) => {
  const { width, height } = useWindowDimensions();
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!playing) {
      const timer = setTimeout(onDone, LOAD_LIMIT);
      return () => clearTimeout(timer);
    }
    SplashScreen.hideAsync();
    let request = 0;
    let startedAt: number | null = null;
    const tick = (now: number) => {
      startedAt ??= now;
      if (now - startedAt >= END) return onDone();
      setElapsed(now - startedAt);
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [playing, onDone]);

  const time = part((elapsed - START) / LOADING);
  const progress = time < 0.5 ? 2 * time * time : 1 - (2 - 2 * time) ** 2 / 2;
  // The ring starts dim and gets brighter as it fills.
  const light = progress ** 1.6;
  const line = part((elapsed - START - LOADING) / LINE_IN);
  const scale = Math.min(width / 360, height / 640, 1.4);

  return (
    <Pressable
      accessibilityLabel="MuscleYug"
      onPress={onDone}
      style={[styles.screen, { opacity: 1 - part((elapsed - FADE_OUT) / (END - FADE_OUT)) }]}
    >
      <Svg style={StyleSheet.absoluteFill} width={width} height={height} opacity={0.22 + 0.7 * light}>
        <Defs>
          <RadialGradient id="introLight" gradientUnits="userSpaceOnUse" cx={width / 2} cy={height / 2} r={300 * scale}>
            <Stop offset="0" stopColor="#1C5BE0" />
            <Stop offset="0.5" stopColor="#0E2F78" />
            <Stop offset="1" stopColor={color.background} />
          </RadialGradient>
        </Defs>
        <Rect width={width} height={height} fill="url(#introLight)" />
      </Svg>
      <View style={[styles.content, { transform: [{ scale }] }]}>
        <Image source={require('../../assets/intro-title.png')} style={styles.title} />
        <View style={styles.ring}>
          <Ring size={RING} progress={progress} light={light}>
            <AnimatedImage
              source={require('../../assets/intro-man.webp')}
              style={styles.man}
              onLoad={() => setPlaying(true)}
              onError={onDone}
            />
          </Ring>
        </View>
        <Text style={styles.percent}>{Math.round(progress * 100)}%</Text>
        <Text style={[styles.line, { opacity: line, transform: [{ translateY: 10 * (1 - line) }] }]}>
          Your Era Starts Now
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  screen: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: color.background
  },
  content: { width: 360, alignItems: 'center' },
  title: { width: 360, height: 96 },
  ring: { marginTop: 24 },
  man: { width: RING * RING_INSIDE, height: RING * RING_INSIDE },
  percent: { marginTop: 12, color: color.text, fontFamily: font.bold, fontSize: 26 },
  line: { marginTop: 12, color: color.heroText, fontFamily: font.medium, fontSize: 18, letterSpacing: 0.6 }
});
