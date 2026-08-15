import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

import {
  REPORT_REASONS,
  type ReportReason,
  type ReportTargetType,
} from '@/features/moderation/api';
import { useCreateReport } from '@/features/moderation/hooks';
import { errorMessage } from '@/lib/error-message';
import { spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';
import { TextField } from '@/ui/TextField';
import { TextLink } from '@/ui/TextLink';

function isTargetType(value: string | undefined): value is ReportTargetType {
  return value === 'post' || value === 'comment' || value === 'user';
}

export function ReportScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ targetType?: string; targetId?: string }>();
  const create = useCreateReport();
  const [reason, setReason] = useState<ReportReason | ''>('');
  const [details, setDetails] = useState('');
  const [localError, setLocalError] = useState('');

  const targetType = params.targetType;
  const targetId = params.targetId;

  function submit() {
    setLocalError('');
    if (!isTargetType(targetType) || !targetId) {
      setLocalError('Cible invalide');
      return;
    }
    if (!reason) {
      setLocalError('Choisis un motif');
      return;
    }
    create.mutate(
      {
        targetType,
        targetId,
        reason,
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
      <AppText variant="label">Motif</AppText>
      <View style={styles.reasons}>
        {REPORT_REASONS.map((item) => (
          <Chip
            key={item.value}
            label={item.label}
            selected={reason === item.value}
            onPress={() => setReason(item.value)}
          />
        ))}
      </View>
      <TextField label="Détails" value={details} onChangeText={setDetails} multiline />
      <Button label="Envoyer le signalement" loading={create.isPending} onPress={submit} />
      <TextLink label="Annuler" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  reasons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
});
