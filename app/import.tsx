import * as ImagePicker from 'expo-image-picker';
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
import { DEMO_CLIPS } from '@/src/data/demoClips';
import { useProject } from '@/src/store/ProjectContext';
import { colors, fonts, spacing } from '@/src/theme/colors';

export default function ImportScreen() {
  const { project, importAndEnrich, setClipsFromDemo, isEnriching } = useProject();
  const [pickedCount, setPickedCount] = useState(0);

  const pickFromLibrary = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('需要相册权限', '请允许访问照片以导入素材。');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsMultipleSelection: true,
      selectionLimit: 20,
      exif: true,
      quality: 1,
    });

    if (result.canceled || result.assets.length === 0) return;

    setPickedCount(result.assets.length);
    await importAndEnrich(
      result.assets.map((a) => ({
        uri: a.uri,
        fileName: a.fileName,
        mediaType: a.type === 'video' ? 'video' : 'image',
        duration: a.duration != null ? a.duration / 1000 : null,
        width: a.width,
        height: a.height,
        exif: a.exif as Record<string, unknown> | null,
      })),
    );
    router.push('/enrich');
  };

  const useDemo = () => {
    setClipsFromDemo(DEMO_CLIPS);
    setPickedCount(DEMO_CLIPS.length);
    router.push('/enrich');
  };

  const count =
    project.clips.length > 0
      ? project.clips.length
      : pickedCount > 0
        ? pickedCount
        : 0;

  return (
    <Screen ambient>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Title>导入这一天</Title>
        <Subtitle>
          读取拍摄日期与 GPS 城市；没有定位时，下一步仍可手改地名。
        </Subtitle>

        <Card tone="accent">
          <Text style={styles.countNum}>{count || '—'}</Text>
          <Text style={styles.countLabel}>
            {count ? '段素材已就绪' : '尚未选择素材'}
          </Text>
          <Muted>同一旅程 4–12 段最顺手</Muted>
        </Card>

        <Card tone="quiet">
          <Text style={styles.tipTitle}>怎么选更好</Text>
          <Muted>
            优先带日期与定位的原图。过长视频会在后续版本自动抽高光；现在可用演示素材先走完全流程。
          </Muted>
        </Card>
      </ScrollView>

      <FooterBar>
        <PrimaryButton
          label="从相册选择"
          onPress={() => void pickFromLibrary()}
          loading={isEnriching}
        />
        <SecondaryButton label="使用厦门演示素材" onPress={useDemo} />
        <SecondaryButton label="回首页" onPress={() => router.replace('/')} />
      </FooterBar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.lg },
  countNum: {
    color: colors.accent,
    fontFamily: fonts.displayBold,
    fontSize: 48,
    lineHeight: 56,
  },
  countLabel: {
    color: colors.text,
    fontFamily: fonts.bodySemi,
    fontSize: 16,
    marginBottom: 6,
  },
  tipTitle: {
    color: colors.text,
    fontFamily: fonts.bodySemi,
    fontSize: 15,
    marginBottom: 6,
  },
});
