import { Image, type ImageContentPosition } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme';

type BleedImageProps = {
  uri: string;
  style?: StyleProp<ViewStyle>;
  recyclingKey?: string;
  contentPosition?: ImageContentPosition;
  accessibilityLabel?: string;
};

const fade = colors.surface;
const clear = 'transparent';

/** Image en contain, bords fondus dans le fond d’écran. */
export function BleedImage({
  uri,
  style,
  recyclingKey,
  contentPosition = 'center',
  accessibilityLabel,
}: BleedImageProps) {
  return (
    <View style={[styles.frame, style]}>
      <Image
        source={{ uri }}
        style={StyleSheet.absoluteFill}
        contentFit="contain"
        contentPosition={contentPosition}
        recyclingKey={recyclingKey ?? uri}
        accessibilityLabel={accessibilityLabel}
        accessibilityIgnoresInvertColors
      />
      <LinearGradient pointerEvents="none" colors={[fade, clear]} style={styles.edgeTop} />
      <LinearGradient pointerEvents="none" colors={[clear, fade]} style={styles.edgeBottom} />
      <LinearGradient
        pointerEvents="none"
        colors={[fade, clear]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.edgeLeft}
      />
      <LinearGradient
        pointerEvents="none"
        colors={[clear, fade]}
        start={{ x: 0, y: 0.5 }}
        end={{ x: 1, y: 0.5 }}
        style={styles.edgeRight}
      />
    </View>
  );
}

const EDGE = 56;

const styles = StyleSheet.create({
  frame: {
    overflow: 'hidden',
    backgroundColor: fade,
  },
  edgeTop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: EDGE,
  },
  edgeBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: EDGE,
  },
  edgeLeft: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: EDGE,
  },
  edgeRight: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: EDGE,
  },
});
