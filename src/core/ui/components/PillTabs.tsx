import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { colors, radius, spacing } from '../../theme';
import { AppText } from './AppText';

const SLIDE_MS = 220;
const TRACK_PADDING = 3;

type Props<T extends string> = {
  /** `detail` is a short lighter text after the label, such as a count. */
  tabs: readonly { value: T; label: string; detail?: string }[];
  value: T;
  onChange: (value: T) => void;
  /** Fill the width with equal 40dp tabs, for switching the whole page. */
  stretch?: boolean;
};

// Pill tabs on a grey track. A white pill marks the selected one and slides to
// the tab that is tapped.
export function PillTabs<T extends string>({ tabs, value, onChange, stretch }: Props<T>) {
  const [layouts, setLayouts] = useState<Record<string, { x: number; width: number }>>({});
  const [left] = useState(() => new Animated.Value(0));
  const [width] = useState(() => new Animated.Value(0));
  const placed = useRef(false);

  const target = layouts[value];
  const targetX = target?.x;
  const targetWidth = target?.width;

  useEffect(() => {
    if (targetX === undefined || targetWidth === undefined) return;
    // The first time, the pill starts under the selected tab without sliding in.
    if (!placed.current) {
      placed.current = true;
      left.setValue(targetX);
      width.setValue(targetWidth);
      return;
    }
    // Width can't use the native driver, and tabs can have different widths.
    const config = { duration: SLIDE_MS, easing: Easing.out(Easing.cubic), useNativeDriver: false };
    const slide = Animated.parallel([
      Animated.timing(left, { toValue: targetX, ...config }),
      Animated.timing(width, { toValue: targetWidth, ...config }),
    ]);
    slide.start();
    return () => slide.stop();
  }, [targetX, targetWidth, left, width]);

  return (
    <View
      accessibilityRole="tablist"
      style={{ flexDirection: 'row', padding: TRACK_PADDING, borderRadius: radius.pill, backgroundColor: colors.neutral.background.secondary }}
    >
      {!!target && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: TRACK_PADDING,
            bottom: TRACK_PADDING,
            left,
            width,
            borderRadius: radius.pill,
            backgroundColor: colors.neutral.surface.primary,
          }}
        />
      )}
      {tabs.map((tab) => {
        const selected = tab.value === value;
        return (
          <Pressable
            key={tab.value}
            onPress={() => onChange(tab.value)}
            onLayout={({ nativeEvent: { layout } }) =>
              setLayouts((current) => ({ ...current, [tab.value]: { x: layout.x, width: layout.width } }))
            }
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            android_ripple={{ color: colors.neutral.ripple.onLight }}
            style={{
              height: stretch ? 40 : 32,
              ...(stretch && { flex: 1 }),
              paddingHorizontal: spacing.md,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: radius.pill,
              overflow: 'hidden',
              // Until the tabs are measured, the selected one draws its own pill.
              backgroundColor: selected && !target ? colors.neutral.surface.primary : 'transparent',
            }}
          >
            <AppText
              variant="supporting"
              tone={selected ? 'primary' : 'secondary'}
              numberOfLines={1}
              style={{ fontWeight: selected ? '600' : '500' }}
            >
              {tab.label}
              {!!tab.detail && (
                <AppText variant="supporting" tone="secondary">
                  {' '}
                  {tab.detail}
                </AppText>
              )}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
