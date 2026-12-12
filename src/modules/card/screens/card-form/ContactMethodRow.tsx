import ChevronDown from 'lucide-react-native/icons/chevron-down';
import { Controller, useFormContext } from 'react-hook-form';
import { Pressable, View, type KeyboardTypeOptions } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { RemoveButton } from '../../../../core/ui/components/RemoveButton';
import { TextField } from '../../../../core/ui/components/TextField';
import { ContactKindId } from '../../contact-kind-ids';
import { formatPhone, isPhoneKind } from '../../service';
import type { CardFormValues, ContactKind } from '../../types';

const theme = moduleTheme('card');

type InputSetup = { placeholder: string; keyboardType: KeyboardTypeOptions; autoCapitalize: 'none' | 'sentences' };

const inputFor = (kindId: string): InputSetup => {
  if (isPhoneKind(kindId)) return { placeholder: '(555) 555-0123', keyboardType: 'phone-pad', autoCapitalize: 'none' };
  if (kindId === ContactKindId.Email) return { placeholder: 'name@example.com', keyboardType: 'email-address', autoCapitalize: 'none' };
  if (kindId === ContactKindId.Website) return { placeholder: 'example.com', keyboardType: 'url', autoCapitalize: 'none' };
  return { placeholder: '', keyboardType: 'default', autoCapitalize: 'sentences' };
};

type Props = {
  index: number;
  kinds: ContactKind[];
  onPickKind: () => void;
  onRemove: () => void;
};

// One phone number, email or website: a type chooser that opens a sheet and a
// remove button on top, with the value full width below so long values fit.
export function ContactMethodRow({ index, kinds, onPickKind, onRemove }: Props) {
  const { control, watch } = useFormContext<CardFormValues>();
  const kindId = watch(`methods.${index}.contactKindId`);
  const kindName = kinds.find((k) => k.id === kindId)?.name ?? 'Type';
  const input = inputFor(kindId);
  // Phone numbers are formatted as they are typed: (555) 555-0123.
  const phone = isPhoneKind(kindId);

  return (
    <View style={{ gap: spacing.xs }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Pressable
          onPress={onPickKind}
          accessibilityRole="button"
          accessibilityLabel={`Type: ${kindName}. Change`}
          android_ripple={{ color: colors.neutral.ripple.onLight }}
          style={{
            width: 160,
            height: 44,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingLeft: spacing.md,
            paddingRight: spacing.sm,
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: colors.neutral.border.subtle,
            backgroundColor: colors.neutral.background.secondary,
            overflow: 'hidden',
          }}
        >
          <AppText numberOfLines={1} style={{ flex: 1 }}>
            {kindName}
          </AppText>
          <ChevronDown size={18} color={colors.neutral.icon.muted} strokeWidth={1.75} />
        </Pressable>
        <RemoveButton label={`Remove ${kindName.toLowerCase()}`} onPress={onRemove} />
      </View>
      <Controller
        control={control}
        name={`methods.${index}.value`}
        render={({ field, fieldState }) => (
          <TextField
            label={kindName}
            hideLabel
            accent={theme.primary}
            value={field.value}
            onChangeText={(value) => field.onChange(phone ? formatPhone(value) : value)}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            placeholder={input.placeholder}
            keyboardType={input.keyboardType}
            autoCapitalize={input.autoCapitalize}
            autoCorrect={false}
          />
        )}
      />
    </View>
  );
}
