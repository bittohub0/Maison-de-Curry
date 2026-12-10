import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// In-memory sliding window rate limiter: max 6 submissions per 10 minutes per IP
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 6;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const prev = rateBuckets.get(ip) || [];
  const active = prev.filter((ts) => now - ts < RATE_WINDOW_MS);
  if (active.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, active);
    return true;
  }
  active.push(now);
  rateBuckets.set(ip, active);
  return false;
}

function stripUnsafeText(input: string): string {
  return input.replace(/[<>]/g, '').trim();
}

const enquirySchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email().max(200),
  phone: z.string().max(40).optional().default(''),
  eventDate: z.string().max(40).optional().default(''),
  guestCount: z.coerce.number().int().min(1).max(1000).optional().nullable(),
  enquiryType: z.enum(['contact', 'private-dining', 'event']).default('contact'),
  subject: z.string().max(160).optional().default(''),
  message: z.string().min(5).max(2500),
  website: z.string().optional().default(''), // Honeypot trap
});

const reservationSchema = z.object({
  guestName: z.string().trim().min(2).max(120),
  guestEmail: z.string().trim().email().max(200),
  guestPhone: z.string().trim().min(6).max(40),
  partySize: z.string().trim().min(1).max(30),
  seating: z.string().trim().min(2).max(120),
  timeSlot: z.string().trim().min(2).max(80),
  preferredDate: z.string().trim().min(8).max(40),
  specialNotes: z.string().max(1000).optional().default(''),
  website: z.string().optional().default(''), // Honeypot trap
});

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  app.use((_, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_, res) => {
    res.json({ status: 'ok', service: 'maison-de-curry' });
  });

  app.post('/api/enquiries/validate', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      return res.status(429).json({
        error: 'Too many enquiry submissions. Please wait a few minutes or contact +971 52 406 6183 directly.',
      });
    }

    const parsed = enquirySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Please check your enquiry fields and try again.',
      });
    }

    // Honeypot check: bots filling hidden "website" field get silently rejected
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return res.status(400).json({
        error: 'Automated submission rejected.',
      });
    }

    const sanitized = {
      name: stripUnsafeText(parsed.data.name),
      email: stripUnsafeText(parsed.data.email),
      phone: stripUnsafeText(parsed.data.phone || ''),
      eventDate: stripUnsafeText(parsed.data.eventDate || ''),
      guestCount: parsed.data.guestCount ?? null,
      enquiryType: parsed.data.enquiryType,
      subject: stripUnsafeText(parsed.data.subject || ''),
      message: stripUnsafeText(parsed.data.message),
    };

    return res.json({ ok: true, sanitized });
  });

  app.post('/api/reservations/validate', (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      return res.status(429).json({
        error: 'Too many reservation requests. Please wait a few minutes or contact +971 52 406 6183 directly.',
      });
    }

    const parsed = reservationSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        error: 'Please enter a valid name, email, phone number, and preferred date.',
      });
    }

    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return res.status(400).json({
        error: 'Automated submission rejected.',
      });
    }

    const sanitized = {
      guestName: stripUnsafeText(parsed.data.guestName).slice(0, 120),
      guestEmail: stripUnsafeText(parsed.data.guestEmail).slice(0, 200),
      guestPhone: stripUnsafeText(parsed.data.guestPhone).slice(0, 40),
      partySize: stripUnsafeText(parsed.data.partySize).slice(0, 30),
      seating: stripUnsafeText(parsed.data.seating).slice(0, 120),
      timeSlot: stripUnsafeText(parsed.data.timeSlot).slice(0, 80),
      preferredDate: stripUnsafeText(parsed.data.preferredDate).slice(0, 40),
      specialNotes: stripUnsafeText(parsed.data.specialNotes || '').slice(0, 1000),
    };

    return res.json({ ok: true, sanitized });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { maxAge: '7d' }));
    app.get('*', (_, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Maison de Curry server listening on port ${PORT}`);
  });
}

startServer();
