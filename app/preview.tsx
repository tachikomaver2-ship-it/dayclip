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
  FilmStage,
  FooterBar,
  Muted,
  PrimaryButton,
  Screen,
  SecondaryButton,
  StepBar,
  Subtitle,
  Title,
} from '@/src/components/ui';
import { getStyle } from '@/src/data/styles';
import { getApiBaseUrl } from '@/src/services/api';
import { buildRenderPlan } from '@/src/services/export';
import { useProject } from '@/src/store/ProjectContext';
import { colors, fonts, spacing } from '@/src/theme/colors';

export default function PreviewScreen() {
  const { project, subscription, runExport, isExporting } = useProject();
  const [lastMessage, setLastMessage] = useState<string | null>(null);
  const style = getStyle(project.styleId);
  const music = project.musicOptions.find((m) => m.id === project.musicId);
  const plan = buildRenderPlan(project);
  const isPro = subscription.plan !== 'free';
  const exportUri = project.lastExportUri;
  const duration = Math.round(
    project.previewDurationSec ||
      plan.clips.reduce((s, c) => s + c.durationSec, 0),
  );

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

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <StepBar current={5} />
        <Title>成片预览</Title>
        <Subtitle>FFmpeg 拼接、烧录字幕并混入配乐。</Subtitle>

        <FilmStage height={280}>
          <Text style={styles.badge}>{duration}s · 9:16</Text>
          <Text style={styles.previewTitle}>{project.name}</Text>
          <Muted>
            {exportUri ? '成片已就绪' : '尚未渲染'} ·{' '}
            {getApiBaseUrl().replace(/^https?:\/\//, '')}
          </Muted>
        </FilmStage>

        {exportUri ? (
          <Card tone="accent">
            <Text style={styles.planTitle}>打开成片</Text>
            <Muted>{exportUri}</Muted>
            <Pressable
              onPress={() => void Linking.openURL(exportUri)}
              style={styles.linkBtn}
            >
              <Text style={styles.linkText}>
                {Platform.OS === 'web' ? '打开 / 下载 MP4' : '打开链接'}
              </Text>
            </Pressable>
          </Card>
        ) : null}

        <View style={styles.stats}>
          {[
            ['风格', style.name],
            ['配乐', music?.name ?? '未选'],
            ['素材', `${project.clips.length} 段`],
            ['特效', String(project.selectedEffects.length)],
          ].map(([k, v]) => (
            <View key={k} style={styles.stat}>
              <Muted>{k}</Muted>
              <Text style={styles.statVal} numberOfLines={1}>
                {v}
              </Text>
            </View>
          ))}
        </View>

        {lastMessage ? (
          <Card tone="quiet">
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
  scroll: { paddingBottom: spacing.md },
  badge: {
    color: colors.accent,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
  },
  previewTitle: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 34,
  },
  planTitle: {
    color: colors.text,
    fontFamily: fonts.bodySemi,
    marginBottom: 6,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  stat: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.sm,
  },
  statVal: {
    color: colors.text,
    fontFamily: fonts.bodySemi,
    marginTop: 4,
    fontSize: 15,
  },
  linkBtn: {
    marginTop: spacing.sm,
    alignSelf: 'flex-start',
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 44,
    justifyContent: 'center',
  },
  linkText: {
    color: colors.onAccent,
    fontFamily: fonts.bodySemi,
  },
});
