import { useRouter } from "expo-router";
import ArrowLeft from "lucide-react-native/icons/arrow-left";
import type { ReactNode } from "react";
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

// Scrolling page with safe-area padding, neutral background and a header row:
// optional back arrow (left), title, optional trailing element (right).
export function Screen({ title, back, trailing, children }: Props) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.neutral.background.primary }}
      contentContainerStyle={{
        paddingTop: insets.top + spacing.xl,
        // The tab bar below handles the bottom safe area.
        paddingBottom: spacing.xl,
        paddingHorizontal: spacing.lg,
        gap: spacing.md,
      }}
    >
      {(!!back || !!title || !!trailing) && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
            marginBottom: spacing.sm,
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
      {children}
    </ScrollView>
  );
}
