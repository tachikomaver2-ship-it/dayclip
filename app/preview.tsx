import { router } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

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
import { getApiBaseUrl } from '@/src/services/api';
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
  const exportUri = project.lastExportUri;

  const onExport = async () => {
    if (!isPro) {
      router.push('/paywall');
      return;
    }
    const result = await runExport();
    setLastMessage(
      result.outputUri
        ? `${result.message}\n${result.outputUri}`
        : result.message,
    );
    Alert.alert(result.ok ? '导出完成' : '导出失败', result.message);
  };

  const onPreviewWatermark = async () => {
    const result = await runExport();
    setLastMessage(
      result.outputUri
        ? `${result.message}\n${result.outputUri}`
        : result.message,
    );
    Alert.alert(result.ok ? '预览成片' : '失败', result.message);
  };

  const openExport = () => {
    if (!exportUri) return;
    void Linking.openURL(exportUri);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Title>成片预览</Title>
        <Subtitle>
          调用本地 DayClip API（FFmpeg）拼接片段、烧录日期/城市字幕并混入配乐。
        </Subtitle>

        <View style={styles.previewBox}>
          <Text style={styles.badge}>
            预览{' '}
            {Math.round(
              project.previewDurationSec ||
                plan.clips.reduce((s, c) => s + c.durationSec, 0),
            )}
            s · 9:16
          </Text>
          <Text style={styles.previewTitle}>{project.name}</Text>
          <Muted>
            API：{getApiBaseUrl()}
            {exportUri ? ' · 成片已就绪' : ' · 尚未渲染'}
          </Muted>
        </View>

        {exportUri ? (
          <Card>
            <Text style={styles.planTitle}>成片已生成</Text>
            <Muted>{exportUri}</Muted>
            <Pressable onPress={openExport} style={styles.linkBtn}>
              <Text style={styles.linkText}>
                {Platform.OS === 'web' ? '打开 / 下载 MP4' : '打开成片链接'}
              </Text>
            </Pressable>
          </Card>
        ) : null}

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
          <Text style={styles.planTitle}>渲染计划</Text>
          <Muted>{JSON.stringify(plan, null, 2).slice(0, 420)}…</Muted>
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
          label={isExporting ? 'FFmpeg 渲染中…' : '导出带水印预览'}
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
  linkBtn: {
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  linkText: {
    color: colors.onAccent,
    fontWeight: '600',
  },
});
