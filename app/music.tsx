import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

import {
  Card,
  FooterBar,
  Muted,
  PrimaryButton,
  Screen,
  SecondaryButton,
  StepBar,
  Subtitle,
  Title,
} from '@/src/components/ui';
import { useProject } from '@/src/store/ProjectContext';
import { colors, fonts, spacing } from '@/src/theme/colors';

export default function MusicScreen() {
  const { project, isGeneratingMusic, regenerateMusic, selectMusic } =
    useProject();

  useFocusEffect(
    useCallback(() => {
      if (project.musicOptions.length === 0 && project.clips.length > 0) {
        void regenerateMusic();
      }
    }, [project.clips.length, project.musicOptions.length, regenerateMusic]),
  );

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <StepBar current={4} />
        <Title>旅途配乐</Title>
        <Subtitle>
          根据城市与画面生成提示词，再交给音乐模型（无密钥时回退占位曲）。
        </Subtitle>

        <Card tone="quiet">
          <Text style={styles.label}>提示词</Text>
          <Muted>{project.musicPrompt || '生成中…'}</Muted>
        </Card>

        {project.musicOptions.map((track) => (
          <Card
            key={track.id}
            selected={project.musicId === track.id}
            onPress={() => selectMusic(track.id)}
          >
            <Text style={styles.name}>{track.name}</Text>
            <Muted>
              {track.mood} · {track.bpm} BPM · {track.source}
            </Muted>
          </Card>
        ))}
      </ScrollView>

      <FooterBar>
        <SecondaryButton
          label={isGeneratingMusic ? '生成中…' : '再生成 3 条'}
          onPress={() => void regenerateMusic()}
          disabled={isGeneratingMusic}
        />
        <PrimaryButton
          label="预览成片"
          onPress={() => router.push('/preview')}
          disabled={!project.musicId}
        />
        <SecondaryButton label="返回" onPress={() => router.back()} />
      </FooterBar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.md },
  label: {
    color: colors.text,
    fontFamily: fonts.bodySemi,
    marginBottom: 4,
  },
  name: {
    color: colors.text,
    fontFamily: fonts.bodySemi,
    fontSize: 17,
    marginBottom: 4,
  },
});
