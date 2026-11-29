import { BottomSheet } from '../../../../core/ui/components/BottomSheet';
import { UnitChoices } from '../../components/UnitChoices';
import type { Unit, UnitKind } from '../../types';

type Props = {
  visible: boolean;
  units: Unit[];
  unitKinds: UnitKind[];
  selectedUnitId: string | null;
  onSelect: (unitId: string | null) => void;
  onClose: () => void;
};

// Unit picker for an ingredient row: "No unit", then units grouped by kind.
export function UnitSheet({ visible, units, unitKinds, selectedUnitId, onSelect, onClose }: Props) {
  return (
    <BottomSheet visible={visible} title="Unit" onClose={onClose}>
      <UnitChoices
        units={units}
        unitKinds={unitKinds}
        selectedUnitId={selectedUnitId}
        onSelect={onSelect}
      />
    </BottomSheet>
  );
}
