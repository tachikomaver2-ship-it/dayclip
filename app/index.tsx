import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BrandMark,
  Card,
  FadeIn,
  FilmFrame,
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
    <Screen ambient>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.xl },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <FadeIn>
          <BrandMark size="lg" />
        </FadeIn>

        <FadeIn delay={80}>
          <FilmFrame height={240}>
            <Text style={styles.frameBadge}>竖屏成片 · 9:16</Text>
            <View>
              <Text style={styles.heroLine}>把一天的碎片</Text>
              <Text style={styles.heroLineAccent}>自动剪成片</Text>
            </View>
            <Muted>
              日期 · 城市 · 画面 · 配乐，一次走完
            </Muted>
          </FilmFrame>
        </FadeIn>

        <FadeIn delay={140}>
          <View style={styles.metaRow}>
            <Text style={styles.metaKey}>订阅</Text>
            <Text style={styles.metaVal}>
              {subscription.plan === 'free'
                ? `免费 · 导出 ${subscription.exportsUsedThisMonth}/${subscription.exportQuota}`
                : `Pro · ${subscription.plan}`}
            </Text>
          </View>

          {hasDraft ? (
            <Card tone="accent" onPress={() => router.push('/enrich')}>
              <Text style={styles.draftName}>{project.name}</Text>
              <Muted>
                {project.clips.length} 段 · {project.musicId ? '已配乐' : '待配乐'}
              </Muted>
            </Card>
          ) : (
            <Card tone="quiet">
              <Text style={styles.draftName}>还没有草稿</Text>
              <Muted>导入一天的照片或视频，开始自动成片。</Muted>
            </Card>
          )}
        </FadeIn>

        <FadeIn delay={200}>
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
  scroll: {
    flexGrow: 1,
  },
  frameBadge: {
    alignSelf: 'flex-start',
    color: colors.accent,
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    letterSpacing: 0.4,
  },
  heroLine: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 36,
  },
  heroLineAccent: {
    color: colors.accent,
    fontFamily: fonts.displayBold,
    fontSize: 28,
    lineHeight: 38,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
    paddingHorizontal: 2,
  },
  metaKey: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
  },
  metaVal: {
    color: colors.textSecondary,
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
  },
  draftName: {
    color: colors.text,
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    marginBottom: 4,
  },
  actions: {
    marginTop: spacing.lg,
    gap: spacing.sm,
  },
});
