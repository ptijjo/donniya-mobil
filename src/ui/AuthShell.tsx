import type { ReactNode } from 'react';
import {
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { fonts, night, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';

type AuthShellProps = {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  showBack?: boolean;
  onBack?: () => void;
  scroll?: boolean;
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
  footerStyle?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  edges?: Edge[];
};

export function AuthShell({
  children,
  title,
  subtitle,
  showBack = false,
  onBack,
  scroll = true,
  footer,
  contentStyle,
  footerStyle,
  titleStyle,
  edges,
}: AuthShellProps) {
  const router = useRouter();

  const body = (
    <>
      {showBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retour"
          onPress={onBack ?? (() => router.back())}
          style={styles.back}
          testID="button-Retour"
        >
          <Ionicons name="chevron-back" size={22} color={night.ink} />
          <AppText style={styles.backLabel}>Retour</AppText>
        </Pressable>
      ) : null}
      {title ? (
        <AppText accessibilityRole="header" style={[styles.title, titleStyle]}>
          {title}
        </AppText>
      ) : null}
      {subtitle ? <AppText style={styles.subtitle}>{subtitle}</AppText> : null}
      {children}
    </>
  );

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <ImageBackground
        source={require('../../assets/brand/auth-pattern.png')}
        style={styles.pattern}
        imageStyle={styles.patternImage}
        resizeMode="cover"
      >
        <View style={styles.veil} />
        <SafeAreaView style={styles.safe} edges={edges}>
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            {scroll ? (
              <ScrollView
                style={styles.flex}
                contentContainerStyle={[styles.content, contentStyle]}
                keyboardShouldPersistTaps="handled"
              >
                {body}
              </ScrollView>
            ) : (
              <View style={[styles.flex, styles.content, contentStyle]}>{body}</View>
            )}
            {footer ? <View style={[styles.footer, footerStyle]}>{footer}</View> : null}
          </KeyboardAvoidingView>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: night.surface,
  },
  pattern: {
    flex: 1,
  },
  patternImage: {
    opacity: 0.45,
  },
  veil: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(18, 16, 14, 0.72)',
  },
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 32,
    flexGrow: 1,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  back: {
    minHeight: tapMin,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    marginBottom: spacing.md,
    marginLeft: -spacing.sm,
    paddingRight: spacing.md,
  },
  backLabel: {
    color: night.ink,
    fontFamily: fonts.sans,
    fontSize: 14,
  },
  title: {
    color: night.gold,
    fontFamily: fonts.serif,
    fontSize: 28,
    marginBottom: spacing.sm,
  },
  subtitle: {
    color: night.muted,
    fontFamily: fonts.sans,
    fontSize: 16,
    lineHeight: 24,
    marginBottom: spacing.xl,
  },
});
