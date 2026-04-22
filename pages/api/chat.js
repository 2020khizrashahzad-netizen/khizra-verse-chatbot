import axios from 'axios';
import multer from 'multer';
import fs from 'fs';
import path from 'path';

const upload = multer({
  storage: multer.diskStorage({
    destination: '/tmp',
    filename: (req, file, cb) => cb(null, `kv_${Date.now()}_${file.originalname}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
});

function runMiddleware(req, res, fn) {
  return new Promise((resolve, reject) => {
    fn(req, res, (result) => {
      if (result instanceof Error) reject(result);
      else resolve(result);
    });
  });
}

async function extractText(filePath, mimeType, originalName) {
  try {
    const ext = path.extname(originalName).toLowerCase();
    if (ext === '.txt' || mimeType === 'text/plain') {
      return fs.readFileSync(filePath, 'utf-8').slice(0, 4000);
    }
    if (ext === '.pdf' || mimeType === 'application/pdf') {
      try {
        const pdfParse = require('pdf-parse');
        const data = await pdfParse(fs.readFileSync(filePath));
        return data.text.slice(0, 4000);
      } catch {
        return '[PDF could not be read.]';
      }
    }
    if (['.jpg','.jpeg','.png','.gif','.webp'].includes(ext)) {
      return `[User uploaded an image: ${originalName}]`;
    }
    return `[User uploaded: ${originalName}]`;
  } catch {
    return '[File could not be read.]';
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  if (!process.env.GROQ_API_KEY) {
    return res.status(500).json({ error: 'GROQ_API_KEY missing. Add it to .env.local file.' });
  }

  let filePath = null;

  try {
    let userMessage = '';
    const contentType = req.headers['content-type'] || '';

    if (contentType.includes('multipart/form-data')) {
      await runMiddleware(req, res, upload.single('file'));
      const text = req.body?.message || '';
      if (req.file) {
        filePath = req.file.path;
        const fileText = await extractText(req.file.path, req.file.mimetype, req.file.originalname);
        userMessage = `${text}\n\n--- File: ${req.file.originalname} ---\n${fileText}`;
      } else {
        userMessage = text;
      }
    } else {
      const body = await new Promise((resolve, reject) => {
        let data = '';
        req.on('data', chunk => data += chunk);
        req.on('end', () => { try { resolve(JSON.parse(data)); } catch { reject(new Error('Invalid JSON')); } });
        req.on('error', reject);
      });
      userMessage = body.message || '';
    }

    if (!userMessage.trim()) return res.status(400).json({ error: 'Message is empty.' });

    const prompt = `SYSTEM: You are Khizra-Verse, a brilliant and friendly AI assistant. You MUST respond ONLY with valid JSON in this exact format — no extra text, no markdown, no backticks:
{
  "summary": "One clear sentence summarizing your answer",
  "key_points": ["Point 1", "Point 2", "Point 3"],
  "detailed_answer": "Full accurate explanation here. Be direct and helpful."
}

Rules:
- Return ONLY the JSON object. Nothing before or after it.
- key_points: array of 2-5 strings
- Be accurate, helpful, and friendly
- No hallucination — only answer what you know

USER: ${userMessage}`;

    const groqRes = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 1024,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json',
        },
        timeout: 30000,
      }
    );

    const raw = groqRes.data.choices[0]?.message?.content || '';

    let parsed;
    try {
      const clean = raw.replace(/```json\s*/gi, '').replace(/```/g, '').trim();
      parsed = JSON.parse(clean);
    } catch {
      parsed = {
        summary: 'Response received.',
        key_points: ['See the detailed answer below.'],
        detailed_answer: raw,
      };
    }

    return res.status(200).json({
      summary: parsed.summary || 'No summary.',
      key_points: Array.isArray(parsed.key_points) ? parsed.key_points : ['See answer below.'],
      detailed_answer: parsed.detailed_answer || raw,
    });

  } catch (err) {
    console.error('API Error:', err?.response?.data || err.message);
    if (err?.response?.status === 401) return res.status(401).json({ error: 'Invalid Groq API key.' });
    if (err?.response?.status === 429) return res.status(429).json({ error: 'Rate limit hit. Wait a moment.' });
    return res.status(500).json({ error: err?.response?.data?.error?.message || err.message || 'Server error.' });
  } finally {
    if (filePath && fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
}

export const config = { api: { bodyParser: false } };