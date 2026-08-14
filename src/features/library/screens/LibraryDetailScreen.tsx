import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { THEME_LABELS } from '@/features/library/api';
import { useLibraryBook, useToggleLibrarySave } from '@/features/library/hooks';
import { errorMessage } from '@/lib/error-message';
import { estimateReadingMinutes } from '@/lib/reading-time';
import { colors, fonts, radius, spacing, tapMin } from '@/theme';
import { AppRefreshControl } from '@/ui/AppRefreshControl';
import { AppText } from '@/ui/AppText';
import { Avatar } from '@/ui/Avatar';
import { BleedImage } from '@/ui/BleedImage';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';

export function LibraryDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const book = useLibraryBook(id ?? '');
  const toggleSave = useToggleLibrarySave();

  if (book.isLoading) {
    return (
      <Screen showBack title="Ouvrage">
        <ActivityIndicator color={colors.brand} />
      </Screen>
    );
  }

  if (book.error || !book.data) {
    return (
      <Screen showBack title="Ouvrage">
        <ErrorBanner message={errorMessage(book.error ?? new Error('Introuvable'))} />
      </Screen>
    );
  }

  const item = book.data;
  const minutes = estimateReadingMinutes(item.summary);

  async function shareBook() {
    try {
      await Share.share({
        message: `${item.title} — ${item.authorName}\n\n${item.summary}`,
        title: item.title,
      });
    } catch {
      // Annulation utilisateur ou indisponibilité native.
    }
  }

  return (
    <Screen scroll={false} tight showBack={false}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retour"
          onPress={() => router.back()}
          style={styles.iconBtn}
          testID="button-Retour"
        >
          <Ionicons name="chevron-back" size={24} color={colors.gold} />
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={item.savedByMe ? 'Retirer des enregistrés' : 'Enregistrer'}
          onPress={() => toggleSave.mutate({ id: item.id, saved: item.savedByMe })}
          style={styles.iconBtn}
          testID={`library-detail-save-${item.id}`}
        >
          <Ionicons
            name={item.savedByMe ? 'bookmark' : 'bookmark-outline'}
            size={24}
            color={colors.gold}
          />
        </Pressable>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: 72 + Math.max(insets.bottom, 10) },
        ]}
        refreshControl={
          <AppRefreshControl
            refreshing={book.isRefetching}
            onRefresh={() => {
              void book.refetch();
            }}
            testID="library-detail-refresh"
          />
        }
      >
        <View style={styles.categoryPill}>
          <AppText style={styles.categoryLabel}>{THEME_LABELS[item.theme]}</AppText>
        </View>

        <AppText accessibilityRole="header" variant="display" style={styles.title}>
          {item.title}
        </AppText>

        <View style={styles.authorRow}>
          <Avatar size={40} label={`Auteur ${item.authorName}`} />
          <View style={styles.authorCopy}>
            <AppText variant="label" style={styles.authorName}>
              {item.authorName}
            </AppText>
            <AppText variant="muted" style={styles.readingTime}>
              {minutes} min de lecture
            </AppText>
          </View>
        </View>

        {item.coverUrl ? (
          <BleedImage
            uri={item.coverUrl}
            style={styles.cover}
            recyclingKey={item.coverUrl}
            accessibilityLabel={`Couverture de ${item.title}`}
          />
        ) : null}

        <AppText variant="display" style={styles.sectionTitle}>
          Introduction
        </AppText>
        <AppText style={styles.summary}>{item.summary}</AppText>
      </ScrollView>

      <View style={[styles.actionBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Partager"
          onPress={() => void shareBook()}
          style={styles.shareBtn}
          testID="library-share"
        >
          <Ionicons name="share-outline" size={20} color={colors.gold} />
          <AppText style={styles.shareLabel}>Partager</AppText>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  iconBtn: {
    width: tapMin,
    height: tapMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.xl,
  },
  categoryPill: {
    alignSelf: 'flex-start',
    backgroundColor: colors.clay,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    marginBottom: spacing.md,
  },
  categoryLabel: {
    color: colors.ink,
    fontFamily: fonts.sansMedium,
    fontSize: 12,
  },
  title: {
    fontSize: 28,
    lineHeight: 36,
    marginBottom: spacing.lg,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  authorCopy: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  authorName: {
    marginBottom: 0,
  },
  readingTime: {
    fontSize: 13,
  },
  cover: {
    width: '100%',
    height: 220,
    marginHorizontal: -8,
    marginBottom: spacing.xl,
    borderRadius: radius.xl,
  },
  sectionTitle: {
    fontSize: 22,
    lineHeight: 28,
    marginBottom: spacing.md,
  },
  summary: {
    color: colors.ink,
    lineHeight: 24,
    fontSize: 16,
  },
  actionBar: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.surface,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'flex-start',
  },
  shareBtn: {
    minHeight: tapMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.sm,
  },
  shareLabel: {
    color: colors.gold,
    fontFamily: fonts.sansSemi,
    fontSize: 15,
  },
});
