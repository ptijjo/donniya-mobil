import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useGroups } from '@/features/groups/hooks';
import { useCreateProject } from '@/features/projects/hooks';
import { errorMessage } from '@/lib/error-message';
import { spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';
import { TextField } from '@/ui/TextField';
import { TextLink } from '@/ui/TextLink';

export function CreateProjectScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ groupId?: string }>();
  const create = useCreateProject();
  const groups = useGroups({ limit: 50 });
  const [groupId, setGroupId] = useState(typeof params.groupId === 'string' ? params.groupId : '');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [localError, setLocalError] = useState('');

  const memberGroups = (groups.data?.items ?? []).filter((g) => g.isMember);

  function submit() {
    setLocalError('');
    if (!groupId) {
      setLocalError('Choisis un groupe dont tu es membre');
      return;
    }
    if (name.trim().length < 2) {
      setLocalError('Le nom doit faire au moins 2 caractères');
      return;
    }
    create.mutate(
      { groupId, name: name.trim(), description: description.trim() || undefined },
      {
        onSuccess: (project) => {
          router.replace(`/(app)/projects/${project.id}`);
        },
      },
    );
  }

  return (
    <Screen showBack title="Créer un projet" subtitle="Un projet vit dans un groupe.">
      <ErrorBanner message={localError || (create.error ? errorMessage(create.error) : '')} />
      <AppText variant="label">Groupe</AppText>
      <View style={styles.chips}>
        {memberGroups.map((g) => (
          <Chip
            key={g.id}
            label={g.name}
            selected={groupId === g.id}
            onPress={() => setGroupId(g.id)}
          />
        ))}
      </View>
      {memberGroups.length === 0 ? (
        <AppText variant="muted">Rejoins d’abord un groupe pour proposer un projet.</AppText>
      ) : null}
      <TextField label="Nom" value={name} onChangeText={setName} />
      <TextField
        label="Description"
        value={description}
        onChangeText={setDescription}
        multiline
        placeholder="Quel résultat concret visez-vous ?"
      />
      <Button label="Créer" loading={create.isPending} onPress={submit} />
      <TextLink label="Annuler" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
});
