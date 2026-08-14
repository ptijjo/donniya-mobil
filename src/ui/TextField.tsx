import type { ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, fonts, night, radius, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  endAdornment?: ReactNode;
  tone?: 'day' | 'night';
};

export function TextField({
  label,
  error,
  endAdornment,
  tone = 'day',
  style,
  ...props
}: TextFieldProps) {
  const nightTone = tone === 'night';

  return (
    <View style={styles.wrap}>
      <AppText style={nightTone ? styles.labelNight : undefined} variant="label">
        {label}
      </AppText>
      <View style={styles.inputWrap}>
        <TextInput
          accessibilityLabel={label}
          testID={`input-${label}`}
          placeholderTextColor={nightTone ? night.muted : colors.muted}
          style={[
            styles.input,
            nightTone ? styles.inputNight : null,
            endAdornment ? styles.inputWithAdornment : null,
            style,
          ]}
          {...props}
        />
        {endAdornment ? <View style={styles.adornment}>{endAdornment}</View> : null}
      </View>
      {error ? (
        <AppText
          style={[styles.error, nightTone ? styles.errorNight : null]}
          variant="danger"
        >
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 16,
  },
  inputWrap: {
    position: 'relative',
    justifyContent: 'center',
  },
  input: {
    minHeight: tapMin,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
    paddingHorizontal: 16,
    fontSize: 16,
    fontFamily: fonts.sans,
    color: colors.ink,
  },
  inputNight: {
    borderColor: night.line,
    backgroundColor: night.card,
    color: night.ink,
  },
  inputWithAdornment: {
    paddingRight: tapMin + 8,
  },
  adornment: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  labelNight: {
    color: night.ink,
  },
  errorNight: {
    color: night.danger,
  },
  error: {
    marginTop: 4,
  },
});
