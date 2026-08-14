import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { colors, spacing, tapMin } from '@/theme';
import { AppRefreshControl } from '@/ui/AppRefreshControl';
import { AppText, type TextVariant } from '@/ui/AppText';
import { BrandMark } from '@/ui/BrandMark';

type ScreenProps = {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  header?: ReactNode;
  scroll?: boolean;
  tight?: boolean;
  /** Affiche un bouton Retour (utile sur iOS sans bouton système). */
  showBack?: boolean;
  onBack?: () => void;
  /** Emblème Donniya au-dessus du titre. */
  showBrand?: boolean;
  titleVariant?: Extract<TextVariant, 'title' | 'display' | 'wordmark'>;
  /** Pull-to-refresh (uniquement si `scroll`). */
  onRefresh?: () => void;
  refreshing?: boolean;
  refreshTestID?: string;
};

export function Screen({
  children,
  title,
  subtitle,
  header,
  scroll = true,
  tight = false,
  showBack = false,
  onBack,
  showBrand = false,
  titleVariant = 'title',
  onRefresh,
  refreshing = false,
  refreshTestID = 'screen-refresh',
}: ScreenProps) {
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
          <Ionicons name="chevron-back" size={22} color={colors.ink} />
          <AppText variant="caption" style={styles.backLabel}>
            Retour
          </AppText>
        </Pressable>
      ) : null}
      {header}
      {showBrand ? (
        <View style={styles.brand}>
          <BrandMark variant="emblemNight" size={52} />
        </View>
      ) : null}
      {title ? (
        <AppText
          accessibilityRole="header"
          variant={titleVariant}
          style={titleVariant === 'wordmark' ? styles.wordmark : undefined}
        >
          {title}
        </AppText>
      ) : null}
      {subtitle ? <AppText variant="subtitle">{subtitle}</AppText> : null}
      {children}
    </>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scroll ? (
          <ScrollView
            style={styles.flex}
            contentContainerStyle={tight ? styles.contentTight : styles.content}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              onRefresh ? (
                <AppRefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  testID={refreshTestID}
                />
              ) : undefined
            }
          >
            {body}
          </ScrollView>
        ) : (
          <View style={[styles.flex, tight ? styles.contentTight : styles.content]}>{body}</View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 32,
    flexGrow: 1,
  },
  contentTight: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    flexGrow: 1,
  },
  brand: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  wordmark: {
    textAlign: 'center',
  },
  back: {
    minHeight: tapMin,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    marginBottom: spacing.sm,
    marginLeft: -spacing.sm,
    paddingRight: spacing.md,
  },
  backLabel: {
    color: colors.ink,
  },
});
