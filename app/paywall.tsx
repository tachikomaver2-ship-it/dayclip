import { router } from 'expo-router';
import { Alert, ScrollView, StyleSheet, Text } from 'react-native';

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
import { useProject } from '@/src/store/ProjectContext';
import { colors, fonts, spacing } from '@/src/theme/colors';
import type { SubscriptionState } from '@/src/types/project';

const PLANS: {
  id: SubscriptionState['plan'];
  title: string;
  price: string;
  desc: string;
  featured?: boolean;
}[] = [
  {
    id: 'yearly',
    title: '年订',
    price: '¥128 / 年',
    desc: '每月 30 次成片 · AI 音乐 60 首 · 无水印',
    featured: true,
  },
  {
    id: 'weekly',
    title: '周订',
    price: '¥18 / 周',
    desc: '适合旅行当周密集使用',
  },
  {
    id: 'lifetime',
    title: '终身',
    price: '¥298',
    desc: '基础额度含 AI 音乐；超额可加购',
  },
];

export default function PaywallScreen() {
  const { subscription, unlockPro } = useProject();

  const onSelect = (plan: SubscriptionState['plan']) => {
    unlockPro(plan);
    Alert.alert(
      '已解锁（开发模式）',
      `当前计划：${plan}。正式版将接入 App Store 订阅。`,
    );
    router.back();
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Title>解锁无水印成片</Title>
        <Subtitle>
          免费可预览带水印；Pro 提高配乐额度，并导出干净成片。
        </Subtitle>

        <Card tone="quiet">
          <Text style={styles.current}>当前 · {subscription.plan}</Text>
          <Muted>
            导出 {subscription.exportsUsedThisMonth}/{subscription.exportQuota} · 音乐{' '}
            {subscription.musicUsedThisMonth}/{subscription.musicQuota}
          </Muted>
        </Card>

        {PLANS.map((plan) => (
          <Card
            key={plan.id}
            tone={plan.featured ? 'accent' : 'default'}
            onPress={() => onSelect(plan.id)}
          >
            <Text style={styles.planTitle}>{plan.title}</Text>
            <Text style={styles.price}>{plan.price}</Text>
            <Muted>{plan.desc}</Muted>
          </Card>
        ))}
      </ScrollView>

      <FooterBar>
        <PrimaryButton
          label="开始年订（开发模式）"
          onPress={() => onSelect('yearly')}
        />
        <SecondaryButton label="先看带水印预览" onPress={() => router.back()} />
      </FooterBar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.md },
  current: {
    color: colors.text,
    fontFamily: fonts.bodySemi,
    marginBottom: 4,
  },
  planTitle: {
    color: colors.textSecondary,
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
    marginBottom: 4,
  },
  price: {
    color: colors.text,
    fontFamily: fonts.display,
    fontSize: 28,
    marginBottom: 4,
  },
});
