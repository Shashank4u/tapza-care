import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { Icon } from '@/components/ui/Icon';
import type { Theme } from '@/theme/buildTheme';
import { useTheme, useThemedStyles } from '@/theme/ThemeProvider';

/**
 * Custom success animation (no Lottie): a disc springs in, the tick pops,
 * a ring ripples out and eight sparks burst. `tone` lets the same mark morph
 * into the error state when the server rejects the optimistic booking.
 */
const SIZE = 112;
const SPARKS = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);

export function SuccessMark({ tone }: { tone: 'success' | 'pending' | 'error' }) {
  const theme = useTheme();
  const styles = useThemedStyles(makeStyles);
  const reduced = useReducedMotion();
  const disc = useSharedValue(reduced ? 1 : 0);
  const tick = useSharedValue(reduced ? 1 : 0);
  const ring = useSharedValue(0);
  const burst = useSharedValue(0);

  useEffect(() => {
    if (reduced) return;
    disc.set(withSpring(1, { damping: 12, stiffness: 160 }));
    tick.set(withDelay(180, withSpring(1, { damping: 9, stiffness: 220 })));
    ring.set(withDelay(200, withTiming(1, { duration: 700, easing: Easing.out(Easing.cubic) })));
    burst.set(withDelay(220, withTiming(1, { duration: 650, easing: Easing.out(Easing.quad) })));
  }, [disc, tick, ring, burst, reduced]);

  // Error: shake the mark once.
  const shake = useSharedValue(0);
  useEffect(() => {
    if (tone !== 'error' || reduced) return;
    shake.set(withSequence(withTiming(-10, { duration: 60 }), withTiming(10, { duration: 60 }), withTiming(-6, { duration: 60 }), withTiming(0, { duration: 60 })));
  }, [tone, shake, reduced]);

  const color = tone === 'error' ? theme.colors.danger : theme.colors.success;
  const soft = tone === 'error' ? theme.colors.dangerSoft : theme.colors.successSoft;

  const discStyle = useAnimatedStyle(() => ({ transform: [{ scale: disc.value }, { translateX: shake.value }] }));
  const tickStyle = useAnimatedStyle(() => ({ transform: [{ scale: tick.value }], opacity: tick.value }));
  const ringStyle = useAnimatedStyle(() => ({ transform: [{ scale: 1 + ring.value * 0.7 }], opacity: (1 - ring.value) * 0.6 }));

  return (
    <View style={styles.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View style={[styles.ring, { borderColor: color }, ringStyle]} />
      {tone !== 'error' ? SPARKS.map((angle, i) => <Spark key={i} angle={angle} progress={burst} color={i % 2 ? theme.colors.accent : color} />) : null}
      <Animated.View style={[styles.halo, { backgroundColor: soft }, discStyle]}>
        <View style={[styles.disc, { backgroundColor: color }]}>
          <Animated.View style={tickStyle}>
            <Icon name={tone === 'error' ? 'close' : 'checkmark'} size={56} rawColor={theme.colors.onImage} />
          </Animated.View>
        </View>
      </Animated.View>
    </View>
  );
}

function Spark({ angle, progress, color }: { angle: number; progress: SharedValue<number>; color: string }) {
  const styles = useThemedStyles(makeStyles);
  const style = useAnimatedStyle(() => {
    const d = 40 + progress.value * 46;
    return {
      opacity: progress.value < 0.05 ? 0 : 1 - progress.value,
      transform: [{ translateX: Math.cos(angle) * d }, { translateY: Math.sin(angle) * d }, { scale: 1 - progress.value * 0.5 }],
    };
  });
  return <Animated.View style={[styles.spark, { backgroundColor: color }, style]} />;
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    wrap: { width: SIZE * 2, height: SIZE * 2, alignItems: 'center', justifyContent: 'center' },
    ring: { position: 'absolute', width: SIZE, height: SIZE, borderRadius: SIZE / 2, borderWidth: 3 },
    halo: { width: SIZE + 24, height: SIZE + 24, borderRadius: (SIZE + 24) / 2, alignItems: 'center', justifyContent: 'center' },
    disc: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, alignItems: 'center', justifyContent: 'center' },
    spark: { position: 'absolute', width: 10, height: 10, borderRadius: t.radius.pill },
  });
