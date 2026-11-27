import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { BottomSheet } from '../../../../core/ui/components/BottomSheet';
import type { Unit, UnitKind } from '../../types';
import { UnitId, UnitKindId } from '../../unit-ids';

const theme = moduleTheme('recipe');

// The database keeps no order for units, so the UI orders them: seeded kinds and
// units in the order of the Id constants (small to large), anything else after.
const KIND_ORDER: readonly string[] = Object.values(UnitKindId);
const UNIT_ORDER: readonly string[] = Object.values(UnitId);
const rank = (order: readonly string[], id: string) => {
  const i = order.indexOf(id);
  return i === -1 ? order.length : i;
};

type Props = {
  visible: boolean;
  units: Unit[];
  unitKinds: UnitKind[];
  selectedUnitId: string | null;
  onSelect: (unitId: string | null) => void;
  onClose: () => void;
};

// Unit picker: "No unit", then units grouped by kind (Weight, Volume, Count).
export function UnitSheet({ visible, units, unitKinds, selectedUnitId, onSelect, onClose }: Props) {
  const groups = [...unitKinds]
    .sort((a, b) => rank(KIND_ORDER, a.id) - rank(KIND_ORDER, b.id) || a.name.localeCompare(b.name))
    .map((kind) => ({
      kind,
      units: units
        .filter((u) => u.unitKindId === kind.id)
        .sort((a, b) => rank(UNIT_ORDER, a.id) - rank(UNIT_ORDER, b.id) || a.name.localeCompare(b.name)),
    }))
    .filter((g) => g.units.length > 0);

  const noUnitSelected = selectedUnitId === null;

  return (
    <BottomSheet visible={visible} title="Unit" onClose={onClose}>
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
    </BottomSheet>
  );
}
