import type { ReactNode } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { colors, radius, spacing } from '../../theme';
import { AppText } from './AppText';
import { Button } from './Button';

type Props = {
  visible: boolean;
  title: string;
  /** Text, or text with nested `AppText` for emphasis (e.g. a bold name). */
  message: ReactNode;
  /** Label of the confirming button, e.g. "Delete". */
  confirmLabel: string;
  cancelLabel?: string;
  /** Confirming destroys something: the button uses the danger color. */
  destructive?: boolean;
  /** Color of a non-destructive confirm button, e.g. the module accent. */
  confirmColor?: string;
  /** The confirmed action is running: both buttons are disabled. */
  busy?: boolean;
  onConfirm: () => void;
  /** Cancel button, a backdrop tap or Android back. */
  onCancel: () => void;
};

/**
 * A question the user must answer before something happens, such as
 * confirming a delete: a card centered over the dimmed screen with a title,
 * a message, and Cancel and confirm buttons. The parent owns `visible`.
 */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive,
  confirmColor,
  busy,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={busy ? undefined : onCancel}
      statusBarTranslucent
    >
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.xl }}>
        <Pressable
          onPress={busy ? undefined : onCancel}
          accessibilityLabel={cancelLabel}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: colors.neutral.scrim,
          }}
        />
        <View
          accessibilityViewIsModal
          accessibilityRole="alert"
          style={{
            gap: spacing.md,
            padding: spacing.xl,
            borderRadius: radius.card,
            backgroundColor: colors.neutral.surface.primary,
          }}
        >
          <AppText variant="sectionHeading">{title}</AppText>
          <AppText tone="secondary" style={{ lineHeight: 22 }}>
            {message}
          </AppText>
          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
            <Button
              label={cancelLabel}
              variant="secondary"
              onPress={onCancel}
              disabled={busy}
              style={{ flex: 1 }}
            />
            <Button
              label={confirmLabel}
              color={destructive ? colors.semantic.danger.primary : confirmColor}
              onPress={onConfirm}
              disabled={busy}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}
