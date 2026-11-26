import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';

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
import { getStyle } from '@/src/data/styles';
import { buildRenderPlan } from '@/src/services/export';
import { useProject } from '@/src/store/ProjectContext';
import { colors, radii, spacing } from '@/src/theme/colors';

export default function PreviewScreen() {
  const { project, subscription, runExport, isExporting } = useProject();
  const [lastMessage, setLastMessage] = useState<string | null>(null);
  const style = getStyle(project.styleId);
  const music = project.musicOptions.find((m) => m.id === project.musicId);
  const plan = buildRenderPlan(project);
  const isPro = subscription.plan !== 'free';

  const onExport = async () => {
    if (!isPro) {
      router.push('/paywall');
      return;
    }
    const result = await runExport();
    setLastMessage(result.message);
    Alert.alert(result.ok ? '导出' : '失败', result.message);
  };

  const onPreviewWatermark = async () => {
    const result = await runExport();
    setLastMessage(result.message);
    Alert.alert('预览导出', result.message);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Title>成片预览</Title>
        <Subtitle>
          时间线：日期排序 → 同城聚合 → 内容节奏匹配配乐。FFmpeg 成片管线将接在此计划之后。
        </Subtitle>

        <View style={styles.previewBox}>
          <Text style={styles.badge}>
            预览 {Math.round(project.previewDurationSec || plan.clips.reduce((s, c) => s + c.durationSec, 0))}s · 9:16
          </Text>
          <Text style={styles.previewTitle}>{project.name}</Text>
          <Muted>城市字幕与日期章节将烧录进成片</Muted>
        </View>

        <View style={styles.grid}>
          <Card>
            <Muted>风格</Muted>
            <Text style={styles.stat}>{style.name}</Text>
          </Card>
          <Card>
            <Muted>配乐</Muted>
            <Text style={styles.stat}>{music?.name ?? '未选择'}</Text>
          </Card>
          <Card>
            <Muted>素材</Muted>
            <Text style={styles.stat}>{project.clips.length} 段</Text>
          </Card>
          <Card>
            <Muted>特效</Muted>
            <Text style={styles.stat}>{project.selectedEffects.length} 项</Text>
          </Card>
        </View>

        <Card>
          <Text style={styles.planTitle}>渲染计划（调试）</Text>
          <Muted>{JSON.stringify(plan, null, 2).slice(0, 500)}…</Muted>
        </Card>

        {lastMessage ? (
          <Card>
            <Muted>{lastMessage}</Muted>
          </Card>
        ) : null}
      </ScrollView>

      <FooterBar>
        <PrimaryButton
          label={isPro ? '导出无水印' : '解锁无水印导出'}
          onPress={() => void onExport()}
          loading={isExporting}
        />
        <SecondaryButton
          label="导出带水印预览"
          onPress={() => void onPreviewWatermark()}
          disabled={isExporting}
        />
        <SecondaryButton label="返回" onPress={() => router.back()} />
      </FooterBar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.lg },
  previewBox: {
    height: 200,
    borderRadius: radii.lg,
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  badge: {
    alignSelf: 'flex-start',
    color: colors.onAccent,
    backgroundColor: colors.success,
    overflow: 'hidden',
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 12,
    fontWeight: '600',
  },
  previewTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 0,
    justifyContent: 'space-between',
  },
  stat: {
    color: colors.text,
    fontWeight: '600',
    marginTop: 4,
  },
  planTitle: {
    color: colors.text,
    fontWeight: '600',
    marginBottom: 6,
  },
});
