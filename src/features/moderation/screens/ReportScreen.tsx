import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';

import { useCreateReport } from '@/features/moderation/hooks';
import { errorMessage } from '@/lib/error-message';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';
import { TextField } from '@/ui/TextField';
import { TextLink } from '@/ui/TextLink';

export function ReportScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ targetType?: string; targetId?: string }>();
  const create = useCreateReport();
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [localError, setLocalError] = useState('');

  const targetType = params.targetType;
  const targetId = params.targetId;

  function submit() {
    setLocalError('');
    if (targetType !== 'post' && targetType !== 'comment' && targetType !== 'user') {
      setLocalError('Cible invalide');
      return;
    }
    if (!targetId) {
      setLocalError('Cible invalide');
      return;
    }
    if (!reason.trim()) {
      setLocalError('Indique une raison');
      return;
    }
    create.mutate(
      {
        targetType,
        targetId,
        reason: reason.trim(),
        details: details.trim() || undefined,
      },
      { onSuccess: () => router.back() },
    );
  }

  return (
    <Screen
      showBack
      title="Signaler"
      subtitle="La critique des idées est permise. L’attaque personnelle, non."
    >
      <ErrorBanner message={localError || (create.error ? errorMessage(create.error) : '')} />
      <TextField label="Raison" value={reason} onChangeText={setReason} />
      <TextField label="Détails" value={details} onChangeText={setDetails} multiline />
      <Button label="Envoyer le signalement" loading={create.isPending} onPress={submit} />
      <TextLink label="Annuler" onPress={() => router.back()} />
    </Screen>
  );
}
