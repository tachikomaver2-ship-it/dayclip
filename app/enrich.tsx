import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  Card,
  Field,
  FooterBar,
  Muted,
  PrimaryButton,
  Screen,
  SecondaryButton,
  Subtitle,
  Title,
} from '@/src/components/ui';
import { useProject } from '@/src/store/ProjectContext';
import { colors, fonts, spacing } from '@/src/theme/colors';

export default function EnrichScreen() {
  const { project, updateClipCity } = useProject();

  if (project.clips.length === 0) {
    return (
      <Screen ambient>
        <Title>还没有素材</Title>
        <Subtitle>请先导入相册或演示素材。</Subtitle>
        <PrimaryButton label="去导入" onPress={() => router.replace('/import')} />
      </Screen>
    );
  }

  return (
    <Screen ambient>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Title>读懂这些片段</Title>
        <Subtitle>
          已排好日期、反查城市，并用视觉 API 打标（无密钥时用启发式）。地名可改。
        </Subtitle>

        {project.clips.map((clip, index) => (
          <Card key={clip.id}>
            <View style={styles.head}>
              <Text style={styles.index}>{String(index + 1).padStart(2, '0')}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.clipTitle}>{clip.title}</Text>
                <Muted>
                  {clip.mediaType === 'video' ? '视频' : '照片'}
                  {clip.durationSec ? ` · ${clip.durationSec.toFixed(0)}s` : ''}
                  {' · '}
                  {clip.capturedAt.slice(0, 10)}
                </Muted>
              </View>
            </View>
            <Text style={styles.tag}>{clip.contentSummary}</Text>
            <Text style={styles.fieldLabel}>地点</Text>
            <Field
              value={clip.cityLabel}
              onChangeText={(text) => updateClipCity(clip.id, text)}
              placeholder="城市 · 区域"
            />
          </Card>
        ))}
      </ScrollView>

      <FooterBar>
        <PrimaryButton label="选择风格" onPress={() => router.push('/style')} />
        <SecondaryButton label="返回" onPress={() => router.back()} />
      </FooterBar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.lg },
  head: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  index: {
    color: colors.accent,
    fontFamily: fonts.display,
    fontSize: 22,
    width: 36,
  },
  clipTitle: {
    color: colors.text,
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    marginBottom: 2,
  },
  tag: {
    color: colors.sea,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    marginBottom: spacing.sm,
  },
  fieldLabel: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 12,
    marginBottom: 6,
  },
});
