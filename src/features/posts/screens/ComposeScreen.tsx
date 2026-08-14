import { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

import { categoryChildren, categoryRoots } from '@/features/categories/api';
import { useCategories } from '@/features/categories/hooks';
import { useCreatePost } from '@/features/posts/hooks';
import type { UploadPostImageInput } from '@/features/posts/types';
import { errorMessage } from '@/lib/error-message';
import { colors, fonts, radius, spacing, tapMin } from '@/theme';
import { AppText } from '@/ui/AppText';
import { Chip } from '@/ui/Chip';
import { ErrorBanner } from '@/ui/ErrorBanner';
import { Screen } from '@/ui/Screen';
import { TextLink } from '@/ui/TextLink';

type ComposeMode = 'texte' | 'image' | 'video' | 'sondage';

const MODES: {
  id: ComposeMode;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  enabled: boolean;
}[] = [
  { id: 'texte', label: 'Texte', icon: 'create-outline', enabled: true },
  { id: 'image', label: 'Image', icon: 'image-outline', enabled: true },
  { id: 'video', label: 'Vidéo', icon: 'play-circle-outline', enabled: false },
  { id: 'sondage', label: 'Sondage', icon: 'bar-chart-outline', enabled: false },
];

export function ComposeScreen() {
  const router = useRouter();
  const categories = useCategories();
  const create = useCreatePost();
  const [mode, setMode] = useState<ComposeMode>('texte');
  const [axisId, setAxisId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [body, setBody] = useState('');
  const [image, setImage] = useState<UploadPostImageInput | null>(null);
  const [subjectOpen, setSubjectOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [localError, setLocalError] = useState('');

  const roots = useMemo(() => categoryRoots(categories.data ?? []), [categories.data]);
  const leaves = useMemo(() => {
    if (!axisId) return [];
    return categoryChildren(categories.data ?? [], axisId);
  }, [categories.data, axisId]);

  const selectedLeaf = useMemo(() => {
    return (categories.data ?? []).find(
      (item) => item.id === categoryId || item.slug === categoryId,
    );
  }, [categories.data, categoryId]);

  const selectedAxis = useMemo(() => {
    return roots.find((item) => item.id === axisId);
  }, [roots, axisId]);

  const subjectLabel = selectedLeaf?.name
    ?? (selectedAxis ? `${selectedAxis.name} · …` : 'À choisir');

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
    setMode('image');
  }

  function selectMode(next: ComposeMode, enabled: boolean) {
    if (!enabled) return;
    if (next === 'image') {
      void pickImage();
      return;
    }
    setMode('texte');
  }

  function submit() {
    setLocalError('');
    if (!categoryId) {
      setLocalError('Choisis un sujet');
      setSubjectOpen(true);
      return;
    }
    if (!body.trim()) {
      setLocalError('Écris ton point de vue, ta question ou ton idée');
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
        <AppText accessibilityRole="header" variant="display" style={styles.title}>
          Créer une publication
        </AppText>
        <View style={styles.iconBtn} />
      </View>

      <ErrorBanner message={localError || (create.error ? errorMessage(create.error) : '')} />

      <View style={styles.body}>
        <TextInput
          accessibilityLabel="Texte de la publication"
          placeholder="Quel est ton point de vue, ta question ou ton idée ?"
          placeholderTextColor={colors.muted}
          value={body}
          onChangeText={setBody}
          multiline
          style={styles.promptInput}
          testID="input-compose-body"
        />

        <View style={styles.modes}>
          {MODES.map((item) => {
            const active = mode === item.id && item.enabled;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ disabled: !item.enabled, selected: active }}
                accessibilityLabel={
                  item.enabled ? item.label : `${item.label}, bientôt disponible`
                }
                disabled={!item.enabled}
                onPress={() => selectMode(item.id, item.enabled)}
                style={[
                  styles.modeBtn,
                  active && styles.modeBtnActive,
                  !item.enabled && styles.modeBtnDisabled,
                ]}
                testID={`compose-mode-${item.id}`}
              >
                <Ionicons
                  name={item.icon}
                  size={18}
                  color={item.enabled ? colors.gold : colors.muted}
                />
                <AppText
                  style={[styles.modeLabel, !item.enabled && styles.modeLabelDisabled]}
                >
                  {item.label}
                </AppText>
              </Pressable>
            );
          })}
        </View>

        {image ? (
          <View style={styles.previewBlock}>
            <Image
              source={{ uri: image.uri }}
              style={styles.preview}
              accessibilityLabel="Aperçu de l’image"
              testID="compose-image-preview"
            />
            <TextLink
              align="start"
              label="Retirer la photo"
              onPress={() => {
                setImage(null);
                setMode('texte');
              }}
            />
          </View>
        ) : null}

        <View style={styles.menu}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choisir un sujet"
            onPress={() => setSubjectOpen((open) => !open)}
            style={styles.menuRow}
            testID="compose-choose-subject"
          >
            <AppText style={styles.menuLabel}>Choisir un sujet</AppText>
            <View style={styles.menuRight}>
              <AppText variant="muted" style={styles.menuHint}>
                {subjectLabel}
              </AppText>
              <Ionicons
                name={subjectOpen ? 'chevron-up' : 'chevron-forward'}
                size={18}
                color={colors.gold}
              />
            </View>
          </Pressable>

          {subjectOpen ? (
            <View style={styles.subjectSteps}>
              <AppText variant="muted" style={styles.stepHint}>
                1. Grand axe
              </AppText>
              <View style={styles.chips}>
                {roots.map((item) => (
                  <Chip
                    key={item.id}
                    label={item.name}
                    selected={axisId === item.id}
                    onPress={() => {
                      setAxisId(item.id);
                      setCategoryId('');
                    }}
                  />
                ))}
              </View>
              {axisId ? (
                <>
                  <AppText variant="muted" style={styles.stepHint}>
                    2. Sous-thématique
                  </AppText>
                  <View style={styles.chips}>
                    {leaves.map((item) => (
                      <Chip
                        key={item.id}
                        label={item.name}
                        selected={categoryId === item.id || categoryId === item.slug}
                        onPress={() => {
                          setCategoryId(item.slug);
                          setSubjectOpen(false);
                        }}
                      />
                    ))}
                  </View>
                </>
              ) : null}
            </View>
          ) : null}

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Règles de la communauté"
            onPress={() => setRulesOpen((open) => !open)}
            style={styles.menuRow}
            testID="compose-rules"
          >
            <AppText style={styles.menuLabel}>Règles de la communauté</AppText>
            <Ionicons
              name={rulesOpen ? 'chevron-up' : 'chevron-forward'}
              size={18}
              color={colors.gold}
            />
          </Pressable>

          {rulesOpen ? (
            <AppText variant="muted" style={styles.rulesText}>
              Tes idées peuvent être contestées. Ta personne doit être respectée. Sois
              respectueux, argumente avec des idées et accepte la contradiction.
            </AppText>
          ) : (
            <AppText variant="muted" style={styles.rulesHint}>
              Sois respectueux, argumente avec des idées et accepte la contradiction.
            </AppText>
          )}

          <View style={styles.menuRow}>
            <AppText style={[styles.menuLabel, styles.menuLabelDisabled]}>Anonyme</AppText>
            <Switch
              accessibilityLabel="Anonyme"
              value={false}
              disabled
              testID="compose-anonymous"
              trackColor={{ false: colors.line, true: colors.gold }}
              thumbColor={colors.muted}
            />
          </View>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Publier"
        accessibilityState={{ disabled: create.isPending }}
        disabled={create.isPending}
        onPress={submit}
        style={styles.publish}
        testID="button-Publier"
      >
        <AppText style={styles.publishLabel}>
          {create.isPending ? 'Publication…' : 'Publier'}
        </AppText>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  iconBtn: {
    width: tapMin,
    height: tapMin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    marginBottom: 0,
    fontSize: 22,
    lineHeight: 28,
    color: colors.gold,
  },
  body: {
    flex: 1,
  },
  promptInput: {
    minHeight: 140,
    color: colors.ink,
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 34,
    textAlignVertical: 'top',
    marginBottom: spacing.xl,
  },
  modes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  modeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    minHeight: tapMin - 4,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: 'transparent',
  },
  modeBtnActive: {
    backgroundColor: `${colors.gold}22`,
  },
  modeBtnDisabled: {
    borderColor: colors.line,
    opacity: 0.55,
  },
  modeLabel: {
    color: colors.gold,
    fontFamily: fonts.sansMedium,
    fontSize: 13,
  },
  modeLabelDisabled: {
    color: colors.muted,
  },
  previewBlock: {
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },
  preview: {
    width: '100%',
    height: 180,
    borderRadius: radius.xl,
    backgroundColor: colors.card,
  },
  menu: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
  },
  menuRow: {
    minHeight: tapMin + 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    paddingVertical: spacing.sm,
  },
  menuLabel: {
    color: colors.ink,
    fontFamily: fonts.sansMedium,
    fontSize: 15,
  },
  menuLabelDisabled: {
    color: colors.muted,
  },
  menuRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 1,
  },
  menuHint: {
    fontSize: 13,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },
  subjectSteps: {
    paddingBottom: spacing.md,
    gap: spacing.xs,
  },
  stepHint: {
    fontSize: 12,
    marginTop: spacing.sm,
  },
  rulesHint: {
    paddingVertical: spacing.md,
    fontSize: 13,
    lineHeight: 20,
  },
  rulesText: {
    paddingVertical: spacing.md,
    fontSize: 13,
    lineHeight: 20,
  },
  publish: {
    minHeight: tapMin + 8,
    borderRadius: radius.full,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  publishLabel: {
    color: colors.brandFg,
    fontFamily: fonts.sansBold,
    fontSize: 16,
  },
});
