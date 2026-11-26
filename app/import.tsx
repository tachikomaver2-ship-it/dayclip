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
import { colors, spacing } from '@/src/theme/colors';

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

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Title>导入素材</Title>
        <Subtitle>
          将读取拍摄日期与 GPS 城市。无定位时仍可手动改城市名。
        </Subtitle>

        <Card>
          <Text style={styles.label}>已选素材</Text>
          <Muted>
            {project.clips.length > 0
              ? `${project.clips.length} 段（可继续重新选择）`
              : pickedCount > 0
                ? `${pickedCount} 段处理中`
                : '尚未选择'}
          </Muted>
        </Card>

        <Card>
          <Text style={styles.label}>建议</Text>
          <Muted>
            同一天或同一旅程的 4–12 段效果最好。视频过长会在后续版本自动截取高光。
          </Muted>
        </Card>
      </ScrollView>

      <FooterBar>
        <PrimaryButton
          label="从相册选择"
          onPress={pickFromLibrary}
          loading={isEnriching}
        />
        <SecondaryButton label="使用演示素材（厦门两日）" onPress={useDemo} />
        <SecondaryButton label="返回首页" onPress={() => router.replace('/')} />
      </FooterBar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: spacing.lg },
  label: {
    color: colors.text,
    fontWeight: '600',
    marginBottom: 4,
  },
});
