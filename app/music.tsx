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
  Subtitle,
  Title,
} from '@/src/components/ui';
import { useProject } from '@/src/store/ProjectContext';
import { colors, spacing } from '@/src/theme/colors';

export default function MusicScreen() {
  const {
    project,
    isGeneratingMusic,
    regenerateMusic,
    selectMusic,
  } = useProject();

  useFocusEffect(
    useCallback(() => {
      if (project.musicOptions.length === 0 && project.clips.length > 0) {
        void regenerateMusic();
      }
    }, [project.clips.length, project.musicOptions.length, regenerateMusic]),
  );

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Title>AI 配乐</Title>
        <Subtitle>
          根据城市氛围 + 内容标签 + 风格生成提示词，经 DayClip API 调用 Replicate
          MusicGen（未配置 token 时自动回退 mock）。
        </Subtitle>

        <Card>
          <Text style={styles.label}>自动提示词</Text>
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
          label={isGeneratingMusic ? '生成中…' : '重新生成 3 条'}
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
  scroll: { paddingBottom: spacing.lg },
  label: {
    color: colors.text,
    fontWeight: '600',
    marginBottom: 4,
  },
  name: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
});
