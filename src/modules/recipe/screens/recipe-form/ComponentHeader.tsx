import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import Trash2 from 'lucide-react-native/icons/trash-2';
import type { ReactNode } from 'react';
import { Controller, useFormContext, useWatch } from 'react-hook-form';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { TextField } from '../../../../core/ui/components/TextField';
import type { RecipeFormValues } from '../../types';

const theme = moduleTheme('recipe');

type Props = {
  componentIndex: number;
  componentCount: number;
  /**
   * The name field and the move and remove buttons. In the full form the steps
   * cards repeat the components, so there the header is just the name.
   */
  editable: boolean;
  onMove: (to: number) => void;
  onRemove: () => void;
};

// Top of a component's card in the form: its name, then move up, move down and remove.
export function ComponentHeader({ componentIndex, componentCount, editable, onMove, onRemove }: Props) {
  const { control, formState } = useFormContext<RecipeFormValues>();
  const name = useWatch({ control, name: `components.${componentIndex}.name` });
  const error = formState.errors.components?.[componentIndex]?.name?.message;
  const label = name.trim() || `Component ${componentIndex + 1}`;

  if (!editable) {
    return (
      <AppText variant="sectionHeading" style={{ marginBottom: spacing.md }}>
        {label}
      </AppText>
    );
  }

  const first = componentIndex === 0;
  const last = componentIndex === componentCount - 1;

  return (
    <View style={{ gap: spacing.xs, paddingBottom: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.xs }}>
        <Controller
          control={control}
          name={`components.${componentIndex}.name`}
          render={({ field }) => (
            <TextField
              accent={theme.primary}
              label="Component"
              placeholder="e.g. Sauce"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={!!error}
              autoCapitalize="sentences"
              style={{ flex: 1 }}
            />
          )}
        />
        <IconButton label={`Move ${label} up`} disabled={first} onPress={() => onMove(componentIndex - 1)}>
          <ChevronUp size={20} color={colors.neutral.text.primary} strokeWidth={1.75} />
        </IconButton>
        <IconButton label={`Move ${label} down`} disabled={last} onPress={() => onMove(componentIndex + 1)}>
          <ChevronDown size={20} color={colors.neutral.text.primary} strokeWidth={1.75} />
        </IconButton>
        <IconButton label={`Remove ${label}`} onPress={onRemove}>
          <Trash2 size={20} color={colors.semantic.danger.primary} strokeWidth={1.75} />
        </IconButton>
      </View>
      {!!error && (
        <AppText variant="supporting" tone="danger">
          {error}
        </AppText>
      )}
    </View>
  );
}

function IconButton({
  label,
  disabled = false,
  onPress,
  children,
}: {
  label: string;
  disabled?: boolean;
  onPress: () => void;
  children: ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        width: 40,
        height: 44,
        borderRadius: radius.pill,
        overflow: 'hidden',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.3 : 1,
      }}
    >
      {children}
    </Pressable>
  );
}
