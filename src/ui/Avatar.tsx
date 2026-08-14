import { useState } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

import { colors } from '@/theme';

type AvatarProps = {
  uri?: string | null;
  size?: number;
  label?: string;
  onPress?: () => void;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

export function Avatar({
  uri,
  size = 40,
  label = 'Photo de profil',
  onPress,
  testID = 'avatar',
  style,
}: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(uri) && !failed;
  const radius = size / 2;

  const content = showImage ? (
    <Image
      source={{ uri: uri! }}
      style={{ width: size, height: size, borderRadius: radius, borderWidth: 1.5, borderColor: colors.gold }}
      contentFit="cover"
      recyclingKey={uri!}
      onError={() => setFailed(true)}
      accessibilityIgnoresInvertColors
    />
  ) : (
    <View
      style={[
        styles.fallback,
        { width: size, height: size, borderRadius: radius, borderColor: colors.gold },
      ]}
    >
      <Ionicons name="person" size={Math.round(size * 0.5)} color={colors.muted} />
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        style={style}
        testID={testID}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View accessibilityLabel={label} style={style} testID={testID}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.line,
    borderWidth: 1.5,
    borderColor: colors.gold,
  },
});
