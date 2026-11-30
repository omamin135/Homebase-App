import { View } from 'react-native';
import { radius } from '../../../core/theme';
import { AppText } from '../../../core/ui/components/AppText';
import type { Tag } from '../types';
import { colorShades } from './colorShades';

type Props = {
  tag: Tag;
  /** `regular` (26dp) on a record, `small` (22dp) in list rows and headers. */
  size?: 'regular' | 'small';
  /** Outlined in the tag's colour, e.g. when it matches the active filter. */
  highlighted?: boolean;
};

// A tag shown on a record: a pill in the tag's tint with charcoal text.
export function TagPill({ tag, size = 'regular', highlighted = false }: Props) {
  const shade = colorShades(tag.colorId);
  const small = size === 'small';
  return (
    <View
      style={{
        height: small ? 22 : 26,
        justifyContent: 'center',
        paddingHorizontal: small ? 8 : 10,
        borderRadius: radius.pill,
        // Always a border, so highlighting doesn't change the size.
        borderWidth: 1,
        borderColor: highlighted ? shade.primary : shade.container,
        backgroundColor: shade.container,
      }}
    >
      <AppText variant="supporting" style={[{ fontWeight: '500' }, small && { fontSize: 12 }]}>
        {tag.name}
      </AppText>
    </View>
  );
}
