import type { LucideIcon } from 'lucide-react-native';
import Globe from 'lucide-react-native/icons/globe';
import Mail from 'lucide-react-native/icons/mail';
import MapPin from 'lucide-react-native/icons/map-pin';
import MessageSquare from 'lucide-react-native/icons/message-square';
import Phone from 'lucide-react-native/icons/phone';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import type { ContactAction } from '../../types';

const theme = moduleTheme('card');

export const ACTION_UI: Record<ContactAction['kind'], { label: string; icon: LucideIcon }> = {
  call: { label: 'Call', icon: Phone },
  text: { label: 'Text', icon: MessageSquare },
  email: { label: 'Email', icon: Mail },
  website: { label: 'Website', icon: Globe },
  map: { label: 'Map', icon: MapPin },
};

type Props = { actions: ContactAction[]; onOpen: (url: string) => void };

// One-tap Call / Email / Website / Map buttons: round wells in the module tint.
export function QuickActions({ actions, onOpen }: Props) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {actions.map((action) => {
        const { label, icon: Icon } = ACTION_UI[action.kind];
        return (
          <Pressable
            key={action.kind}
            onPress={() => onOpen(action.url)}
            accessibilityRole="button"
            accessibilityLabel={label}
            android_ripple={{ color: colors.neutral.ripple.onLight }}
            style={{
              flex: 1,
              alignItems: 'center',
              gap: spacing.xs + 2,
              paddingVertical: spacing.sm,
              borderRadius: radius.md,
              overflow: 'hidden',
            }}
          >
            <View
              style={{
                width: 52,
                height: 52,
                borderRadius: radius.pill,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: theme.container,
              }}
            >
              <Icon size={22} color={theme.primary} strokeWidth={1.75} />
            </View>
            <AppText variant="supporting" style={{ fontSize: 12, fontWeight: '500' }}>
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
