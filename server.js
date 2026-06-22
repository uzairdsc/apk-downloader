const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const gplay = require('google-play-scraper');

const app = express();
const PORT = process.env.PORT || 3000;
const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || '*';

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({
  origin: ALLOWED_ORIGIN === '*' ? true : ALLOWED_ORIGIN,
  methods: ['GET', 'HEAD', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(express.static('public'));

app.get('/health', (req, res) => {
  res.status(200).json({
    ok: true,
    service: 'apk-metadata-lookup',
    uptime: process.uptime(),
  });
});

// Basic rate limiter to avoid abuse
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 30, // limit each IP to 30 requests per windowMs
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// Simple in-memory cache with TTL
const cache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes

function setCache(key, value) {
  cache.set(key, { value, ts: Date.now() });
}

function getCache(key) {
  const item = cache.get(key);
  if (!item) return null;
  if (Date.now() - item.ts > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return item.value;
}

function extractPackageFromUrl(url) {
  try {
    const m = url.match(/id=([a-zA-Z0-9._]+)/);
    if (m) return m[1];
    const m2 = url.match(/\/store\/apps\/details\/(?:[^\/]*)id=([a-zA-Z0-9._]+)/);
    if (m2) return m2[1];
    return null;
  } catch (e) {
    return null;
  }
}

app.get('/api/lookup', async (req, res) => {
  try {
    const pkg = (req.query.package || req.query.pkg || '').trim();
    const url = (req.query.url || '').trim();

    let packageName = pkg;
    if (!packageName && url) {
      packageName = extractPackageFromUrl(url);
    }

    if (!packageName) {
      return res.status(400).json({ error: 'Please provide ?package=<package.name> or ?url=<play store url>' });
    }

    const cached = getCache(packageName);
    if (cached) {
      return res.json({ fromCache: true, data: cached });
    }

    // Use google-play-scraper with more options
    const data = await gplay.app({
      appId: packageName,
      country: 'us',
      throttle: 10,
      cache: false,
      timeout: 10000,
    });

    // Pick safe subset to return
    const subset = {
      appId: data.appId,
      title: data.title,
      url: data.url,
      icon: data.icon,
      developer: data.developer,
      developerId: data.developerId,
      description: data.description,
      summary: data.summary,
      score: data.score,
      scoreText: data.scoreText,
      installs: data.installs,
      minInstalls: data.minInstalls,
      priceText: data.priceText,
      free: data.free,
      size: data.size,
      updated: data.updated,
      version: data.version,
      androidVersionText: data.androidVersionText,
      contentRating: data.contentRating,
      hist: data.histogram,
      ratings: data.ratings,
      comments: data.comments && data.comments.slice(0,3),
    };

    setCache(packageName, subset);
    return res.json({ fromCache: false, data: subset });
  } catch (err) {
    console.error('Lookup error:', err);
    return res.status(500).json({ 
      error: 'Failed to fetch metadata', 
      details: err.message,
      stack: err.stack
    });
  }
});

app.listen(PORT, () => {
  console.log(`APK metadata lookup server started on port ${PORT}`);
});
