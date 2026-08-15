import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

import { useMe, useUpdateMe, useUploadAvatar } from '@/features/users/hooks';
import { errorMessage } from '@/lib/error-message';
import { colors, spacing } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Avatar } from '@/ui/Avatar';
import { Button } from '@/ui/Button';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';
import { TextField } from '@/ui/TextField';
import { TextLink } from '@/ui/TextLink';

export function EditProfileScreen() {
  const router = useRouter();
  const me = useMe();
  const update = useUpdateMe();
  const uploadAvatar = useUploadAvatar();
  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [country, setCountry] = useState('');
  const [city, setCity] = useState('');
  const [interests, setInterests] = useState('');
  const [pickerError, setPickerError] = useState('');
  const [localPreview, setLocalPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!me.data) {
      return;
    }
    setUsername(me.data.username);
    setBio(me.data.bio);
    setCountry(me.data.country);
    setCity(me.data.city);
    setInterests(me.data.interests.join(', '));
  }, [me.data]);

  useEffect(() => {
    if (me.data?.avatarUrl) {
      setLocalPreview(null);
    }
  }, [me.data?.avatarUrl]);

  async function pickAvatar() {
    setPickerError('');
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setPickerError('Autorise l’accès à tes photos pour changer d’avatar.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (result.canceled || !result.assets[0]) {
      return;
    }

    const asset = result.assets[0];
    setLocalPreview(asset.uri);

    try {
      // Convertit HEIC / formats iOS vers JPEG compatible API.
      const prepared = await ImageManipulator.manipulateAsync(
        asset.uri,
        [{ resize: { width: 1024 } }],
        { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG },
      );

      uploadAvatar.mutate(
        {
          uri: prepared.uri,
          mimeType: 'image/jpeg',
          fileName: 'avatar.jpg',
        },
        {
          onError: () => {
            setLocalPreview(null);
          },
        },
      );
    } catch {
      setLocalPreview(null);
      setPickerError('Impossible de préparer cette image. Réessaie avec un JPG ou PNG.');
    }
  }

  function submit() {
    update.mutate(
      {
        username: username.trim(),
        bio,
        country,
        city,
        interests: interests
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
      },
      { onSuccess: () => router.back() },
    );
  }

  const formError =
    pickerError ||
    (uploadAvatar.error ? errorMessage(uploadAvatar.error) : '') ||
    (update.error ? errorMessage(update.error) : '');

  const avatarUri = localPreview ?? me.data?.avatarUrl;

  return (
    <Screen showBack title="Modifier le profil">
      <ErrorBanner message={formError} />

      <View style={styles.avatarBlock}>
        {uploadAvatar.isPending ? (
          <ActivityIndicator color={colors.brand} />
        ) : (
          <Avatar uri={avatarUri} size={96} label="Avatar actuel" />
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Changer la photo de profil"
          onPress={() => void pickAvatar()}
          disabled={uploadAvatar.isPending}
          style={styles.changePhoto}
          testID="button-Changer-photo"
        >
          <AppText variant="link">Changer la photo</AppText>
        </Pressable>
      </View>

      <TextField label="Pseudo" value={username} onChangeText={setUsername} />
      <TextField label="Bio" value={bio} onChangeText={setBio} multiline />
      <TextField label="Pays" value={country} onChangeText={setCountry} />
      <TextField label="Ville" value={city} onChangeText={setCity} />
      <TextField
        label="Intérêts"
        value={interests}
        onChangeText={setInterests}
        placeholder="histoire, langues, diaspora"
      />
      <Button label="Enregistrer" loading={update.isPending} onPress={submit} />
      <TextLink label="Annuler" onPress={() => router.back()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  avatarBlock: {
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },
  changePhoto: {
    paddingVertical: spacing.sm,
  },
});
