# 日迹 DayClip

旅行/日常素材自动成片 App（React Native · Expo）。

把一天的照片/视频按 **日期 · 城市定位 · 内容标签 · AI 配乐 · 风格特效** 自动剪成竖屏成片。

## 当前进度（MVP 骨架）

已完成：

- Expo Router 完整流程：首页 → 导入 → 素材理解 → 风格 → 配乐 → 预览 → 订阅
- 相册多选导入（`expo-image-picker` + EXIF）
- GPS 反查城市（`expo-location`）
- 内容标签启发式（可替换视觉 API）
- AI 配乐 mock（可替换 Suno/Udio/自建模型）
- 导出计划生成（FFmpeg 管线占位）
- 订阅墙占位（可接 RevenueCat）

两周后续：

1. `ffmpeg-kit` 真成片（字幕烧录 + BGM 混音）
2. 视觉内容识别 API
3. 真实音乐生成 API
4. RevenueCat / App Store 订阅
5. TestFlight

## 本地运行

```bash
npm install
npx expo start
```

- 按 `i` / `a` 打开模拟器，或扫码用 Expo Go
- Web：`npx expo start --web`（演示素材可用；相册能力以真机为准）

## 演示路径

1. 打开 App → **新建成片**
2. **使用演示素材（厦门两日）** 或从相册选择
3. 检查/修改城市 → 选风格特效 → 生成配乐 → 预览
4. 订阅页可在开发模式直接解锁 Pro

## 目录

```
app/                 # Expo Router 页面
src/
  components/        # UI
  data/              # 风格 / 演示素材
  services/          # enrich / music / export
  store/             # 项目状态
  theme/             # 颜色与间距
  types/             # 类型
```

## 技术栈

- Expo SDK 58 · React Native · TypeScript
- Expo Router
- expo-image-picker · expo-location · expo-av

## License

Private — all rights reserved unless otherwise stated.
