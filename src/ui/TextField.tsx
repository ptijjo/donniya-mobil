import type { ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { colors, radius, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';

type TextFieldProps = TextInputProps & {
  label: string;
  error?: string;
  endAdornment?: ReactNode;
};

export function TextField({ label, error, endAdornment, style, ...props }: TextFieldProps) {
  return (
    <View style={styles.wrap}>
      <AppText variant="label">{label}</AppText>
      <View style={styles.inputWrap}>
        <TextInput
          accessibilityLabel={label}
          testID={`input-${label}`}
          placeholderTextColor={colors.muted}
          style={[styles.input, endAdornment ? styles.inputWithAdornment : null, style]}
          {...props}
        />
        {endAdornment ? <View style={styles.adornment}>{endAdornment}</View> : null}
      </View>
      {error ? (
        <AppText variant="danger" style={styles.error}>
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
    color: colors.ink,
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
  error: {
    marginTop: 4,
  },
});
