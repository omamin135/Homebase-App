import { Controller, useFormContext } from 'react-hook-form';
import { View } from 'react-native';
import { moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import type { RecipeFormValues } from '../../types';
import { RemoveButton } from '../../../../core/ui/components/RemoveButton';
import { TextField } from '../../../../core/ui/components/TextField';

const theme = moduleTheme('recipe');

// One instruction step (numbered within its component): number badge, multi-line text and a remove button.
export function StepRow({
  componentIndex,
  index,
  onRemove,
}: {
  componentIndex: number;
  index: number;
  onRemove: () => void;
}) {
  const { control } = useFormContext<RecipeFormValues>();
  const number = index + 1;

  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }}>
      <View
        style={{
          width: 28,
          height: 28,
          marginTop: spacing.sm,
          borderRadius: radius.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: theme.container,
        }}
      >
        <AppText variant="supporting" style={{ fontWeight: '600' }}>
          {number}
        </AppText>
      </View>
      <Controller
        control={control}
        name={`components.${componentIndex}.steps.${index}.text`}
        render={({ field }) => (
          <TextField
            accent={theme.primary}
            label={`Step ${number}`}
            hideLabel
            multiline
            placeholder="Describe this step"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            style={{ flex: 1 }}
          />
        )}
      />
      <RemoveButton label={`Remove step ${number}`} onPress={onRemove} />
    </View>
  );
}
