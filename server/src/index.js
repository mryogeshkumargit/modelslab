import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import axios from 'axios';

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(morgan('dev'));

const MODELSLAB_API_KEY = process.env.MODELSLAB_API_KEY || process.env.MODELslab_API_KEY || '';
const TEXT_COMPLETION_ENDPOINT = process.env.TEXT_COMPLETION_ENDPOINT || '';
const IMAGE_TEXT2IMG_ENDPOINT = process.env.IMAGE_TEXT2IMG_ENDPOINT || 'https://modelslab.com/api/v6/realtime/text2img';
const IMAGE_IMG2IMG_ENDPOINT = process.env.IMAGE_IMG2IMG_ENDPOINT || 'https://modelslab.com/api/v6/images/img2img';
const TTS_ENDPOINT = process.env.TTS_ENDPOINT || '';
const VIDEO_T2V_ENDPOINT = process.env.VIDEO_T2V_ENDPOINT || 'https://api.aimlapi.com/v2/generate/video/luma-ai/generation';
const VIDEO_FETCH_ENDPOINT = process.env.VIDEO_FETCH_ENDPOINT || 'https://api.aimlapi.com/v2/generate/video/luma-ai/generation';

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.post('/api/text', async (req, res) => {
  try {
    if (!TEXT_COMPLETION_ENDPOINT) return res.status(500).json({ error: 'TEXT_COMPLETION_ENDPOINT not set' });
    const { payload } = req.body;
    const r = await axios.post(TEXT_COMPLETION_ENDPOINT, payload, {
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${MODELSLAB_API_KEY}` }
    });
    res.json(r.data);
  } catch (e) {
    res.status(500).json({ error: e?.response?.data || e.message });
  }
});

app.post('/api/images/text2img', async (req, res) => {
  try {
    const { prompt, negative_prompt = 'bad quality', width = 512, height = 512, samples = 1, base64 = false } = req.body;
    const body = { key: MODELSLAB_API_KEY, prompt, negative_prompt, width: String(width), height: String(height), safety_checker: false, seed: null, samples, base64 };
    const r = await axios.post(IMAGE_TEXT2IMG_ENDPOINT, body, { headers: { 'Content-Type': 'application/json' } });
    res.json(r.data);
  } catch (e) {
    res.status(500).json({ error: e?.response?.data || e.message });
  }
});

app.post('/api/images/img2img', async (req, res) => {
  try {
    const { init_image, prompt, strength = 0.6, width = 512, height = 512 } = req.body;
    const body = { key: MODELSLAB_API_KEY, init_image, prompt, width: String(width), height: String(height), strength };
    const r = await axios.post(IMAGE_IMG2IMG_ENDPOINT, body, { headers: { 'Content-Type': 'application/json' } });
    res.json(r.data);
  } catch (e) {
    res.status(500).json({ error: e?.response?.data || e.message });
  }
});

app.post('/api/tts', async (req, res) => {
  try {
    if (!TTS_ENDPOINT) return res.status(500).json({ error: 'TTS_ENDPOINT not set' });
    const { text, voice_id, language = 'english', speed = 1.0 } = req.body;
    const body = { key: MODELSLAB_API_KEY, text, voice_id, language, speed };
    const r = await axios.post(TTS_ENDPOINT, body, { headers: { 'Content-Type': 'application/json' } });
    res.json(r.data);
  } catch (e) {
    res.status(500).json({ error: e?.response?.data || e.message });
  }
});

app.post('/api/video/text2video', async (req, res) => {
  try {
    const { prompt, aspect_ratio = '16:9', loop = false } = req.body;
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${MODELSLAB_API_KEY}` };
    const create = await axios.post(VIDEO_T2V_ENDPOINT, { generation_type: 'video', prompt, aspect_ratio, loop }, { headers });
    res.json(create.data);
  } catch (e) {
    res.status(500).json({ error: e?.response?.data || e.message });
  }
});

app.get('/api/video/fetch', async (req, res) => {
  try {
    const { generation_id, state } = req.query;
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${MODELSLAB_API_KEY}` };
    const r = await axios.get(VIDEO_FETCH_ENDPOINT, { params: { generation_id, state }, headers });
    res.json(r.data);
  } catch (e) {
    res.status(500).json({ error: e?.response?.data || e.message });
  }
});

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`API server on http://localhost:${port}`));
