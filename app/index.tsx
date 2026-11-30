import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BrandMark,
  Card,
  FadeIn,
  FilmStage,
  Muted,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '@/src/components/ui';
import { useProject } from '@/src/store/ProjectContext';
import { colors, fonts, spacing } from '@/src/theme/colors';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { project, subscription, resetProject } = useProject();
  const hasDraft = project.clips.length > 0;

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: insets.top + spacing.sm,
            paddingBottom: insets.bottom + spacing.lg,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <FadeIn>
          <BrandMark size="lg" />
        </FadeIn>

        <FadeIn delay={60}>
          <FilmStage height={300}>
            <Text style={styles.kicker}>竖屏成片</Text>
            <View>
              <Text style={styles.heroLine}>把一天的碎片</Text>
              <Text style={styles.heroAccent}>剪成一段旅程</Text>
            </View>
            <Text style={styles.heroSupport}>
              日期 · 城市 · 画面 · 配乐，一口气完成
            </Text>
          </FilmStage>
        </FadeIn>

        <FadeIn delay={120}>
          <View style={styles.planRow}>
            <Text style={styles.planLabel}>当前计划</Text>
            <Text style={styles.planValue}>
              {subscription.plan === 'free'
                ? `免费 · 导出 ${subscription.exportsUsedThisMonth}/${subscription.exportQuota}`
                : `Pro · ${subscription.plan}`}
            </Text>
          </View>

          {hasDraft ? (
            <Card tone="accent" onPress={() => router.push('/enrich')}>
              <Text style={styles.draftName}>{project.name}</Text>
              <Muted>
                {project.clips.length} 段素材
                {project.musicId ? ' · 已配乐' : ' · 待配乐'}
              </Muted>
            </Card>
          ) : (
            <View style={styles.emptyHint}>
              <Muted>还没有草稿。导入照片或视频即可开始。</Muted>
            </View>
          )}
        </FadeIn>

        <FadeIn delay={180}>
          <View style={styles.actions}>
            <PrimaryButton
              label="新建成片"
              onPress={() => {
                resetProject();
                router.push('/import');
              }}
            />
            {hasDraft ? (
              <SecondaryButton
                label="继续当前草稿"
                onPress={() => router.push('/enrich')}
              />
            ) : null}
            <SecondaryButton
              label="查看订阅"
              onPress={() => router.push('/paywall')}
            />
          </View>
        </FadeIn>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
  kicker: {
    color: colors.accent,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    letterSpacing: 1,
  },
  heroLine: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 28,
    lineHeight: 38,
  },
  heroAccent: {
    color: colors.accent,
    fontFamily: fonts.displayBold,
    fontSize: 30,
    lineHeight: 40,
    marginTop: 4,
  },
  heroSupport: {
    color: colors.textSecondary,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
  },
  planRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  planLabel: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
  },
  planValue: {
    color: colors.textSecondary,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
  },
  draftName: {
    color: colors.text,
    fontFamily: fonts.bodySemi,
    fontSize: 17,
    marginBottom: 4,
  },
  emptyHint: {
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
  },
  actions: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
});
