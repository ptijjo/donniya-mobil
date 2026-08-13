import { useState } from 'react';
import { useRouter } from 'expo-router';

import { useCreateGroup } from '@/features/groups/hooks';
import { errorMessage } from '@/lib/error-message';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';
import { TextField } from '@/ui/TextField';
import { TextLink } from '@/ui/TextLink';

export function CreateGroupScreen() {
  const router = useRouter();
  const create = useCreateGroup();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [localError, setLocalError] = useState('');

  function submit() {
    setLocalError('');
    if (name.trim().length < 2) {
      setLocalError('Le nom doit faire au moins 2 caractères');
      return;
    }
    create.mutate(
      { name: name.trim(), description: description.trim() || undefined },
      {
        onSuccess: (group) => {
          router.replace(`/(app)/groups/${group.id}`);
        },
      },
    );
  }

  return (
    <Screen showBack title="Créer un groupe" subtitle="Un cercle clair, une intention partagée.">
      <ErrorBanner message={localError || (create.error ? errorMessage(create.error) : '')} />
      <TextField label="Nom" value={name} onChangeText={setName} />
      <TextField
        label="Description"
        value={description}
        onChangeText={setDescription}
        multiline
        placeholder="À quoi sert ce groupe ?"
      />
      <Button label="Créer" loading={create.isPending} onPress={submit} />
      <TextLink label="Annuler" onPress={() => router.back()} />
    </Screen>
  );
}
