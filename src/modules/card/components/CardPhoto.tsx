import Contact from 'lucide-react-native/icons/contact';
import { Image, View, type ImageStyle, type StyleProp } from 'react-native';
import { colors, moduleTheme } from '../../../core/theme';
import { useCardImageUri } from '../hooks/useCardImageUri';

const theme = moduleTheme('card');

/** Business cards are 3.5 × 2 in: the box shape until a photo says otherwise. */
export const CARD_ASPECT = 1.75;

type Props = {
  /** A stored photo. */
  imageId?: string | null;
  /** Or a local file, such as a scan not saved yet. Wins over `imageId`. */
  uri?: string | null;
  /** `cover` fills the box (thumbnails); `contain` shows the whole photo. */
  fit?: 'cover' | 'contain';
  /** Size and shape of the box, e.g. width, aspectRatio and borderRadius. */
  style: StyleProp<ImageStyle>;
  /** Size of the placeholder icon while there is no photo. */
  iconSize?: number;
  /** Called with the photo's width / height once it has loaded. */
  onAspectRatio?: (ratio: number) => void;
};

// A card photo in a box of the given size. Until it has loaded, or when there is
// none, the box shows the module's subtle tint with a faint card icon.
export function CardPhoto({ imageId = null, uri = null, fit = 'cover', style, iconSize = 20, onAspectRatio }: Props) {
  const stored = useCardImageUri(uri ? null : imageId);
  const source = uri ?? stored.uri;

  if (!source) {
    return (
      <View
        style={[
          style,
          {
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            backgroundColor: theme.subtle,
            borderWidth: 1,
            borderColor: colors.neutral.border.subtle,
          },
        ]}
      >
        <Contact size={iconSize} color={theme.primary} strokeWidth={1.5} opacity={0.35} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri: source }}
      resizeMode={fit}
      accessibilityIgnoresInvertColors
      onLoad={(e) => {
        const { width, height } = e.nativeEvent.source;
        if (width > 0 && height > 0) onAspectRatio?.(width / height);
      }}
      style={[{ overflow: 'hidden' }, style]}
    />
  );
}
