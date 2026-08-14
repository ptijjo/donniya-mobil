import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, type TextInputProps } from 'react-native';

import { colors, night, tapMin } from '@/theme';
import { TextField } from '@/ui/TextField';

type PasswordFieldProps = Omit<TextInputProps, 'secureTextEntry'> & {
  label: string;
  error?: string;
  tone?: 'day' | 'night';
};

export function PasswordField({ label, error, tone = 'day', ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const nightTone = tone === 'night';

  return (
    <TextField
      {...props}
      tone={tone}
      label={label}
      error={error}
      secureTextEntry={!visible}
      autoCapitalize="none"
      autoCorrect={false}
      textContentType="password"
      endAdornment={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          onPress={() => setVisible((v) => !v)}
          hitSlop={8}
          style={styles.toggle}
        >
          <Ionicons
            name={visible ? 'eye-off-outline' : 'eye-outline'}
            size={22}
            color={nightTone ? night.gold : colors.brand}
          />
        </Pressable>
      }
    />
  );
}

const styles = StyleSheet.create({
  toggle: {
    minWidth: tapMin,
    minHeight: tapMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
