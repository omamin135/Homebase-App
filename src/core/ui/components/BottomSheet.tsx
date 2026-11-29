import X from 'lucide-react-native/icons/x';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '../../theme';
import { AppText } from './AppText';

// Swipe-to-dismiss thresholds: pixels dragged down, or downward speed in px/ms.
const DISMISS_DISTANCE = 80;
const DISMISS_VELOCITY = 0.8;
// The backdrop is fully faded after dragging the sheet down this far.
const FADE_DISTANCE = 300;

type Props = {
  visible: boolean;
  /** Heading in the sheet's header row. */
  title: string;
  /** Called on the close button, a backdrop tap, a swipe down or Android back. */
  onClose: () => void;
  children: ReactNode;
};

/**
 * Sheet that slides up from the bottom over a dimmed backdrop: grey handle,
 * header row with the title and a close button, then `children`. Swipe it down,
 * tap the backdrop or press the close button to dismiss. The parent owns
 * `visible`: set it false in `onClose`.
 */
export function BottomSheet({ visible, title, onClose, children }: Props) {
  const insets = useSafeAreaInsets();

  // `progress` (0 hidden, 1 open) drives the slide and the backdrop; `drag` is
  // how far the finger has pulled the sheet down. The animated nodes built from
  // them are created once and never rebuilt: replacing them while a native
  // animation runs leaves the sheet ignoring the drag.
  const [anim] = useState(() => {
    const progress = new Animated.Value(0);
    const drag = new Animated.Value(0);
    const offscreen = Dimensions.get('window').height;
    return {
      progress,
      drag,
      translateY: Animated.add(
        progress.interpolate({ inputRange: [0, 1], outputRange: [offscreen, 0] }),
        drag,
      ),
      // The backdrop fades as the sheet is dragged down.
      scrimOpacity: Animated.multiply(
        progress,
        drag.interpolate({ inputRange: [0, FADE_DISTANCE], outputRange: [1, 0], extrapolate: 'clamp' }),
      ),
    };
  });
  const { progress, drag, translateY, scrimOpacity } = anim;

  // The sheet slides up while the backdrop fades in, and reverses on close.
  // The modal stays mounted until the closing animation has finished.
  const [mounted, setMounted] = useState(visible);
  if (visible && !mounted) setMounted(true);

  // Swipe down to dismiss: the sheet follows the finger; a drag past
  // DISMISS_DISTANCE or a quick flick closes it, anything less springs back.
  // Works whether the drag starts on the handle, the header or a button.
  // The gesture handler is not rebuilt for every new onClose, so it can't hold
  // the latest one. It bumps this counter instead, and the effect below calls onClose.
  const [dismissCount, setDismissCount] = useState(0);
  const handledDismissCount = useRef(0);
  useEffect(() => {
    if (dismissCount !== handledDismissCount.current) {
      handledDismissCount.current = dismissCount;
      onClose();
    }
  }, [dismissCount, onClose]);
  // A downward drag only closes the sheet when its content is scrolled to the
  // top; otherwise it scrolls the content back up.
  // The gesture handler is rebuilt when this changes (between gestures, while
  // scrolling); the animated values it drives stay the same.
  const [contentAtTop, setContentAtTop] = useState(true);
  const panResponder = useMemo(() => {
    const isDownSwipe = (dx: number, dy: number) =>
      contentAtTop && dy > 6 && Math.abs(dy) > Math.abs(dx);
    const springBack = () =>
      Animated.spring(drag, { toValue: 0, bounciness: 0, useNativeDriver: true }).start();
    return PanResponder.create({
      // A touch that starts on the sheet itself (handle, header, gaps) is ours
      // from the start; buttons inside still win taps, since the innermost
      // touchable gets the first claim.
      onStartShouldSetPanResponder: () => true,
      // A drag that starts on a button is taken over once it moves down.
      onMoveShouldSetPanResponder: (_, g) => isDownSwipe(g.dx, g.dy),
      onMoveShouldSetPanResponderCapture: (_, g) => isDownSwipe(g.dx, g.dy),
      onPanResponderMove: (_, g) => drag.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => {
        if (g.dy > DISMISS_DISTANCE || g.vy > DISMISS_VELOCITY) setDismissCount((n) => n + 1);
        else springBack();
      },
      onPanResponderTerminate: springBack,
    });
  }, [contentAtTop, drag]);

  useEffect(() => {
    if (visible) {
      drag.setValue(0);
      Animated.timing(progress, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else if (mounted) {
      Animated.timing(progress, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
  }, [visible, mounted, progress, drag]);

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      {/* Lifts the sheet above the keyboard. A sheet taller than the space left
          shrinks and its content scrolls, so the top never goes off screen. */}
      <KeyboardAvoidingView
        behavior="padding"
        style={{ flex: 1, justifyContent: 'flex-end', paddingTop: insets.top + spacing.xl }}
      >
        <Animated.View
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: scrimOpacity }}
        >
          <Pressable
            onPress={onClose}
            accessibilityLabel={`Close ${title.toLowerCase()}`}
            style={{ flex: 1, backgroundColor: colors.neutral.scrim }}
          />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          {...panResponder.panHandlers}
          style={{
            transform: [{ translateY }],
            backgroundColor: colors.neutral.surface.primary,
            borderTopLeftRadius: radius.card,
            borderTopRightRadius: radius.card,
            paddingTop: spacing.md,
            paddingHorizontal: spacing.lg,
            gap: spacing.lg,
            // Shrinks to the space above the keyboard; the content then scrolls.
            flexShrink: 1,
          }}
        >
          <View
            style={{
              alignSelf: 'center',
              width: 40,
              height: 4,
              borderRadius: radius.pill,
              backgroundColor: colors.neutral.background.tertiary,
            }}
          />

          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <AppText variant="sectionHeading">{title}</AppText>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              android_ripple={{ color: colors.neutral.ripple.onLight }}
              style={{
                width: 44,
                height: 44,
                marginRight: -10,
                borderRadius: radius.pill,
                overflow: 'hidden',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={22} color={colors.neutral.text.primary} strokeWidth={1.75} />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            onScroll={(e) => {
              const atTop = e.nativeEvent.contentOffset.y <= 0;
              if (atTop !== contentAtTop) setContentAtTop(atTop);
            }}
            scrollEventThrottle={16}
            style={{ flexShrink: 1 }}
            contentContainerStyle={{ gap: spacing.lg, paddingBottom: insets.bottom + spacing.xl }}
          >
            {children}
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
