import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  Card,
  Chip,
  FooterBar,
  Muted,
  PrimaryButton,
  Screen,
  SecondaryButton,
  Subtitle,
  Title,
} from '@/src/components/ui';
import { STYLES, getStyle } from '@/src/data/styles';
import { useProject } from '@/src/store/ProjectContext';
import { colors, spacing } from '@/src/theme/colors';
import type { StyleId } from '@/src/types/project';

export default function StyleScreen() {
  const { project, setStyle, toggleEffect } = useProject();
  const current = getStyle(project.styleId);

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Title>风格 + 特效</Title>
        <Subtitle>选择成片模板，再勾选要启用的特效。</Subtitle>

        {STYLES.map((style) => (
          <Card
            key={style.id}
            selected={project.styleId === style.id}
            onPress={() => setStyle(style.id as StyleId)}
          >
            <Text style={styles.name}>{style.name}</Text>
            <Muted>{style.description}</Muted>
          </Card>
        ))}

        <Text style={styles.section}>特效（可多选）</Text>
        <View style={styles.chips}>
          {current.effects.map((effect) => (
            <Chip
              key={effect}
              label={effect}
              active={project.selectedEffects.includes(effect)}
              onPress={() => toggleEffect(effect)}
            />
          ))}
        </View>
      </ScrollView>

      <FooterBar>
        <PrimaryButton
          label="生成配乐"
          onPress={() => router.push('/music')}
        />
        <SecondaryButton label="返回" onPress={() => router.back()} />
      </FooterBar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.lg },
  name: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  section: {
    color: colors.textSecondary,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
    fontWeight: '600',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
