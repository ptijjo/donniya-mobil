import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { useLogout } from '@/features/auth/hooks';
import { useMe } from '@/features/users/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Avatar } from '@/ui/Avatar';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';
import { TextLink } from '@/ui/TextLink';

export function ProfileScreen() {
  const router = useRouter();
  const me = useMe();
  const logout = useLogout();
  const canModerate = me.data?.role === 'MODERATOR' || me.data?.role === 'ADMIN';

  if (me.isLoading) {
    return (
      <Screen title="Moi">
        <ActivityIndicator color={colors.brand} />
      </Screen>
    );
  }

  return (
    <Screen title={me.data?.username ?? 'Moi'} tight>
      <ErrorBanner message={me.error ? errorMessage(me.error) : ''} />

      <View style={styles.header}>
        <Avatar uri={me.data?.avatarUrl} size={88} label="Ma photo de profil" />
        <TextLink
          align="start"
          label="Modifier la photo"
          onPress={() => router.push('/(app)/edit-profile')}
        />
      </View>

      {me.data?.bio ? <AppText style={styles.bio}>{me.data.bio}</AppText> : (
        <AppText variant="muted" style={styles.bio}>
          Présente-toi en quelques mots.
        </AppText>
      )}
      <AppText variant="muted">
        {[me.data?.city, me.data?.country].filter(Boolean).join(' · ') || 'Lieu non renseigné'}
      </AppText>
      {me.data?.interests?.length ? (
        <AppText variant="muted">{me.data.interests.join(' · ')}</AppText>
      ) : null}

      <View style={styles.links}>
        <TextLink align="start" label="Modifier le profil" onPress={() => router.push('/(app)/edit-profile')} />
        <TextLink align="start" label="Appareils connectés" onPress={() => router.push('/(app)/sessions')} />
        {canModerate ? (
          <TextLink align="start" label="Modération" onPress={() => router.push('/(app)/moderation')} />
        ) : null}
        <TextLink
          align="start"
          label="Déconnexion"
          onPress={() => logout.mutate()}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  bio: {
    marginBottom: spacing.md,
  },
  links: {
    marginTop: spacing.xl,
  },
});
