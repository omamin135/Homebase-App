import Check from 'lucide-react-native/icons/check';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { colors, moduleTheme, radius, spacing } from '../../../../core/theme';
import { AppText } from '../../../../core/ui/components/AppText';
import { BottomSheet } from '../../../../core/ui/components/BottomSheet';
import { Button } from '../../../../core/ui/components/Button';
import { TextField } from '../../../../core/ui/components/TextField';
import { categoryShader } from '../../components/categoryShades';
import { useAddCategory } from '../../hooks/useAddCategory';
import type { Category } from '../../types';

const theme = moduleTheme('subscription');

type Props = {
  visible: boolean;
  categories: Category[];
  selectedId: string | null;
  onSelect: (categoryId: string | null) => void;
  /** A category was added: the form adds it to its list and selects it. */
  onAdded: (category: Category) => void;
  onClose: () => void;
};

// Picks a subscription's category, or none. The last row adds a new category,
// whose colour follows from its place in creation order.
export function CategorySheet({ visible, categories, selectedId, onSelect, onAdded, onClose }: Props) {
  const [newName, setNewName] = useState('');
  const { add, adding } = useAddCategory();
  const shadeOf = categoryShader(categories);

  const addCategory = async () => {
    if (!newName.trim()) return;
    const category = await add(newName);
    if (!category) return;
    setNewName('');
    onAdded(category);
  };

  return (
    <BottomSheet visible={visible} title="Category" onClose={onClose}>
      <View style={{ gap: spacing.sm }}>
        {categories.map((c) => (
          <Option
            key={c.id}
            label={c.name}
            dot={shadeOf(c.id).primary}
            selected={c.id === selectedId}
            onPress={() => onSelect(c.id)}
          />
        ))}
        <Option label="No category" dot={null} selected={selectedId === null} onPress={() => onSelect(null)} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm }}>
        <TextField
          label="New category"
          accent={theme.primary}
          value={newName}
          onChangeText={setNewName}
          placeholder="Gaming"
          autoCapitalize="words"
          returnKeyType="done"
          onSubmitEditing={() => void addCategory()}
          style={{ flex: 1 }}
        />
        <Button
          label="Add"
          color={theme.primary}
          disabled={adding || !newName.trim()}
          onPress={() => void addCategory()}
        />
      </View>
    </BottomSheet>
  );
}

type OptionProps = { label: string; dot: string | null; selected: boolean; onPress: () => void };

function Option({ label, dot, selected, onPress }: OptionProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      android_ripple={{ color: colors.neutral.ripple.onLight }}
      style={{
        minHeight: 48,
        overflow: 'hidden',
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        paddingHorizontal: spacing.lg,
        borderRadius: radius.md,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? theme.primary : colors.neutral.border.subtle,
        backgroundColor: selected ? theme.container : colors.neutral.surface.primary,
      }}
    >
      <View
        style={{
          width: 10,
          height: 10,
          borderRadius: 5,
          backgroundColor: dot ?? 'transparent',
          borderWidth: dot === null ? 1 : 0,
          borderColor: colors.neutral.icon.muted,
        }}
      />
      <AppText style={{ flex: 1 }}>{label}</AppText>
      {!!selected && <Check size={20} color={theme.primary} strokeWidth={2} />}
    </Pressable>
  );
}
