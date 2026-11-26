import type { StyleDefinition } from '@/src/types/project';

export const STYLES: StyleDefinition[] = [
  {
    id: 'travel',
    name: '旅行记录',
    description: '时间线 + 城市字幕 + 柔和转场',
    effects: ['城市标题卡', '淡入淡出', '胶片颗粒'],
  },
  {
    id: 'beat',
    name: '卡点短片',
    description: '按音乐节拍硬切，适合竖屏发布',
    effects: ['节拍切镜', '缩放 punch-in', '速度波动'],
  },
  {
    id: 'cinema',
    name: '电影感',
    description: '宽画幅感、低饱和、慢推镜头',
    effects: ['letterbox', '色调统一', '慢动作点缀'],
  },
  {
    id: 'diary',
    name: '日记体',
    description: '日期章节 + 手写风字幕 + 内容标签',
    effects: ['日期章节', '手写字幕', '标签浮层'],
  },
];

export function getStyle(id: string): StyleDefinition {
  return STYLES.find((s) => s.id === id) ?? STYLES[0];
}
