import Maximize2 from 'lucide-react-native/icons/maximize-2';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { CARD_ASPECT, CardPhoto } from '../../components/CardPhoto';
import { SideToggle, type Side } from '../../components/SideToggle';

const theme = moduleTheme('card');

type Props = {
  frontImageId: string | null;
  backImageId: string | null;
  side: Side;
  onSideChange: (side: Side) => void;
  /** Opens the full-screen viewer on the side shown. */
  onExpand: () => void;
};

// The top of the detail screen: the scanned card on the module's subtle tint,
// with an expand badge, and Front/Back when there is a back photo.
export function PhotoPanel({ frontImageId, backImageId, side, onSideChange, onExpand }: Props) {
  const [aspect, setAspect] = useState(CARD_ASPECT);
  const imageId = side === 'back' && backImageId ? backImageId : frontImageId ?? backImageId;
  const hasPhoto = imageId !== null;

  return (
    <View
      style={{
        alignItems: 'center',
        gap: spacing.md,
        padding: spacing.xl,
        borderRadius: radius.card,
        backgroundColor: theme.subtle,
      }}
    >
      <Pressable
        onPress={onExpand}
        disabled={!hasPhoto}
        accessibilityRole="imagebutton"
        accessibilityLabel="View card full screen"
        android_ripple={{ color: colors.neutral.ripple.onLight, foreground: true }}
        style={{
          width: '100%',
          borderRadius: radius.sm,
          overflow: 'hidden',
          backgroundColor: colors.neutral.surface.primary,
          elevation: hasPhoto ? 4 : 0,
        }}
      >
        <CardPhoto
          key={imageId ?? 'none'}
          imageId={imageId}
          fit="cover"
          iconSize={48}
          onAspectRatio={setAspect}
          style={{ width: '100%', aspectRatio: aspect, borderRadius: radius.sm }}
        />
        {!!hasPhoto && (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              right: spacing.sm,
              bottom: spacing.sm,
              width: 32,
              height: 32,
              borderRadius: radius.pill,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: colors.media.overlay,
            }}
          >
            <Maximize2 size={16} color={colors.media.text.primary} strokeWidth={2} />
          </View>
        )}
      </Pressable>
      {!!frontImageId && !!backImageId && <SideToggle side={side} onChange={onSideChange} />}
    </View>
  );
}
