import { useEffect, useState, type ReactNode } from 'react';
import { BackHandler, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import type { Theme } from '@/theme/buildTheme';
import { useThemedStyles } from '@/theme/ThemeProvider';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  /** Draggable area (grabber + title). */
  header: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  accessibilityLabel?: string;
}

const DISMISS_DISTANCE = 120;
const DISMISS_VELOCITY = 900;
const SPRING = { damping: 22, stiffness: 220, mass: 0.9 };

/**
 * Lightweight gesture-driven sheet. Drag the header down to dismiss (distance
 * or flick velocity); dragging up rubber-bands. Everything runs on the UI thread;
 * only the final "close" hops to JS.
 */
export function BottomSheet({ visible, onClose, header, children, footer, accessibilityLabel }: BottomSheetProps) {
  const styles = useThemedStyles(makeStyles);
  const { height: screenH } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const translateY = useSharedValue(screenH);
  // Mount as soon as we become visible (derived state, set during render);
  // unmount only after the closing animation has finished.
  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (visible) {
      translateY.set(withSpring(0, SPRING));
    } else {
      translateY.set(withTiming(screenH, { duration: 220 }, (done) => {
        if (done) scheduleOnRN(setMounted, false);
      }));
    }
  }, [visible, screenH, translateY]);

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

  const pan = usePanGesture({
    activeOffsetY: [-8, 8],
    onUpdate: (e) => {
      'worklet';
      // Resist upward drag (rubber band), follow downward drag 1:1.
      translateY.set(e.translationY < 0 ? e.translationY / 6 : e.translationY);
    },
    onDeactivate: (e) => {
      'worklet';
      if (e.translationY > DISMISS_DISTANCE || e.velocityY > DISMISS_VELOCITY) {
        scheduleOnRN(onClose);
      } else {
        translateY.set(withSpring(0, SPRING));
      }
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.value }] }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateY.value, [0, screenH * 0.6], [1, 0], Extrapolation.CLAMP),
  }));

  if (!mounted) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={visible ? 'auto' : 'none'}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" accessibilityRole="button" />
      </Animated.View>
      <Animated.View
        style={[styles.sheet, { maxHeight: screenH * 0.86, paddingBottom: Math.max(insets.bottom, 12) }, sheetStyle]}
        accessibilityViewIsModal
        accessibilityLabel={accessibilityLabel}
      >
        <GestureDetector gesture={pan}>
          <View style={styles.header}>
            <View style={styles.grabber} />
            {header}
          </View>
        </GestureDetector>
        <View style={styles.body}>{children}</View>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </Animated.View>
    </View>
  );
}

const makeStyles = (t: Theme) =>
  StyleSheet.create({
    backdrop: { backgroundColor: t.colors.scrim },
    sheet: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: t.colors.surface,
      borderTopLeftRadius: t.radius.xl,
      borderTopRightRadius: t.radius.xl,
      shadowColor: t.colors.shadow,
      shadowOpacity: 0.18,
      shadowRadius: 24,
      shadowOffset: { width: 0, height: -6 },
      elevation: 24,
    },
    header: { paddingTop: t.spacing.sm, paddingHorizontal: t.spacing.xl, paddingBottom: t.spacing.md },
    grabber: {
      alignSelf: 'center',
      width: 44,
      height: 5,
      borderRadius: t.radius.pill,
      backgroundColor: t.colors.border,
      marginBottom: t.spacing.md,
    },
    body: { flexShrink: 1 },
    footer: {
      paddingHorizontal: t.spacing.xl,
      paddingTop: t.spacing.md,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: t.colors.divider,
    },
  });
