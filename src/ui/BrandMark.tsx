import { Image, StyleSheet, View } from 'react-native';

import { colors } from '@/theme';

type BrandMarkProps = {
  variant?: 'lockup' | 'emblem' | 'emblemNight';
  size?: number;
};

export function BrandMark({ variant = 'lockup', size = 52 }: BrandMarkProps) {
  if (variant === 'emblem' || variant === 'emblemNight') {
    return (
      <Image
        source={
          variant === 'emblemNight'
            ? require('../../assets/logo/emblem-full-night.png')
            : require('../../assets/logo/emblem.png')
        }
        accessibilityLabel="Donniya"
        resizeMode="contain"
        style={{ width: size, height: size, overflow: 'visible' }}
      />
    );
  }

  return (
    <View style={styles.wrap}>
      <Image
        source={require('../../assets/logo/acceuil.png')}
        accessibilityLabel="Donniya. Apprendre, débattre, transmettre."
        resizeMode="contain"
        style={styles.lockup}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  lockup: {
    width: '100%',
    height: 280,
  },
});
