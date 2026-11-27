import { useRouter } from "expo-router";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import { useState, type ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius, spacing } from "../../theme";
import { AppText } from "./AppText";

type Props = {
  title?: string;
  back?: boolean;
  /** Element at the right end of the header row (e.g. a module icon) */
  trailing?: ReactNode;
  children: ReactNode;
};

// Page with a header row pinned to the top (optional back arrow, title,
// optional trailing element) and the content scrolling underneath it.
export function Screen({ title, back, trailing, children }: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  // A divider appears under the pinned header once content scrolls beneath it.
  const [scrolled, setScrolled] = useState(false);
  const hasHeader = !!back || !!title || !!trailing;

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.neutral.background.primary }}>
      {!!hasHeader && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
            paddingTop: insets.top + spacing.xl,
            paddingBottom: spacing.sm,
            paddingHorizontal: spacing.lg,
            backgroundColor: colors.neutral.background.primary,
            borderBottomWidth: 1,
            borderBottomColor: scrolled ? colors.neutral.border.subtle : "transparent",
          }}
        >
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
      )}
      <ScrollView
        // Taps on buttons and list items work while the keyboard is open
        // (e.g. picking a suggestion under a text field) instead of only closing it.
        keyboardShouldPersistTaps="handled"
        onScroll={(e) => {
          const next = e.nativeEvent.contentOffset.y > 0;
          if (next !== scrolled) setScrolled(next);
        }}
        scrollEventThrottle={16}
        style={{ flex: 1 }}
        contentContainerStyle={{
          // With a header, keep the same spacing to the first item as before
          // it was pinned; without one, the content handles the safe area.
          paddingTop: hasHeader ? spacing.md : insets.top + spacing.xl,
          // The tab bar below handles the bottom safe area.
          paddingBottom: spacing.xl,
          paddingHorizontal: spacing.lg,
          gap: spacing.md,
        }}
      >
        {children}
      </ScrollView>
    </View>
  );
}
