import Check from 'lucide-react-native/icons/check';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { BottomSheet } from '../../../../core/ui/components/BottomSheet';
import type { ContactKind } from '../../types';

const theme = moduleTheme('card');

type Props = {
  visible: boolean;
  kinds: ContactKind[];
  selectedKindId: string | null;
  onSelect: (kindId: string) => void;
  onClose: () => void;
};

// Picks what a contact row is: Mobile, Work phone, Email, Website, ...
export function KindSheet({ visible, kinds, selectedKindId, onSelect, onClose }: Props) {
  return (
    <BottomSheet visible={visible} title="Type" onClose={onClose}>
      <View style={{ gap: spacing.sm }}>
        {kinds.map((kind) => {
          const selected = kind.id === selectedKindId;
          return (
            <Pressable
              key={kind.id}
              onPress={() => onSelect(kind.id)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              android_ripple={{ color: colors.neutral.ripple.onLight }}
              style={{
                minHeight: 48,
                overflow: 'hidden',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingHorizontal: spacing.lg,
                borderRadius: radius.md,
                borderWidth: selected ? 2 : 1,
                borderColor: selected ? theme.primary : colors.neutral.border.subtle,
                backgroundColor: selected ? theme.container : colors.neutral.surface.primary,
              }}
            >
              <AppText>{kind.name}</AppText>
              {!!selected && <Check size={20} color={theme.primary} strokeWidth={2} />}
            </Pressable>
          );
        })}
      </View>
    </BottomSheet>
  );
}
