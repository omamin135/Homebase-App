import Camera from 'lucide-react-native/icons/camera';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { CARD_ASPECT, CardPhoto } from '../../components/CardPhoto';
import type { PhotoState } from '../../hooks/photo';

const theme = moduleTheme('card');

type SlotProps = {
  label: string;
  emptyLabel: string;
  photo: PhotoState;
  disabled: boolean;
  onScan: () => void;
  onRemove: () => void;
};

function TextButton({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      hitSlop={8}
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{ minHeight: 32, justifyContent: 'center', paddingHorizontal: spacing.xs, borderRadius: radius.sm, overflow: 'hidden' }}
    >
      <AppText
        variant="supporting"
        style={{ fontWeight: '600', color: danger ? colors.semantic.danger.primary : theme.primary }}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

// One side: the scan (with Retake and Remove), or a dashed tile that starts a scan.
function PhotoSlot({ label, emptyLabel, photo, disabled, onScan, onRemove }: SlotProps) {
  return (
    <View style={{ flex: 1, gap: spacing.xs }}>
      {photo ? (
        <CardPhoto
          imageId={photo.kind === 'saved' ? photo.imageId : null}
          uri={photo.kind === 'new' ? photo.uri : null}
          style={{ width: '100%', aspectRatio: CARD_ASPECT, borderRadius: radius.sm }}
        />
      ) : (
        <Pressable
          onPress={onScan}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={emptyLabel}
          android_ripple={{ color: colors.neutral.ripple.onLight }}
          style={{
            aspectRatio: CARD_ASPECT,
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.xs,
            borderRadius: radius.sm,
            borderWidth: 1.5,
            borderStyle: 'dashed',
            borderColor: theme.primary,
            backgroundColor: theme.subtle,
            overflow: 'hidden',
            opacity: disabled ? 0.5 : 1,
          }}
        >
          <Camera size={22} color={theme.primary} strokeWidth={1.75} />
          <AppText variant="supporting" style={{ fontWeight: '600', color: theme.primary }}>
            {emptyLabel}
          </AppText>
        </Pressable>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 32 }}>
        <AppText variant="supporting" tone="secondary" style={{ flex: 1 }}>
          {label}
        </AppText>
        {!!photo && (
          <>
            <TextButton label="Retake" onPress={onScan} />
            <TextButton label="Remove" onPress={onRemove} danger />
          </>
        )}
      </View>
    </View>
  );
}

type Props = {
  front: PhotoState;
  back: PhotoState;
  scanning: boolean;
  onScanFront: () => void;
  onScanBack: () => void;
  onRemoveFront: () => void;
  onRemoveBack: () => void;
};

// The card's front and back photos, side by side at the top of the form.
export function PhotoSlots({ front, back, scanning, onScanFront, onScanBack, onRemoveFront, onRemoveBack }: Props) {
  return (
    <View style={{ flexDirection: 'row', gap: spacing.md }}>
      <PhotoSlot label="Front" emptyLabel="Scan card" photo={front} disabled={scanning} onScan={onScanFront} onRemove={onRemoveFront} />
      <PhotoSlot label="Back (optional)" emptyLabel="Add back" photo={back} disabled={scanning} onScan={onScanBack} onRemove={onRemoveBack} />
    </View>
  );
}
