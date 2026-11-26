#!/usr/bin/env node
/**
 * DayClip API — FFmpeg render + vision tagging + music generation.
 * Secrets stay server-side: OPENAI_API_KEY, REPLICATE_API_TOKEN
 */
import cors from 'cors';
import express from 'express';
import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, promises as fs } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
import multer from 'multer';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname);
const TMP = path.join(ROOT, 'tmp');
const RENDERS = path.join(ROOT, 'public', 'renders');
const PORT = Number(process.env.PORT || 8787);
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
const OPENAI_BASE_URL = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN || '';

const FONT_CANDIDATES = [
  process.env.DAYCLIP_FONT,
  '/usr/share/fonts/truetype/wqy/wqy-microhei.ttc',
  '/usr/share/fonts/truetype/droid/DroidSansFallbackFull.ttf',
  '/System/Library/Fonts/PingFang.ttc',
  '/System/Library/Fonts/STHeiti Light.ttc',
].filter(Boolean);
const FONT_FILE = FONT_CANDIDATES.find((f) => existsSync(f)) || null;
const FONT_OPT = FONT_FILE ? `fontfile=${FONT_FILE}:` : '';

mkdirSync(TMP, { recursive: true });
mkdirSync(RENDERS, { recursive: true });

const app = express();
app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '25mb' }));
app.use('/renders', express.static(RENDERS));

const upload = multer({ dest: path.join(TMP, 'uploads') });

function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { ...opts });
    let stderr = '';
    child.stderr.on('data', (d) => {
      stderr += d.toString();
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve({ stderr });
      else reject(new Error(`${cmd} failed (${code}): ${stderr.slice(-800)}`));
    });
  });
}

function escapeDrawtext(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/:/g, '\\:')
    .replace(/'/g, "\\'")
    .replace(/%/g, '\\%');
}

async function makeClipSegment(inputPath, meta, outPath) {
  const duration = Math.max(1, Number(meta.durationSec) || 3);
  const isImage = /\.(jpg|jpeg|png|webp|heic|gif)$/i.test(inputPath) || meta.mediaType === 'image';
  const label = escapeDrawtext(`${meta.date || ''}  ${meta.city || ''}`.trim());
  const tags = escapeDrawtext(meta.tags || '');
  const draw =
    `drawtext=${FONT_OPT}text='${label}':fontsize=42:fontcolor=white:x=60:y=h-160:` +
    `box=1:boxcolor=black@0.45:boxborderw=16,` +
    `drawtext=${FONT_OPT}text='${tags}':fontsize=28:fontcolor=white:x=60:y=h-90:` +
    `box=1:boxcolor=black@0.35:boxborderw=12`;

  if (isImage || !existsSync(inputPath)) {
    // Color source fallback for demo:// or missing files
    const color = meta.color || '0x1A3A5C';
    if (!existsSync(inputPath)) {
      await run('ffmpeg', [
        '-y',
        '-f',
        'lavfi',
        '-i',
        `color=c=${color}:s=1080x1920:d=${duration}`,
        '-vf',
        draw,
        '-c:v',
        'libx264',
        '-pix_fmt',
        'yuv420p',
        '-t',
        String(duration),
        outPath,
      ]);
      return;
    }
    await run('ffmpeg', [
      '-y',
      '-loop',
      '1',
      '-i',
      inputPath,
      '-vf',
      `scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,${draw}`,
      '-c:v',
      'libx264',
      '-tune',
      'stillimage',
      '-pix_fmt',
      'yuv420p',
      '-t',
      String(duration),
      '-r',
      '30',
      outPath,
    ]);
    return;
  }

  await run('ffmpeg', [
    '-y',
    '-i',
    inputPath,
    '-vf',
    `scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,fps=30,${draw}`,
    '-c:v',
    'libx264',
    '-pix_fmt',
    'yuv420p',
    '-t',
    String(duration),
    '-an',
    outPath,
  ]);
}

function probeDuration(filePath) {
  return new Promise((resolve) => {
    const child = spawn('ffprobe', [
      '-v',
      'error',
      '-show_entries',
      'format=duration',
      '-of',
      'default=noprint_wrappers=1:nokey=1',
      filePath,
    ]);
    let out = '';
    child.stdout.on('data', (d) => {
      out += d.toString();
    });
    child.on('close', () => {
      const n = parseFloat(out.trim());
      resolve(Number.isFinite(n) ? n : 4);
    });
    child.on('error', () => resolve(4));
  });
}

async function mixBgm(videoPath, musicPath, outPath, watermark) {
  const duration = await probeDuration(videoPath);
  const vfilter = watermark
    ? `drawtext=${FONT_OPT}text='DayClip Preview':fontsize=36:fontcolor=white@0.55:x=w-tw-40:y=40`
    : 'null';

  let audioInput = musicPath;
  if (!audioInput || !existsSync(audioInput)) {
    audioInput = path.join(path.dirname(outPath), `tone-${Date.now()}.wav`);
    await run('ffmpeg', [
      '-y',
      '-f',
      'lavfi',
      '-i',
      `sine=frequency=196:sample_rate=44100:duration=${Math.max(1, duration)}`,
      '-af',
      'volume=0.07',
      audioInput,
    ]);
  }

  await run('ffmpeg', [
    '-y',
    '-i',
    videoPath,
    '-i',
    audioInput,
    '-filter_complex',
    `[0:v]${vfilter}[v];[1:a]volume=0.32,atrim=0:${duration},asetpts=PTS-STARTPTS[a]`,
    '-map',
    '[v]',
    '-map',
    '[a]',
    '-c:v',
    'libx264',
    '-c:a',
    'aac',
    '-t',
    String(duration),
    '-pix_fmt',
    'yuv420p',
    outPath,
  ]);
}

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    ffmpeg: true,
    vision: Boolean(OPENAI_API_KEY),
    music: Boolean(REPLICATE_API_TOKEN),
  });
});

/** FFmpeg true render */
app.post('/v1/render', upload.array('files', 24), async (req, res) => {
  const jobId = randomUUID();
  const workDir = path.join(TMP, jobId);
  mkdirSync(workDir, { recursive: true });
  try {
    const meta = JSON.parse(req.body.meta || '{}');
    const clips = Array.isArray(meta.clips) ? meta.clips : [];
    const watermark = Boolean(meta.watermark);
    const files = req.files || [];

    if (clips.length === 0 && files.length === 0) {
      return res.status(400).json({ ok: false, message: '没有可渲染的素材' });
    }

    const segments = [];
    const n = Math.max(clips.length, files.length, 1);
    for (let i = 0; i < n; i++) {
      const clipMeta = clips[i] || {
        durationSec: 3,
        date: new Date().toISOString().slice(0, 10),
        city: '未知地点',
        tags: '日常',
        mediaType: 'image',
        color: ['0x1A3A5C', '0x3D9CF0', '0x2E3A48', '0x3DBE7A'][i % 4],
      };
      const file = files[i];
      const inputPath = file?.path;
      const seg = path.join(workDir, `seg-${i}.mp4`);
      await makeClipSegment(inputPath, clipMeta, seg);
      segments.push(seg);
    }

    const listFile = path.join(workDir, 'list.txt');
    await fs.writeFile(
      listFile,
      segments.map((s) => `file '${s.replace(/'/g, "'\\''")}'`).join('\n'),
    );
    const concatPath = path.join(workDir, 'concat.mp4');
    await run('ffmpeg', [
      '-y',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      listFile,
      '-c',
      'copy',
      concatPath,
    ]);

    let musicPath = null;
    if (meta.musicUrl && String(meta.musicUrl).startsWith('http')) {
      musicPath = path.join(workDir, 'bgm.mp3');
      const audioRes = await fetch(meta.musicUrl);
      if (audioRes.ok) {
        const buf = Buffer.from(await audioRes.arrayBuffer());
        await fs.writeFile(musicPath, buf);
      } else {
        musicPath = null;
      }
    }

    const outName = `${jobId}.mp4`;
    const outPath = path.join(RENDERS, outName);
    await mixBgm(concatPath, musicPath, outPath, watermark);

    const proto = String(req.get('x-forwarded-proto') || req.protocol || 'http').split(',')[0].trim();
    const host = req.get('x-forwarded-host') || req.get('host');
    const base = `${proto}://${host}`;
    res.json({
      ok: true,
      message: watermark ? '已生成含水印成片' : '已生成无水印成片',
      outputUrl: `${base}/renders/${outName}`,
      jobId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, message: err.message || '渲染失败' });
  }
});

/** Vision content tagging — OpenAI-compatible */
app.post('/v1/vision', async (req, res) => {
  try {
    const { imageBase64, imageUrl, fileName } = req.body || {};
    if (!OPENAI_API_KEY) {
      return res.json({
        ok: true,
        source: 'heuristic',
        ...heuristicVision(fileName),
        note: '未配置 OPENAI_API_KEY，已回退启发式标签',
      });
    }

    const content = [
      {
        type: 'text',
        text:
          'Analyze this travel/daily photo or video frame. Reply JSON only: ' +
          '{"tags":["sea"|"sky"|"people"|"food"|"street"|"night"|"nature"|"indoor"|"motion"|"unknown"],' +
          '"summary":"short Chinese summary under 24 chars","title":"short Chinese title"}',
      },
    ];
    if (imageUrl) {
      content.push({ type: 'image_url', image_url: { url: imageUrl } });
    } else if (imageBase64) {
      content.push({
        type: 'image_url',
        image_url: {
          url: imageBase64.startsWith('data:')
            ? imageBase64
            : `data:image/jpeg;base64,${imageBase64}`,
        },
      });
    } else {
      return res.json({
        ok: true,
        source: 'heuristic',
        ...heuristicVision(fileName),
      });
    }

    const resp = await fetch(`${OPENAI_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: process.env.OPENAI_VISION_MODEL || 'gpt-4o-mini',
        messages: [{ role: 'user', content }],
        temperature: 0.2,
        response_format: { type: 'json_object' },
      }),
    });

    if (!resp.ok) {
      const text = await resp.text();
      console.error('vision error', text);
      return res.json({
        ok: true,
        source: 'heuristic',
        ...heuristicVision(fileName),
        note: '视觉 API 失败，已回退',
      });
    }

    const data = await resp.json();
    const raw = data.choices?.[0]?.message?.content || '{}';
    const parsed = JSON.parse(raw);
    res.json({
      ok: true,
      source: 'openai',
      tags: Array.isArray(parsed.tags) ? parsed.tags : ['unknown'],
      summary: parsed.summary || '日常片段',
      title: parsed.title,
    });
  } catch (err) {
    console.error(err);
    res.json({
      ok: true,
      source: 'heuristic',
      ...heuristicVision(req.body?.fileName),
      note: err.message,
    });
  }
});

function heuristicVision(fileName) {
  const name = String(fileName || '').toLowerCase();
  if (name.includes('sea') || name.includes('beach') || name.includes('海')) {
    return { tags: ['sea', 'sky'], summary: '海边 / 天空', title: '海边' };
  }
  if (name.includes('food') || name.includes('cafe') || name.includes('餐')) {
    return { tags: ['food', 'indoor'], summary: '餐饮 / 室内', title: '美食' };
  }
  if (name.includes('night') || name.includes('夜')) {
    return { tags: ['night', 'street'], summary: '夜景 / 街道', title: '夜色' };
  }
  return { tags: ['unknown'], summary: '日常片段', title: '日常' };
}

/** Music model — Replicate MusicGen, with mock fallback */
app.post('/v1/music', async (req, res) => {
  try {
    const { prompt, city = '旅程', count = 3 } = req.body || {};
    const basePrompt =
      prompt ||
      'warm documentary travel bed, instrumental, no vocals, soft electronic';

    if (!REPLICATE_API_TOKEN) {
      return res.json({
        ok: true,
        source: 'mock',
        prompt: basePrompt,
        tracks: mockTracks(city, basePrompt, count),
        note: '未配置 REPLICATE_API_TOKEN，返回可试听的占位曲目（无真实音频 URL）',
      });
    }

    // Replicate: meta/musicgen
    const create = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        Authorization: `Token ${REPLICATE_API_TOKEN}`,
        'Content-Type': 'application/json',
        Prefer: 'wait',
      },
      body: JSON.stringify({
        version:
          process.env.REPLICATE_MUSIC_VERSION ||
          '671ac645ce5e552cc63a54a2bbff63fcf798043055d2dac5fc9e36a837eedcfb',
        input: {
          prompt: basePrompt,
          duration: 15,
          model_version: 'stereo-melody-large',
          output_format: 'mp3',
        },
      }),
    });

    if (!create.ok) {
      const text = await create.text();
      console.error('music create failed', text);
      return res.json({
        ok: true,
        source: 'mock',
        prompt: basePrompt,
        tracks: mockTracks(city, basePrompt, count),
        note: '音乐模型调用失败，已回退 mock',
      });
    }

    let prediction = await create.json();
    // Poll if not finished
    for (let i = 0; i < 40 && prediction.status !== 'succeeded' && prediction.status !== 'failed'; i++) {
      await new Promise((r) => setTimeout(r, 1500));
      const poll = await fetch(`https://api.replicate.com/v1/predictions/${prediction.id}`, {
        headers: { Authorization: `Token ${REPLICATE_API_TOKEN}` },
      });
      prediction = await poll.json();
    }

    if (prediction.status !== 'succeeded' || !prediction.output) {
      return res.json({
        ok: true,
        source: 'mock',
        prompt: basePrompt,
        tracks: mockTracks(city, basePrompt, count),
        note: '音乐生成未完成，已回退 mock',
      });
    }

    const url = Array.isArray(prediction.output)
      ? prediction.output[0]
      : prediction.output;
    const tracks = [
      {
        id: `rep-${prediction.id}`,
        name: `${city}生成曲`,
        mood: '模型生成',
        bpm: 100,
        prompt: basePrompt,
        previewUri: url,
        source: 'generated',
      },
      ...mockTracks(city, basePrompt, Math.max(0, count - 1)).map((t, i) => ({
        ...t,
        id: `rep-alt-${i}`,
        name: `${city}变体 ${i + 1}`,
      })),
    ];

    res.json({ ok: true, source: 'replicate', prompt: basePrompt, tracks });
  } catch (err) {
    console.error(err);
    res.json({
      ok: true,
      source: 'mock',
      prompt: req.body?.prompt || '',
      tracks: mockTracks(req.body?.city || '旅程', req.body?.prompt || '', 3),
      note: err.message,
    });
  }
});

function mockTracks(city, prompt, count) {
  const templates = [
    { name: `${city}黄昏`, mood: '温暖 · 轻电子', bpm: 92, suffix: '' },
    { name: `${city}巷弄`, mood: '松弛 · 原声', bpm: 78, suffix: ', acoustic guitar' },
    { name: `${city}夜色`, mood: '活力 · 合成器', bpm: 118, suffix: ', night energy synth' },
  ];
  return templates.slice(0, count).map((t, i) => ({
    id: `mock-${Date.now()}-${i}`,
    name: t.name,
    mood: t.mood,
    bpm: t.bpm,
    prompt: `${prompt}${t.suffix}`,
    source: 'mock',
  }));
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`DayClip API on http://127.0.0.1:${PORT}`);
  console.log(
    `vision=${Boolean(OPENAI_API_KEY)} music=${Boolean(REPLICATE_API_TOKEN)}`,
  );
});
