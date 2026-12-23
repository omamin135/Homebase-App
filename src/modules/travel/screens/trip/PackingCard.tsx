import { View } from 'react-native';
import { categoryColorAt, moduleTheme, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { Card } from '../../../../core/ui/components/Card';
import { CheckItemRow } from '../../../../core/ui/components/CheckItemRow';
import type { PackingGroup, PackingItem } from '../../types';

const theme = moduleTheme('travel');

type Props = {
  groups: PackingGroup[];
  onToggle: (item: PackingItem) => void;
  onOpen: (item: PackingItem) => void;
};

// The whole packing list in one card, grouped by category. Each group has a rail
// in its category's colour and shows how much of it is packed.
export function PackingCard({ groups, onToggle, onOpen }: Props) {
  return (
    <Card style={{ paddingHorizontal: 0, paddingBottom: spacing.sm, gap: spacing.lg, overflow: 'hidden' }}>
      {groups.map(({ category, order, items, packedCount }) => (
        <View
          key={category.id}
          style={{ marginLeft: spacing.lg, borderLeftWidth: 3, borderLeftColor: categoryColorAt(order).primary }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingLeft: spacing.md,
              paddingRight: spacing.lg,
              paddingVertical: 2,
            }}
          >
            <AppText style={{ fontWeight: '600' }}>{category.name}</AppText>
            <AppText variant="supporting" tone="secondary">
              {packedCount} of {items.length}
            </AppText>
          </View>
          {items.map((item, index) => (
            <CheckItemRow
              key={item.id}
              name={item.name}
              checked={item.isPacked}
              accent={theme.primary}
              detail={item.quantity}
              divider={index > 0}
              onToggle={() => onToggle(item)}
              onOpen={() => onOpen(item)}
            />
          ))}
        </View>
      ))}
    </Card>
  );
}
