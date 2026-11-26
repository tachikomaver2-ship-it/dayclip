import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  Card,
  Muted,
  PrimaryButton,
  Screen,
  SecondaryButton,
  Subtitle,
  Title,
} from '@/src/components/ui';
import { useProject } from '@/src/store/ProjectContext';
import { colors, spacing } from '@/src/theme/colors';

export default function HomeScreen() {
  const { project, subscription, resetProject } = useProject();
  const hasDraft = project.clips.length > 0;

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <Text style={styles.brand}>日迹 DayClip</Text>
          <Title>把一天的碎片，自动剪成片</Title>
          <Subtitle>
            日期排序 · 城市定位 · 内容理解 · AI 配乐 · 风格特效
          </Subtitle>
        </View>

        <Card>
          <Text style={styles.cardTitle}>当前订阅</Text>
          <Muted>
            {subscription.plan === 'free'
              ? `免费版 · 本月导出 ${subscription.exportsUsedThisMonth}/${subscription.exportQuota}`
              : `Pro · ${subscription.plan}`}
          </Muted>
        </Card>

        {hasDraft ? (
          <Card
            onPress={() => router.push('/enrich')}
            selected
          >
            <Text style={styles.cardTitle}>{project.name}</Text>
            <Muted>
              {project.clips.length} 段素材 · {project.styleId} ·{' '}
              {project.musicId ? '已配乐' : '未配乐'}
            </Muted>
          </Card>
        ) : (
          <Card>
            <Text style={styles.cardTitle}>还没有草稿</Text>
            <Muted>从相册导入一天的照片/视频，开始自动成片。</Muted>
          </Card>
        )}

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
            label="查看订阅方案"
            onPress={() => router.push('/paywall')}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: {
    paddingBottom: spacing.xxl,
    flexGrow: 1,
  },
  hero: {
    marginBottom: spacing.lg,
  },
  brand: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '600',
    marginBottom: spacing.sm,
    letterSpacing: 0.5,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  actions: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
});
