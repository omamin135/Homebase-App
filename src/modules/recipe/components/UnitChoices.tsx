import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../core/theme';
import { AppText } from '../../../core/ui/components/AppText';
import { groupUnitsByKind } from '../service';
import type { Unit, UnitKind } from '../types';

const theme = moduleTheme('recipe');

type Props = {
  /** From the units table: whatever it holds is offered. */
  units: Unit[];
  unitKinds: UnitKind[];
  selectedUnitId: string | null;
  onSelect: (unitId: string | null) => void;
};

// The unit options: "No unit", then the units grouped by kind. Shown in the
// recipe form's unit sheet and inline in the add-ingredient sheet.
export function UnitChoices({ units, unitKinds, selectedUnitId, onSelect }: Props) {
  const groups = groupUnitsByKind(units, unitKinds);
  const noUnitSelected = selectedUnitId === null;

  return (
    <View style={{ gap: spacing.lg }}>
      <Pressable
        onPress={() => onSelect(null)}
        accessibilityRole="button"
        accessibilityState={{ selected: noUnitSelected }}
        android_ripple={{ color: colors.neutral.ripple.onLight }}
        style={{
          minHeight: 48,
          overflow: 'hidden',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: spacing.sm,
          paddingHorizontal: spacing.lg,
          borderRadius: radius.md,
          borderWidth: noUnitSelected ? 2 : 1,
          borderColor: noUnitSelected ? theme.primary : colors.neutral.border.subtle,
          backgroundColor: noUnitSelected ? theme.container : colors.neutral.surface.primary,
        }}
      >
        <AppText>No unit</AppText>
        <AppText variant="supporting" tone="secondary">
          for “2 eggs” or “salt”
        </AppText>
      </Pressable>

      {groups.map(({ kind, units: kindUnits }) => (
        <View key={kind.id} style={{ gap: spacing.sm }}>
          <AppText variant="supporting" style={{ fontWeight: '600' }}>
            {kind.name}
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {kindUnits.map((unit) => {
              const selected = unit.id === selectedUnitId;
              return (
                <Pressable
                  key={unit.id}
                  onPress={() => onSelect(unit.id)}
                  accessibilityRole="button"
                  accessibilityLabel={unit.name}
                  accessibilityState={{ selected }}
                  android_ripple={{ color: colors.neutral.ripple.onLight }}
                  style={{
                    minWidth: 76,
                    height: 52,
                    overflow: 'hidden',
                    alignItems: 'center',
                    justifyContent: 'center',
                    paddingHorizontal: spacing.md,
                    borderRadius: radius.md,
                    borderWidth: selected ? 2 : 1,
                    borderColor: selected ? theme.primary : colors.neutral.border.subtle,
                    backgroundColor: selected ? theme.container : colors.neutral.surface.primary,
                  }}
                >
                  <AppText style={{ fontWeight: '600' }}>{unit.abbreviation}</AppText>
                  <AppText variant="supporting">{unit.name.toLowerCase()}</AppText>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}
