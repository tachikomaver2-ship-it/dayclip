# 日迹 DayClip

旅行/日常素材自动成片 App（React Native · Expo）。

把一天的照片/视频按 **日期 · 城市定位 · 内容标签 · AI 配乐 · 风格特效** 自动剪成竖屏成片。

## 当前进度

已完成：

- Expo Router 完整流程：首页 → 导入 → 素材理解 → 风格 → 配乐 → 预览 → 订阅
- 相册多选导入（`expo-image-picker` + EXIF）+ GPS 反查城市
- **本地 DayClip API**（`server/index.mjs`）
  1. **FFmpeg 真成片** `POST /v1/render` — 拼接、烧录日期/城市字幕、混 BGM、水印
  2. **视觉内容 API** `POST /v1/vision` — OpenAI-compatible 打标（无密钥回退启发式）
  3. **音乐模型** `POST /v1/music` — Replicate MusicGen（无 token 回退 mock）
- 订阅墙占位（可接 RevenueCat）

后续：

1. RevenueCat / App Store 订阅
2. TestFlight / 真机相册导出
3. 可选：原生 ffmpeg-kit 离线渲染

## 本地运行

需要系统已安装 `ffmpeg`。

```bash
npm install

# 终端 1：API（默认 http://127.0.0.1:8787）
npm run api

# 终端 2：App
npx expo start
# 或 Web：npx expo start --web
```

复制 `.env.example` → `.env` 后可填：

| 变量 | 用途 |
|------|------|
| `OPENAI_API_KEY` | 视觉打标（可选） |
| `REPLICATE_API_TOKEN` | MusicGen（可选） |
| `EXPO_PUBLIC_API_BASE_URL` | 真机/LAN 指向你的电脑 IP |

未配置密钥时：视觉回退文件名启发式，音乐回退 mock，**FFmpeg 成片仍可用**（演示素材用色块）。

## 演示路径

1. 打开 App → **新建成片**
2. **使用演示素材（厦门两日）** 或从相册选择
3. 检查/修改城市 → 选风格特效 → 生成配乐 → 预览
4. **导出带水印预览** → 生成 MP4（Web 可直接播放）
5. 订阅页可在开发模式直接解锁 Pro

## 目录

```
app/                 # Expo Router 页面
server/              # FFmpeg / vision / music API
src/
  components/        # UI
  data/              # 风格 / 演示素材
  services/          # api / enrich / vision / music / export
  store/             # 项目状态
  theme/
  types/
```

## 技术栈

- Expo SDK 58 · React Native · TypeScript · Expo Router
- Node Express + 系统 FFmpeg
- OpenAI Vision（可选）· Replicate MusicGen（可选）

## License

Private — all rights reserved unless otherwise stated.
