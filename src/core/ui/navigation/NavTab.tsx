import { Pressable } from "react-native";
import type { TabTriggerSlotProps } from "expo-router/ui";
import type { LucideIcon } from "lucide-react-native";
import { colors, spacing } from "../../theme";
import { AppText } from "../components/AppText";

type Props = Omit<TabTriggerSlotProps, "ref"> & {
  label: string;
  icon: LucideIcon;
};

// One item in the bottom tab bar: icon above a small label. Rendered as the
// child of a TabTrigger (asChild), which passes isFocused and press handlers.
// TabTrigger also passes its own `style`; it is dropped so ours applies.
export function NavTab({
  label,
  icon: Icon,
  isFocused,
  style: _ignored,
  ...rest
}: Props) {
  const color = isFocused
    ? colors.neutral.text.primary
    : colors.neutral.icon.muted;

  return (
    <Pressable
      {...rest}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      // Small bounded ripple: a 40dp-radius circle spreading out from the touch point.
      android_ripple={{ color: colors.neutral.ripple.onLight, radius: 70 }}
      style={{
        overflow: "hidden",
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        paddingVertical: spacing.sm,
      }}
    >
      <Icon size={24} color={color} strokeWidth={isFocused ? 2.25 : 1.75} />
      <AppText
        variant="supporting"
        style={{ fontSize: 11, color, fontWeight: isFocused ? "600" : "400" }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}
