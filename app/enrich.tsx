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
import { colors, spacing } from '@/src/theme/colors';

export default function EnrichScreen() {
  const { project, updateClipCity } = useProject();

  if (project.clips.length === 0) {
    return (
      <Screen>
        <Title>还没有素材</Title>
        <Subtitle>请先导入相册或演示素材。</Subtitle>
        <PrimaryButton label="去导入" onPress={() => router.replace('/import')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Title>素材理解</Title>
        <Subtitle>
          已自动完成：日期排序 · 城市反查 · 视觉内容 API 打标（无密钥时回退启发式）。可手动修正城市。
        </Subtitle>

        {project.clips.map((clip, index) => (
          <Card key={clip.id}>
            <Text style={styles.clipTitle}>
              #{index + 1} {clip.title}
            </Text>
            <Muted>
              {clip.mediaType === 'video' ? '视频' : '照片'}
              {clip.durationSec ? ` · ${clip.durationSec.toFixed(0)}s` : ''}
            </Muted>
            <View style={styles.row}>
              <Text style={styles.meta}>日期</Text>
              <Text style={styles.value}>{clip.capturedAt.slice(0, 10)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.meta}>内容</Text>
              <Text style={styles.value}>{clip.contentSummary}</Text>
            </View>
            <Text style={[styles.meta, { marginTop: 8 }]}>地点</Text>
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
        <SecondaryButton label="返回导入" onPress={() => router.back()} />
      </FooterBar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.lg },
  clipTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  row: {
    marginTop: 8,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 12,
    marginBottom: 2,
  },
  value: {
    color: colors.textSecondary,
    fontSize: 14,
  },
});
