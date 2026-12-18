// User-Agent va Client Hints asosida qurilma ma'lumotlarini aniqlash.
//
// Muhim: Chrome (110+) oddiy User-Agent'da telefon modelini "K" bilan
// almashtiradi. Haqiqiy model faqat brauzerning
// navigator.userAgentData.getHighEntropyValues(["model"]) orqali olinadi —
// uni klient alohida `model` maydonida yuboradi. iPhone/Safari modelni
// umuman bermaydi.

const clean = (value, max = 60) =>
  typeof value === "string" ? value.replace(/[^\w\s\-+.()/]/g, "").trim().slice(0, max) : "";

// Model kodining boshlanishiga qarab brend
const BRAND_RULES = [
  [/^(SM-|GT-|SC-|SCV|Galaxy)/i, "Samsung"],
  [/(Redmi|POCO|^Mi\s|^M\d{4}[A-Z]\d|^2\d{3}[0-9A-Z]{4,}|^22\d{6}|^23\d{6}|^24\d{6}|Xiaomi)/i, "Xiaomi"],
  [/^(RMX|realme)/i, "realme"],
  [/^(CPH|PH[A-Z]\d{3}|OPPO)/i, "OPPO"],
  [/^(V\d{4}|vivo|I\d{4})/i, "vivo"],
  [/Pixel/i, "Google"],
  [/(HUAWEI|^[A-Z]{3}-(L|AL|TL|LX|NX)\d)/i, "Huawei"],
  [/HONOR/i, "Honor"],
  [/^(TECNO|K[A-Z]\d|CK\d|CH\d|BG\d|LH\d)/i, "Tecno"],
  [/^(Infinix|X6\d{2}|X5\d{2})/i, "Infinix"],
  [/^(itel|A\d{3}L)/i, "itel"],
  [/^(moto|XT\d{4})/i, "Motorola"],
  [/^Nokia/i, "Nokia"],
  [/^(ONEPLUS|[A-Z]{2}\d{4}$|CPH2\d{3})/i, "OnePlus"],
  [/^(ASUS|ZS\d|ASUS_)/i, "ASUS"],
  [/^(LM-|LG-)/i, "LG"],
];

// Ko'p uchraydigan model kodlari → tijoriy nom (to'liq ro'yxat emas)
const MODEL_NAMES = {
  M2003J15SC: "Redmi Note 9",
  M2003J15SS: "Redmi Note 9",
  M2101K7AG: "Redmi Note 10",
  M2101K7BNY: "Redmi Note 10S",
  "21091116AG": "Redmi Note 11 Pro",
  "2201117TG": "Redmi Note 11",
  "2201117TY": "Redmi Note 11",
  "22101316G": "Redmi Note 12 Pro",
  "23021RAA2Y": "Redmi Note 12",
  "23129RAA4G": "Redmi Note 13",
  "2312DRAABG": "Redmi Note 13",
  "23106RN0DA": "Redmi 13C",
  "220333QAG": "Redmi 10C",
  "M2006C3LG": "Redmi 9A",
  "M2004J19G": "Redmi 9",
  "SM-A125F": "Galaxy A12",
  "SM-A135F": "Galaxy A13",
  "SM-A145F": "Galaxy A14",
  "SM-A155F": "Galaxy A15",
  "SM-A245F": "Galaxy A24",
  "SM-A256B": "Galaxy A25",
  "SM-A325F": "Galaxy A32",
  "SM-A346E": "Galaxy A34",
  "SM-A356E": "Galaxy A35",
  "SM-A515F": "Galaxy A51",
  "SM-A525F": "Galaxy A52",
  "SM-A536E": "Galaxy A53",
  "SM-A546E": "Galaxy A54",
  "SM-A556E": "Galaxy A55",
  "SM-G991B": "Galaxy S21",
  "SM-S901B": "Galaxy S22",
  "SM-S911B": "Galaxy S23",
  "SM-S918B": "Galaxy S23 Ultra",
  "SM-S921B": "Galaxy S24",
  "SM-S928B": "Galaxy S24 Ultra",
};

export function detectBrand(model = "") {
  if (!model) return "";
  const rule = BRAND_RULES.find(([re]) => re.test(model));
  return rule ? rule[1] : "";
}

function modelFromUA(ua) {
  // Masalan: "Linux; Android 11; M2003J15SC Build/RP1A..." yoki
  //          "Linux; arm_64; Android 11; M2003J15SC)"
  const m = ua.match(/Android\s[\d.]+;\s*(?:[a-z]{2}[-_][a-z]{2};\s*)?([^;)]+?)(?:\s+Build\/[^;)]*)?[;)]/i);
  const model = m ? m[1].trim() : "";
  // Chrome'ning yashirilgan qiymati va umumiy so'zlar model emas
  if (!model || /^(K|wv|Mobile|U|Linux)$/i.test(model)) return "";
  return model;
}

function osVersionFromUA(ua) {
  let m = ua.match(/Android\s([\d.]+)/i);
  if (m) return m[1];
  m = ua.match(/(?:iPhone|CPU) OS (\d+[_\d]*)/i);
  if (m) return m[1].replace(/_/g, ".");
  m = ua.match(/Windows NT ([\d.]+)/i);
  if (m) return { "10.0": "10/11", "6.3": "8.1", "6.2": "8", "6.1": "7" }[m[1]] || m[1];
  m = ua.match(/Mac OS X (\d+[_\d]*)/i);
  if (m) return m[1].replace(/_/g, ".");
  return "";
}

export function parseUserAgent(userAgent = "", hints = {}) {
  const ua = userAgent.toLowerCase();

  let browser = "Unknown";
  if (ua.includes("yabrowser/")) browser = "Yandex";
  else if (ua.includes("samsungbrowser/")) browser = "Samsung Internet";
  else if (ua.includes("edg/") || ua.includes("edga/")) browser = "Edge";
  else if (ua.includes("opr/") || ua.includes("opera")) browser = "Opera";
  else if (ua.includes("telegram")) browser = "Telegram";
  else if (ua.includes("instagram")) browser = "Instagram";
  else if (ua.includes("crios/") || ua.includes("chrome/")) browser = "Chrome";
  else if (ua.includes("fxios/") || ua.includes("firefox/")) browser = "Firefox";
  else if (ua.includes("safari/")) browser = "Safari";

  let os = "Unknown";
  if (ua.includes("windows nt")) os = "Windows";
  else if (ua.includes("android")) os = "Android";
  else if (ua.includes("iphone") || ua.includes("ipad")) os = "iOS";
  else if (ua.includes("mac os x")) os = "macOS";
  else if (ua.includes("linux")) os = "Linux";

  let deviceType = "Desktop";
  if (ua.includes("tablet") || ua.includes("ipad")) deviceType = "Tablet";
  else if (ua.includes("mobi") || ua.includes("iphone") || ua.includes("android"))
    deviceType = "Mobile";

  // Model: avval Client Hints (aniqroq), keyin User-Agent
  let deviceModel = clean(hints.model);
  if (/^K$/i.test(deviceModel)) deviceModel = "";
  if (!deviceModel) deviceModel = clean(modelFromUA(userAgent));
  if (!deviceModel && ua.includes("iphone")) deviceModel = "iPhone";
  if (!deviceModel && ua.includes("ipad")) deviceModel = "iPad";

  const deviceBrand =
    deviceModel === "iPhone" || deviceModel === "iPad" ? "Apple" : detectBrand(deviceModel);

  const deviceName = MODEL_NAMES[deviceModel.toUpperCase()] || MODEL_NAMES[deviceModel] || "";

  // OS versiyasi: Client Hints'dagi platformVersion Android'da aniq,
  // Windows'da esa 13+ → Windows 11 degani
  let osVersion = osVersionFromUA(userAgent);
  // Chrome'ning qisqartirilgan UA'si ("Android 10; K") versiyani soxta qilib
  // "10" deb ko'rsatadi — bunday holatda versiyani noma'lum deb hisoblaymiz
  if (/Android 10; K\)/.test(userAgent)) osVersion = "";
  const pv = clean(hints.platformVersion, 20);
  if (pv) {
    if (os === "Windows") {
      const major = parseInt(pv, 10);
      if (major >= 13) osVersion = "11";
      else if (major > 0) osVersion = "10";
    } else if (os === "Android" || os === "macOS") {
      osVersion = pv.replace(/\.0(\.0)?$/, "");
    }
  }

  return { browser, os, osVersion, deviceType, deviceModel, deviceBrand, deviceName };
}
