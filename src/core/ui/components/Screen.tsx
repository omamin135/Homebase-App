import { useRouter } from "expo-router";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import { useState, type ReactNode } from "react";
import { Animated, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius, spacing } from "../../theme";
import { AppText } from "./AppText";

/** Height of the `hero` area, measured from the top of the screen. */
export const HERO_HEIGHT = 260;

type Props = {
  title?: string;
  back?: boolean;
  /** Element at the right end of the header row (e.g. a module icon) */
  trailing?: ReactNode;
  /**
   * Full-bleed area across the top of the screen (HERO_HEIGHT tall) behind the
   * pinned header, such as a detail screen's photo header. It fades out as the
   * content scrolls over it.
   */
  hero?: ReactNode;
  /** Pinned under the header row, e.g. a search field that stays while the list scrolls. */
  subheader?: ReactNode;
  children: ReactNode;
};

// Page with a header row pinned to the top (optional back arrow, title,
// optional trailing element) and the content scrolling underneath it.
export function Screen({ title, back, trailing, hero, subheader, children }: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const hasHero = hero !== undefined;
  const hasHeader = !!back || !!title || !!trailing;

  // Measured, so the hero can finish fading exactly when the first item
  // reaches its resting place under the header.
  const [headerHeight, setHeaderHeight] = useState(0);
  const fadeEnd = Math.max(1, HERO_HEIGHT - headerHeight);
  const [scrollY] = useState(() => new Animated.Value(0));
  const heroOpacity = scrollY.interpolate({
    inputRange: [0, fadeEnd],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });

  // Content is under the header: show the divider (and, over a hero, the fill).
  const [covered, setCovered] = useState(false);
  const coverAt = hasHero ? fadeEnd : 1;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  const header = !!hasHeader && (
    <View
      onLayout={(e) => setHeaderHeight(e.nativeEvent.layout.height)}
      style={{
        gap: spacing.md,
        paddingTop: insets.top + spacing.xl,
        paddingBottom: subheader === undefined ? spacing.sm : spacing.md,
        paddingHorizontal: spacing.lg,
        // Over a hero the header has no fill while any of it shows (a partly
        // filled bar over a photo looks like a band). Once it has faded the
        // fill matches the page, so the change is invisible.
        backgroundColor:
          hasHero && !covered ? "transparent" : colors.neutral.background.primary,
        borderBottomWidth: 1,
        borderBottomColor: covered ? colors.neutral.border.subtle : "transparent",
        ...(hasHero && { position: "absolute", top: 0, left: 0, right: 0 }),
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
        {!!back && (
          <Pressable
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            android_ripple={{ color: colors.neutral.ripple.onLight }}
            style={{
              width: 40,
              height: 40,
              borderRadius: radius.pill,
              overflow: "hidden",
              alignItems: "center",
              justifyContent: "center",
              // Pull the arrow's left edge into line with the content below.
              marginLeft: -spacing.sm,
            }}
          >
            <ArrowLeft size={24} color={colors.neutral.text.primary} strokeWidth={1.75} />
          </Pressable>
        )}
        <View style={{ flex: 1 }}>
          {!!title && <AppText variant="screenTitle">{title}</AppText>}
        </View>
        {trailing}
      </View>
      {subheader}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.neutral.background.primary }}>
      {!!hasHero && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: HERO_HEIGHT,
            opacity: heroOpacity,
          }}
        >
          {hero}
        </Animated.View>
      )}
      {!hasHero && header}
      <Animated.ScrollView
        // Taps on buttons and list items work while the keyboard is open
        // (e.g. picking a suggestion under a text field) instead of only closing it.
        keyboardShouldPersistTaps="handled"
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: true,
          listener: (e: { nativeEvent: { contentOffset: { y: number } } }) => {
            const next = e.nativeEvent.contentOffset.y >= coverAt;
            if (next !== covered) setCovered(next);
          },
        })}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
        contentContainerStyle={{
          // With a hero, content starts just below it. With a header, keep the
          // same spacing to the first item as before it was pinned; without
          // one, the content handles the safe area.
          paddingTop: hasHero
            ? HERO_HEIGHT + spacing.md
            : hasHeader
              ? spacing.md
              : insets.top + spacing.xl,
          // The tab bar below handles the bottom safe area.
          paddingBottom: spacing.xl,
          paddingHorizontal: spacing.lg,
          gap: spacing.md,
        }}
      >
        {children}
      </Animated.ScrollView>
      {!!hasHero && header}
    </View>
  );
}
