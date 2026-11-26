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
  SectionLabel,
  Subtitle,
  Title,
} from '@/src/components/ui';
import { STYLES, getStyle } from '@/src/data/styles';
import { useProject } from '@/src/store/ProjectContext';
import { colors, fonts, spacing } from '@/src/theme/colors';
import type { StyleId } from '@/src/types/project';

export default function StyleScreen() {
  const { project, setStyle, toggleEffect } = useProject();
  const current = getStyle(project.styleId);

  return (
    <Screen ambient>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Title>成片气质</Title>
        <Subtitle>先定一种风格，再勾选要留下的特效。</Subtitle>

        {STYLES.map((style) => {
          const selected = project.styleId === style.id;
          return (
            <Card
              key={style.id}
              selected={selected}
              onPress={() => setStyle(style.id as StyleId)}
            >
              <Text style={styles.name}>{style.name}</Text>
              <Muted>{style.description}</Muted>
            </Card>
          );
        })}

        <SectionLabel>特效 · {current.name}</SectionLabel>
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
        <PrimaryButton label="生成配乐" onPress={() => router.push('/music')} />
        <SecondaryButton label="返回" onPress={() => router.back()} />
      </FooterBar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.lg },
  name: {
    color: colors.text,
    fontFamily: fonts.bodySemi,
    fontSize: 17,
    marginBottom: 4,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
});
