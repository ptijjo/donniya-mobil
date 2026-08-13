import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

import { useCategories } from '@/features/categories/hooks';
import { useCreatePost } from '@/features/posts/hooks';
import type { UploadPostImageInput } from '@/features/posts/types';
import { errorMessage } from '@/lib/error-message';
import { colors, radius, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';
import { TextField } from '@/ui/TextField';
import { TextLink } from '@/ui/TextLink';

export function ComposeScreen() {
  const router = useRouter();
  const categories = useCategories();
  const create = useCreatePost();
  const [categoryId, setCategoryId] = useState('');
  const [body, setBody] = useState('');
  const [image, setImage] = useState<UploadPostImageInput | null>(null);
  const [localError, setLocalError] = useState('');

  async function pickImage() {
    setLocalError('');
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setLocalError('Autorise l’accès à tes photos pour joindre une image.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.85,
    });
    if (result.canceled || !result.assets[0]) {
      return;
    }

    const asset = result.assets[0];
    setImage({
      uri: asset.uri,
      mimeType: asset.mimeType ?? 'image/jpeg',
      fileName: asset.fileName ?? 'post.jpg',
    });
  }

  function submit() {
    setLocalError('');
    if (!categoryId) {
      setLocalError('Choisis une catégorie');
      return;
    }
    if (!body.trim()) {
      setLocalError('Écris un texte');
      return;
    }
    create.mutate(
      {
        categoryId,
        body: body.trim(),
        image: image ?? undefined,
      },
      {
        onSuccess: () => {
          router.back();
        },
      },
    );
  }

  return (
    <Screen showBack title="Publier" subtitle="Transmets une idée, un récit, une question.">
      <ErrorBanner message={localError || (create.error ? errorMessage(create.error) : '')} />
      <View style={styles.chips}>
        {(categories.data ?? []).map((item) => (
          <Chip
            key={item.id}
            label={item.name}
            selected={categoryId === item.id || categoryId === item.slug}
            onPress={() => setCategoryId(item.slug)}
          />
        ))}
      </View>
      <TextField
        label="Texte"
        value={body}
        onChangeText={setBody}
        multiline
        placeholder="Partage une idée, un récit, une question…"
      />

      {image ? (
        <View style={styles.previewBlock}>
          <Image
            source={{ uri: image.uri }}
            style={styles.preview}
            accessibilityLabel="Aperçu de l’image"
            testID="compose-image-preview"
          />
          <TextLink align="start" label="Retirer la photo" onPress={() => setImage(null)} />
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ajouter une photo"
          onPress={() => void pickImage()}
          style={styles.addMedia}
          testID="button-Ajouter-une-photo"
        >
          <AppText variant="link">Ajouter une photo</AppText>
        </Pressable>
      )}

      <Button label="Publier" loading={create.isPending} onPress={submit} />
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
  addMedia: {
    marginBottom: spacing.lg,
    alignSelf: 'flex-start',
  },
  previewBlock: {
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  preview: {
    width: '100%',
    height: 200,
    borderRadius: radius.xl,
    backgroundColor: colors.line,
  },
});
