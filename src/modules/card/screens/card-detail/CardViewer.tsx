import X from 'lucide-react-native/icons/x';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { SideToggle, type Side } from '../../components/SideToggle';
import { useCardImageUri } from '../../hooks/useCardImageUri';
import { ZoomablePhoto } from './ZoomablePhoto';

type Props = {
  visible: boolean;
  name: string;
  frontImageId: string | null;
  backImageId: string | null;
  /** The side the viewer opens on. */
  side: Side;
  onSideChange: (side: Side) => void;
  onClose: () => void;
};

// The card photo full screen on a dark stage, to zoom in on small print. Closes
// with the X, Android back or a swipe down.
export function CardViewer({ visible, name, frontImageId, backImageId, side, onSideChange, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const hasBoth = !!frontImageId && !!backImageId;
  const imageId = side === 'back' && backImageId ? backImageId : frontImageId ?? backImageId;
  const { uri } = useCardImageUri(visible ? imageId : null);

  return (
    <Modal
      visible={visible}
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: colors.media.background, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, paddingRight: spacing.lg }}>
          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            accessibilityLabel="Close"
            android_ripple={{ color: colors.neutral.ripple.onDark }}
            style={{ width: 44, height: 44, borderRadius: radius.pill, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}
          >
            <X size={24} color={colors.media.text.primary} strokeWidth={1.75} />
          </Pressable>
          <AppText variant="sectionHeading" numberOfLines={1} style={{ flex: 1, color: colors.media.text.primary }}>
            {name}
          </AppText>
        </View>

        <View style={{ flex: 1, paddingHorizontal: spacing.lg }}>
          {/* A new key per side starts each photo at normal size. */}
          {!!uri && <ZoomablePhoto key={imageId ?? ''} uri={uri} onDismiss={onClose} />}
        </View>

        <View style={{ alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xl }}>
          {!!hasBoth && <SideToggle side={side} onChange={onSideChange} tone="dark" />}
          <AppText variant="supporting" style={{ color: colors.media.text.secondary }}>
            Pinch or double-tap to zoom · swipe down to close
          </AppText>
        </View>
      </View>
    </Modal>
  );
}
