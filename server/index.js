import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import nodemailer from 'nodemailer';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const RECIPIENT = process.env.FEEDBACK_TO_EMAIL || 'xlearner001@gmail.com';

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '100kb' }));

// Simple in-memory per-IP rate limiter (max 5 requests per 10 minutes)
const hits = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;

function checkRateLimit(ip) {
  const now = Date.now();
  const timestamps = (hits.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);
  if (timestamps.length >= MAX_HITS) return false;
  timestamps.push(now);
  hits.set(ip, timestamps);
  return true;
}

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/feedback', async (req, res) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(ip)) {
    return res.status(429).json({ error: 'Too many requests. Please wait a bit.' });
  }

  const {
    from_name = 'Anonymous Learner',
    from_email = 'Not provided',
    rating_number = '0',
    rating_stars = '☆☆☆☆☆ (0/5)',
    comments = 'No additional comments.',
    category = 'General',
    score = 'N/A',
    timestamp = new Date().toLocaleString(),
  } = req.body || {};

  const numRating = Number(rating_number);
  if (!Number.isFinite(numRating) || numRating < 1 || numRating > 5) {
    return res.status(400).json({ error: 'Valid star rating (1–5) is required.' });
  }

  try {
    await transporter.sendMail({
      from: `"QuizVerse Feedback" <${process.env.GMAIL_USER}>`,
      to: RECIPIENT,
      subject: `QuizVerse Feedback [${category}] — ${rating_stars}`,
      text: [
        `New QuizVerse Feedback`,
        `----------------------`,
        `Rating:    ${rating_stars}`,
        `Category:  ${category}`,
        `Score:     ${score}`,
        `Name:      ${String(from_name).slice(0, 100)}`,
        `Email:     ${String(from_email).slice(0, 120)}`,
        `Timestamp: ${timestamp}`,
        ``,
        `Comments:`,
        `${String(comments).slice(0, 1200)}`,
      ].join('\n'),
    });

    return res.json({ ok: true, message: `Feedback delivered to ${RECIPIENT}.` });
  } catch (err) {
    console.error('Feedback email error:', err);
    return res.status(500).json({ error: 'Failed to send email. Check Gmail credentials.' });
  }
});

app.listen(PORT, () => {
  console.log(`QuizVerse feedback server listening on http://localhost:${PORT}`);
});
