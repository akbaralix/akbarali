import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { API_URL } from "../data/site";

const SESSION_KEY = "visitor_session_id";
const TRACKED_KEY = "visitor_tracked";
const HEARTBEAT_MS = 15000;

const storage = {
  get(key) {
    try {
      return sessionStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      sessionStorage.setItem(key, value);
    } catch {
      /* private rejim — e'tiborsiz qoldiramiz */
    }
  },
};

const getSessionId = () => {
  let id = storage.get(SESSION_KEY);
  if (!id) {
    id =
      (typeof crypto !== "undefined" && crypto.randomUUID?.()) ||
      `visitor-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    storage.set(SESSION_KEY, id);
  }
  return id;
};

// Telefon modeli: Chrome/Edge/Yandex (Android) uni faqat User-Agent
// Client Hints orqali beradi. Safari va Firefox'da bu API yo'q.
let deviceHints = { model: "", platformVersion: "" };
const deviceHintsReady = (async () => {
  try {
    const uad = navigator.userAgentData;
    if (uad?.getHighEntropyValues) {
      const h = await uad.getHighEntropyValues(["model", "platformVersion"]);
      deviceHints = { model: h.model || "", platformVersion: h.platformVersion || "" };
    }
  } catch {
    /* brauzer rad etdi — UA'dan aniqlanadi */
  }
})();

const buildPayload = (currentPath, durationMs = 0) => ({
  ...deviceHints,
  sessionId: getSessionId(),
  currentPath,
  durationMs,
  userAgent: navigator.userAgent || "",
  platform: navigator.userAgentData?.platform || navigator.platform || "",
  language: navigator.language || "",
  screen: `${window.screen?.width || 0}x${window.screen?.height || 0}`,
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "",
});

// "text/plain" — CORS preflight talab qilmaydigan tur. "application/json"
// bilan sendBeacon boshqa domendagi serverga ishonchli yetib bormas edi.
const send = (endpoint, payload) => {
  if (!API_URL) return;
  const url = `${API_URL}${endpoint}`;
  const body = JSON.stringify(payload);

  if (navigator.sendBeacon?.(url, new Blob([body], { type: "text/plain" }))) return;

  fetch(url, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body,
    keepalive: true,
  }).catch(() => {});
};

function VisitorTracker() {
  const location = useLocation();
  const pathRef = useRef("/");

  useEffect(() => {
    pathRef.current = `${location.pathname}${location.search}`;
  }, [location.pathname, location.search]);

  useEffect(() => {
    // Admin panelni statistikaga qo'shmaymiz
    if (window.location.pathname.startsWith("/admin")) return;

    if (!storage.get(TRACKED_KEY)) {
      storage.set(TRACKED_KEY, "1");
      // Model ma'lumoti tayyor bo'lishini kutamiz (odatda bir necha ms)
      deviceHintsReady.then(() =>
        send("/api/visitor/track", buildPayload(pathRef.current || window.location.pathname)),
      );
    }

    // Faqat sahifa ko'rinib turgan vaqt hisoblanadi va har safar
    // oxirgi yuborilgandan beri o'tgan vaqt (delta) yuboriladi.
    // Avval umumiy vaqt har 15 soniyada qayta qo'shilib, statistika
    // haddan tashqari oshib ketardi.
    let lastFlush = Date.now();
    let visible = document.visibilityState === "visible";

    const flush = () => {
      if (!visible) return;
      const now = Date.now();
      const delta = now - lastFlush;
      lastFlush = now;
      if (delta >= 1000) send("/api/visitor/session", buildPayload(pathRef.current, delta));
    };

    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        flush();
        visible = false;
      } else {
        visible = true;
        lastFlush = Date.now();
      }
    };

    const intervalId = window.setInterval(flush, HEARTBEAT_MS);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  return null;
}

export default VisitorTracker;
