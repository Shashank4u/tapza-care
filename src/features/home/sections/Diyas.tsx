import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';

/**
 * Hand-drawn diyas (oil lamps) built from views — no image download, no
 * Lottie dependency. Each flame flickers on its own phase on the UI thread.
 */
const LAMPS = [
  { right: 24, bottom: 128, size: 1 },
  { right: 78, bottom: 150, size: 0.75 },
  { right: 128, bottom: 136, size: 0.6 },
];

export function Diyas() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {LAMPS.map((l, i) => (
        <Diya key={i} index={i} {...l} />
      ))}
    </View>
  );
}

function Diya({ right, bottom, size, index }: { right: number; bottom: number; size: number; index: number }) {
  const styles = useThemedStyles(makeStyles);
  const reduced = useReducedMotion();
  const flicker = useSharedValue(1);
  useEffect(() => {
    if (reduced) return;
    flicker.set(
      withDelay(index * 180, withRepeat(withTiming(0.82, { duration: 420 + index * 90, easing: Easing.inOut(Easing.sin) }), -1, true)),
    );
  }, [flicker, index, reduced]);
  const flame = useAnimatedStyle(() => ({ transform: [{ scaleY: flicker.value }, { scaleX: 0.9 + (1 - flicker.value) }] }));
  const glow = useAnimatedStyle(() => ({ opacity: 0.35 + (flicker.value - 0.82) * 2 }));

  return (
    <View style={{ position: 'absolute', right, bottom, transform: [{ scale: size }] }}>
      <Animated.View style={[styles.glow, glow]} />
      <Animated.View style={[styles.flame, flame]} />
      <View style={styles.bowl} />
    </View>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    glow: {
      position: 'absolute',
      width: 64,
      height: 64,
      borderRadius: 32,
      left: -14,
      top: -26,
      backgroundColor: t.colors.accent,
    },
    flame: {
      width: 16,
      height: 26,
      marginLeft: 10,
      borderTopLeftRadius: 8,
      borderTopRightRadius: 8,
      borderBottomLeftRadius: 8,
      borderBottomRightRadius: 8,
      backgroundColor: t.colors.accentSoft,
      transformOrigin: 'bottom',
    },
    bowl: {
      width: 36,
      height: 14,
      borderBottomLeftRadius: 18,
      borderBottomRightRadius: 18,
      backgroundColor: t.colors.accent,
    },
  });
