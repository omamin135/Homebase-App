import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../core/theme';
import { AppText } from '../../../core/ui/components/AppText';

const theme = moduleTheme('card');

export type Side = 'front' | 'back';

type Props = {
  side: Side;
  onChange: (side: Side) => void;
  /** `light` on the page or a tinted panel; `dark` in the full-screen viewer. */
  tone?: 'light' | 'dark';
};

const SIDES: { side: Side; label: string }[] = [
  { side: 'front', label: 'Front' },
  { side: 'back', label: 'Back' },
];

// Two pill tabs to switch between a card's front and back photo.
export function SideToggle({ side, onChange, tone = 'light' }: Props) {
  const dark = tone === 'dark';
  return (
    <View
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        padding: 3,
        borderRadius: radius.pill,
        backgroundColor: dark ? colors.media.surface : colors.neutral.surface.primary,
        borderWidth: dark ? 0 : 1,
        borderColor: colors.neutral.border.subtle,
      }}
    >
      {SIDES.map((s) => {
        const selected = s.side === side;
        return (
          <Pressable
            key={s.side}
            onPress={() => onChange(s.side)}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            android_ripple={{ color: dark ? colors.neutral.ripple.onDark : colors.neutral.ripple.onLight }}
            style={{
              minHeight: 32,
              paddingHorizontal: spacing.lg,
              borderRadius: radius.pill,
              overflow: 'hidden',
              justifyContent: 'center',
              backgroundColor: selected ? (dark ? colors.media.text.primary : theme.container) : 'transparent',
            }}
          >
            <AppText
              variant="supporting"
              style={{
                fontWeight: selected ? '600' : '500',
                color: dark
                  ? selected
                    ? colors.media.background
                    : colors.media.text.secondary
                  : selected
                    ? colors.neutral.text.primary
                    : colors.neutral.text.secondary,
              }}
            >
              {s.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
