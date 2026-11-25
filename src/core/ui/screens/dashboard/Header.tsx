import type { ReactNode } from "react";
import { View, type ViewProps } from "react-native";
import { spacing } from "../../../theme";
import { AppText } from "../../components/AppText";

type Props = ViewProps & {
  /** Large heading, e.g. the user's name or the screen name. */
  title: string;
  /** Small line above the title, e.g. "Good evening,". */
  overline?: string;
  /** Small line below the title, e.g. "Your personal hub". */
  subtitle?: string;
  /** Element on the right, e.g. an avatar, app icon or icon button. */
  trailing?: ReactNode;
};

// Top-of-screen header: text on the left, optional element on the right.
export function Header({ title, overline, subtitle, trailing, style, ...rest }: Props) {
  return (
    <View
      style={[
        {
          flexDirection: "row",
          alignItems: "center",
          gap: spacing.md,
          marginBottom: spacing.sm,
        },
        style,
      ]}
      {...rest}
    >
      <View style={{ flex: 1 }}>
        {!!overline && (
          <AppText tone="secondary" style={{ fontSize: 17 }}>
            {overline}
          </AppText>
        )}
        <AppText variant="screenTitle" style={{ fontWeight: "700" }}>
          {title}
        </AppText>
        {!!subtitle && (
          <AppText variant="supporting" tone="secondary">
            {subtitle}
          </AppText>
        )}
      </View>
      {trailing}
    </View>
  );
}
