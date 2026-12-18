import express from "express";
import dotenv from "dotenv";
import connectDB from "./DB/db.js";
import Post from "./Post.js";
import Visitor from "./Visitor.js";
import { parseUserAgent } from "./device.js";
import cors from "cors";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import sanitizeHtml from "sanitize-html";
import mongoose from "mongoose";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, ".env") });

// ─── Majburiy muhit o'zgaruvchilari ────────────────────────────────────────
// Ilgari parol va JWT kalit uchun kodda "fallback" qiymatlar bor edi — bu
// .env yo'qolsa saytni ochiq qoldirardi. Endi ular bo'lmasa server ishlamaydi.
const REQUIRED_ENV = ["MONGO_URI", "ADMIN_PASSWORD", "JWT_SECRET"];
const missingEnv = REQUIRED_ENV.filter((key) => !process.env[key]);
if (missingEnv.length) {
  console.error(
    `❌ Quyidagi muhit o'zgaruvchilari topilmadi: ${missingEnv.join(", ")}`,
  );
  process.exit(1);
}

const JWT_SECRET = process.env.JWT_SECRET;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || "";

const app = express();
app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(helmet());

// ─── CORS ──────────────────────────────────────────────────────────────────
const allowedOrigins = new Set(
  [
    "https://akbaralix.vercel.app",
    "http://localhost:5173",
    "http://localhost:4173",
    "http://localhost:3000",
    ...(process.env.ALLOWED_ORIGINS || "").split(","),
  ]
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean),
);

// Bitta cors() konfiguratsiyasi preflight (OPTIONS) so'rovlarini ham
// qamrab oladi. Avvalgi `app.options(/(.*)/, cors())` barcha domenlarga
// ruxsat berib qo'yardi.
app.use(
  cors({
    origin: (origin, callback) => {
      callback(null, !origin || allowedOrigins.has(origin.replace(/\/$/, "")));
    },
    methods: ["GET", "POST", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "2mb" }));
// navigator.sendBeacon() cross-origin so'rovlarda faqat "text/plain" bilan
// ishonchli ishlaydi, shuning uchun visitor endpointlari uni ham qabul qiladi.
app.use("/api/visitor", express.text({ type: "text/plain", limit: "16kb" }));

connectDB();

// ─── Yordamchi funksiyalar ─────────────────────────────────────────────────
const str = (value, max = 300) =>
  typeof value === "string" ? value.slice(0, max) : "";

const parseBody = (req) => {
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body || {};
};

const safeEqual = (a, b) => {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
};

const header = (req, name) =>
  typeof req.headers[name] === "string" ? req.headers[name] : "";

const getLocationFromHeaders = (req) => ({
  country: header(req, "x-vercel-ip-country") || header(req, "cf-ipcountry"),
  region: header(req, "x-vercel-ip-country-region"),
  city: decodeURIComponentSafe(header(req, "x-vercel-ip-city")),
});

function decodeURIComponentSafe(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

const serverError = (res, label, error) => {
  console.error(`${label}:`, error);
  res.status(500).json({ success: false, message: "Serverda xatolik yuz berdi! ❌" });
};

// ─── Rate limiterlar ───────────────────────────────────────────────────────
const limiter = (max, message, windowMs = 15 * 60 * 1000) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
  });

const loginLimiter = limiter(
  5,
  "Juda ko'p xato urinishlar! Iltimos, 15 daqiqadan so'ng qayta urinib ko'ring. ❌",
);
const writeLimiter = limiter(
  30,
  "Me'yordan ortiq so'rov yuborildi. Iltimos, biroz kuting. ❌",
);
const contactLimiter = limiter(
  5,
  "Juda ko'p xabar yuborildi. Iltimos, keyinroq urinib ko'ring. ❌",
  60 * 60 * 1000,
);
const visitorLimiter = limiter(120, "Too many requests");

app.use("/api/", limiter(300, "Juda ko'p so'rov. Biroz kuting."));

// ─── JWT middleware ────────────────────────────────────────────────────────
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Ruxsat etilmadi! Avtorizatsiya belgisi (token) yo'q. ❌",
    });
  }

  try {
    req.admin = jwt.verify(authHeader.slice(7), JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Yaroqsiz yoki muddati o'tgan token! Qaytadan tizimga kiring. ❌",
    });
  }
};

// ─── Health ────────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ success: true, db: mongoose.connection.readyState === 1 });
});

// ─── Admin ─────────────────────────────────────────────────────────────────
app.post("/api/admin/login", loginLimiter, (req, res) => {
  const { password } = req.body || {};

  if (!password || typeof password !== "string") {
    return res
      .status(400)
      .json({ success: false, message: "Parol kiritilishi shart! ❌" });
  }

  if (!safeEqual(password, ADMIN_PASSWORD)) {
    return res.status(401).json({ success: false, message: "Xato parol! ❌" });
  }

  const token = jwt.sign({ role: "admin" }, JWT_SECRET, { expiresIn: "24h" });
  res.status(200).json({ success: true, message: "Xush kelibsiz! 🔓", token });
});

app.get("/api/admin/verify", authMiddleware, (req, res) => {
  res.status(200).json({ success: true, valid: true });
});

// ─── Aloqa formasi ─────────────────────────────────────────────────────────
// Telegram bot tokeni endi faqat serverda saqlanadi. Ilgari u VITE_ o'zgaruvchi
// orqali frontend bundle ichiga tushib, har kimga ko'rinib turardi.
app.post("/api/contact", contactLimiter, async (req, res) => {
  const name = str(req.body?.name, 100).trim();
  const email = str(req.body?.email, 150).trim();
  const message = str(req.body?.message, 3000).trim();

  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      success: false,
      message: "Iltimos, barcha maydonlarni to'g'ri to'ldiring.",
    });
  }

  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.error("TELEGRAM_BOT_TOKEN yoki TELEGRAM_CHAT_ID sozlanmagan");
    return res
      .status(503)
      .json({ success: false, message: "Xabar xizmati vaqtincha ishlamayapti." });
  }

  try {
    const tgResponse = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          // parse_mode ishlatilmaydi — foydalanuvchi matni HTML sifatida talqin qilinmasin
          text: `📩 Yangi xabar!\n👤 Ism: ${name}\n✉️ Email: ${email}\n💬 Xabar: ${message}`,
        }),
      },
    );

    if (!tgResponse.ok) {
      console.error("Telegram xatoligi:", await tgResponse.text());
      return res
        .status(502)
        .json({ success: false, message: "Xabarni yuborib bo'lmadi." });
    }

    res.json({ success: true });
  } catch (error) {
    serverError(res, "Contact xatoligi", error);
  }
});

// ─── Visitor tracking ──────────────────────────────────────────────────────
const buildVisitorUpdate = (req, body) => {
  const userAgent = str(body.userAgent, 500);
  const parsed = parseUserAgent(userAgent, {
    model: str(body.model, 60),
    platformVersion: str(body.platformVersion, 20),
  });
  const location = getLocationFromHeaders(req);
  return {
    sessionId: str(body.sessionId, 100),
    lastSeen: new Date(),
    lastPath: str(body.currentPath, 200) || "/",
    userAgent,
    browser: parsed.browser,
    os: parsed.os,
    deviceType: parsed.deviceType,
    deviceModel: parsed.deviceModel,
    deviceBrand: parsed.deviceBrand,
    deviceName: parsed.deviceName,
    osVersion: parsed.osVersion,
    platform: str(body.platform, 50),
    language: str(body.language, 20),
    screen: str(body.screen, 20),
    timezone: str(body.timezone, 60),
    country: location.country,
    region: location.region,
    city: location.city,
  };
};

// `req.ip` trust proxy orqali to'g'ri aniqlanadi; X-Forwarded-For sarlavhasini
// qo'lda o'qish uni soxtalashtirishga imkon berardi.
const visitorKey = (req, body) =>
  req.ip || `unknown-${str(body.sessionId, 100) || Date.now()}`;

app.post("/api/visitor/track", visitorLimiter, async (req, res) => {
  try {
    const body = parseBody(req);
    const ip = visitorKey(req, body);
    const now = new Date();

    await Visitor.findOneAndUpdate(
      { ip },
      {
        $set: buildVisitorUpdate(req, body),
        $setOnInsert: { ip, firstSeen: now },
        $inc: { visitCount: 1 },
      },
      { upsert: true },
    );

    // Ichki ma'lumotlarni (IP va h.k.) ochiq endpointdan qaytarmaymiz
    res.status(204).end();
  } catch (error) {
    serverError(res, "Visitor track xatoligi", error);
  }
});

app.post("/api/visitor/session", visitorLimiter, async (req, res) => {
  try {
    const body = parseBody(req);
    const ip = visitorKey(req, body);
    const now = new Date();
    // Klient endi har safar faqat oxirgi yuborilgandan beri o'tgan vaqtni
    // (delta) yuboradi. Bitta so'rovda 1 soatdan ortiq qo'shilmaydi.
    const delta = Math.min(Math.max(Number(body.durationMs) || 0, 0), 3_600_000);

    await Visitor.findOneAndUpdate(
      { ip },
      {
        $set: buildVisitorUpdate(req, body),
        $setOnInsert: { ip, firstSeen: now },
        $inc: { totalDurationMs: delta },
      },
      { upsert: true },
    );

    res.status(204).end();
  } catch (error) {
    serverError(res, "Visitor session xatoligi", error);
  }
});

app.get("/api/visitor", authMiddleware, async (req, res) => {
  try {
    const visitors = await Visitor.find().sort({ lastSeen: -1 }).limit(1000).lean();
    // Model maydonlari qo'shilishidan oldingi yozuvlar uchun saqlangan
    // User-Agent'dan qayta hisoblaymiz
    const data = visitors.map((v) => {
      if (v.deviceModel || !v.userAgent) return v;
      const p = parseUserAgent(v.userAgent);
      return {
        ...v,
        browser: p.browser,
        deviceModel: p.deviceModel,
        deviceBrand: p.deviceBrand,
        deviceName: p.deviceName,
        osVersion: v.osVersion || p.osVersion,
      };
    });
    res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    serverError(res, "Visitorlarni olishda xatolik", error);
  }
});

// ─── Postlar ───────────────────────────────────────────────────────────────
const SANITIZE_OPTIONS = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat([
    "img",
    "iframe",
    "h1",
    "h2",
    "u",
    "s",
    "span",
  ]),
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    img: ["src", "alt", "title", "width", "height"],
    iframe: ["src", "width", "height", "allowfullscreen"],
    span: ["class"],
    p: ["class"],
    li: ["class", "data-list"],
    ol: ["class"],
    a: ["href", "name", "target", "rel"],
  },
  allowedSchemesByTag: {
    img: ["data", "https"],
    iframe: ["https"],
  },
  // iframe faqat ishonchli video platformalardan
  allowedIframeHostnames: [
    "www.youtube.com",
    "youtube.com",
    "www.youtube-nocookie.com",
    "player.vimeo.com",
  ],
  transformTags: {
    a: sanitizeHtml.simpleTransform("a", { rel: "noopener noreferrer" }),
  },
};

const makeSlug = () => crypto.randomBytes(5).toString("base64url").slice(0, 7);

app.post("/api/post", authMiddleware, writeLimiter, async (req, res) => {
  try {
    const { sarlavha, rasm, matn } = req.body || {};

    if (!sarlavha || typeof sarlavha !== "string" || !sarlavha.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Sarlavha kiritilishi shart!" });
    }

    // Rasm ixtiyoriy, lekin kiritilgan bo'lsa to'g'ri https:// URL bo'lishi kerak
    const cleanRasm = typeof rasm === "string" ? rasm.trim() : "";
    if (cleanRasm && !/^https:\/\/\S+$/i.test(cleanRasm)) {
      return res.status(400).json({
        success: false,
        message: "Rasm URL-manzili https:// bilan boshlanishi kerak!",
      });
    }

    // Matn ixtiyoriy. Bo'sh Quill muharriri "<p><br></p>" qaytaradi —
    // bunday holatda bo'sh satr saqlanadi.
    let cleanMatn = sanitizeHtml(
      typeof matn === "string" ? matn.replace(/&nbsp;/g, " ") : "",
      SANITIZE_OPTIONS,
    );
    const hasText = cleanMatn.replace(/<[^>]*>/g, "").trim().length > 0;
    const hasMedia = /<(img|iframe)\b/i.test(cleanMatn);
    if (!hasText && !hasMedia) cleanMatn = "";
    const cleanSarlavha = sanitizeHtml(sarlavha.trim(), {
      allowedTags: [],
      allowedAttributes: {},
    }).slice(0, 200);

    // Slug va sana faqat serverda yaratiladi (klientga ishonmaymiz)
    let sluge = makeSlug();
    while (await Post.exists({ sluge })) sluge = makeSlug();

    const savedPost = await Post.create({
      sarlavha: cleanSarlavha,
      rasm: cleanRasm,
      matn: cleanMatn,
      data: new Date().toISOString(),
      sluge,
    });

    res.status(201).json({
      success: true,
      message: "Maqola muvaffaqiyatli saqlandi! 🎉",
      data: savedPost,
    });
  } catch (error) {
    serverError(res, "Saqlashda xatolik", error);
  }
});

// Ro'yxat uchun to'liq matn kerak emas — trafikni tejaymiz
app.get("/api/post", async (req, res) => {
  try {
    const posts = await Post.find({}, { matn: 0 }).sort({ data: -1 }).lean();
    res.status(200).json({ success: true, count: posts.length, data: posts });
  } catch (error) {
    serverError(res, "Postlarni olishda xatolik", error);
  }
});

// Bitta postni slug bo'yicha olish (avval frontend barcha postlarni yuklab,
// ichidan qidirardi)
app.get("/api/post/:slug", async (req, res) => {
  try {
    const post = await Post.findOne({ sluge: str(req.params.slug, 50) }).lean();
    if (!post) {
      return res.status(404).json({ success: false, message: "Maqola topilmadi" });
    }
    res.status(200).json({ success: true, data: post });
  } catch (error) {
    serverError(res, "Postni olishda xatolik", error);
  }
});

app.post("/api/post/view/:id", async (req, res) => {
  try {
    const postId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ success: false, message: "Yaroqsiz post ID ❌" });
    }

    const updatedPost = await Post.findByIdAndUpdate(
      postId,
      { $inc: { korildi: 1 } },
      { returnDocument: "after", projection: { korildi: 1 } },
    );

    if (!updatedPost) {
      return res.status(404).json({ success: false, message: "Post topilmadi" });
    }

    res.status(200).json({ success: true, views: updatedPost.korildi });
  } catch (error) {
    serverError(res, "View xatoligi", error);
  }
});

app.delete("/api/post/:id", authMiddleware, writeLimiter, async (req, res) => {
  try {
    const postId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(postId)) {
      return res.status(400).json({ success: false, message: "Yaroqsiz ID formati! ❌" });
    }

    const deleted = await Post.findByIdAndDelete(postId);
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Maqola topilmadi! ❌" });
    }

    res
      .status(200)
      .json({ success: true, message: "Maqola muvaffaqiyatli o'chirildi! 🎉" });
  } catch (error) {
    serverError(res, "O'chirishda xatolik", error);
  }
});

// ─── 404 va umumiy xato ishlovchi ─────────────────────────────────────────
app.use("/api", (req, res) => {
  res.status(404).json({ success: false, message: "Endpoint topilmadi" });
});

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Noto'g'ri JSON" });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ success: false, message: "So'rov hajmi juda katta" });
  }
  serverError(res, "Kutilmagan xato", err);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server ${PORT}-portda ishga tushdi 🚀`);
});
