import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// =========================================================
// Cáº¤U HÃNH Cá»¦A Báº N
// =========================================================
const SUPABASE_URL = "https://chhxkanwvvtcpqxlkjjb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_tpt4ujdQBTwWJOKOto9Q_g_DcFT4ODN";
// =========================================================

const MAX_LEN = 800;
const configured = !SUPABASE_URL.includes("YOUR-PROJECT-REF") && !SUPABASE_ANON_KEY.startsWith("YOUR-ANON");
const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const $ = (s) => document.querySelector(s);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// HÃ m lÃ m sáº¡ch chuá»i chá»ng XSS
const escapeHTML = (str) => (str || "").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");

// Danh sÃ¡ch tá»« ngá»¯ thÃ´ tá»¥c
const BAD_WORDS = [
  "Äm", "Äá»t", "ÄÃ©o", "Äá»¥", "lá»n", "cáº·c", "buá»i", "chÃ³ cháº¿t", "vÃ£i lá»n", "Ã³c chÃ³", "sÃºc váº­t",
  "máº¹ mÃ y", "bá» mÃ y", "ÄÄ©", "Äá»", "Äiáº¿m", "tháº±ng khá»n", "con khá»n", "ngu ngá»c", "cave",
  "dm", "dit", "cc", "cá»©t", "cá»©c", "deo", "lon", "cac", "buoi", "dmm", "djt", "vcl", "vkl", "d1t",
  "pháº£n Äá»ng", "viá»t gian", "chÃ³ vÃ ng", "chÃ³ Äá»", "bÃ² Äá»", "kalip", "há»i má»i",
  "spam", "quáº£ng cÃ¡o", "bÃ¡n hÃ ng", "sdt", "zalo", "telegram", "link"
];

/* =========================================================
   Ná»N BIá»N (Canvas)
   ========================================================= */
const cv = $("#sea"), ctx = cv.getContext("2d");
let W, H, HOR, stars = [], parts = [], fog = [];
const hour = new Date().getHours();
const isNight = hour < 5 || hour > 18;
const isDawn = hour >= 5 && hour <= 7;

function newPart(initial) {
  return {
    x: Math.random() * W, y: initial ? HOR + Math.random() * (H - HOR) : H + 10,
    r: Math.random() * 2.2 + 0.6, vy: Math.random() * 0.25 + 0.06,
    ph: Math.random() * 6.28, a: Math.random() * 0.5 + 0.25
  };
}
let skyGradient, seaGradient, moonGradient;
let isPageVisible = !document.hidden;

// --- CÆ  CHáº¾ CHá»NG THUNDERING HERD VÃ EXPONENTIAL BACKOFF KHI Lá»I 503 / 429 / Máº NG ---
let apiFailureCount = 0;
let nextAllowedApiTime = 0;
let lastBackoffNoticeTime = 0;

function isTransientOrRateLimitError(err) {
  if (!err) return false;
  const status = Number(err.status || err.statusCode || err.code);
  if (status === 503 || status === 502 || status === 504 || status === 500 || status === 429) return true;
  const code = String(err.code || "").toUpperCase();
  if (code === "PGRST000" || code === "PGRST002" || code === "429" || code === "503" || code === "500" || code === "57014" || code === "57P01") return true;
  const msg = String(err.message || "").toLowerCase();
  return (
    msg.includes("503") ||
    msg.includes("429") ||
    msg.includes("500") ||
    msg.includes("502") ||
    msg.includes("504") ||
    msg.includes("57014") ||
    msg.includes("statement timeout") ||
    msg.includes("canceling statement due to statement timeout") ||
    msg.includes("pgrst000") ||
    msg.includes("pgrst002") ||
    msg.includes("failed to fetch") ||
    msg.includes("networkerror") ||
    msg.includes("rate limit") ||
    msg.includes("service unavailable") ||
    msg.includes("upstream request timeout") ||
    msg.includes("internal server error") ||
    msg.includes("load failed")
  );
}

function registerApiSuccess() {
  apiFailureCount = 0;
  nextAllowedApiTime = 0;
}

function registerApiFailure(err) {
  if (!isTransientOrRateLimitError(err)) return;
  apiFailureCount = Math.min(6, apiFailureCount + 1);
  // Cáº¥p sá» nhÃ¢n: 10s -> 20s -> 40s -> tá»i Äa 60s
  const baseDelay = Math.min(60000, 10000 * Math.pow(2, apiFailureCount - 1));
  // Jitter ngáº«u nhiÃªn 0 - 3000ms Äá» chá»ng thundering herd
  const jitter = Math.floor(Math.random() * 3000);
  const totalDelay = baseDelay + jitter;
  nextAllowedApiTime = Date.now() + totalDelay;

  const now = Date.now();
  if (now - lastBackoffNoticeTime > 15000) {
    lastBackoffNoticeTime = now;
    console.warn(`[API Backoff] MÃ¡y chá»§ pháº£n há»i 503/429 hoáº·c giÃ¡n Äoáº¡n máº¡ng. Táº¡m hoÃ£n ${Math.round(totalDelay / 1000)}s (láº§n ${apiFailureCount})`);
  }
}

function isApiInBackoff() {
  return Date.now() < nextAllowedApiTime;
}

// Stagger Äá»ng bá» khi quay láº¡i tab Äá» chá»ng dá»n dáº­p request
let visibilitySyncTimeout = null;

function handleVisibilityResume() {
  if (visibilitySyncTimeout) {
    clearTimeout(visibilitySyncTimeout);
  }
  // ThÃªm Äá» trá» nhá» ngáº«u nhiÃªn (120ms - 350ms) Äá» giáº£i tá»a xung Äá»t thundering herd
  const initialJitter = 120 + Math.floor(Math.random() * 230);

  visibilitySyncTimeout = setTimeout(async () => {
    if (document.hidden) return;

    // 1. Äá»ng bá» sá» chai Äang trÃ´i (chá» gá»i náº¿u ÄÃ£ quÃ¡ 2 phÃºt tá»« láº§n cáº­p nháº­t gáº§n nháº¥t)
    if (Date.now() - lastRefreshCountTime > 120000) {
      await refreshCount();
    }

    // 2. Chá» 300ms trÆ°á»c khi Äá»ng bá» quota náº¿u modal viáº¿t Äang má»
    await sleep(300);
    if (document.hidden) return;
    if (typeof checkAndRefreshDeviceQuota === "function" && el.overlay && el.overlay.classList.contains("open")) {
      await checkAndRefreshDeviceQuota();
    }
  }, initialJitter);
}

document.addEventListener("visibilitychange", () => {
  isPageVisible = !document.hidden;
  if (document.hidden) {
    if (visibilitySyncTimeout) {
      clearTimeout(visibilitySyncTimeout);
      visibilitySyncTimeout = null;
    }
    stopCountPolling();
    if (typeof stopGlobalChatPolling === "function") {
      stopGlobalChatPolling();
    }
  } else {
    requestAnimationFrame(frame);
    if (isMaintenanceActive) {
      return;
    }
    handleVisibilityResume();
    startCountPolling();
    if (typeof isGlobalChatOpen !== "undefined" && isGlobalChatOpen) {
      if (typeof pollGlobalChatDelta === "function") pollGlobalChatDelta();
      if (typeof startGlobalChatPolling === "function") startGlobalChatPolling();
    }
  }
});

function resize() {
  const isMobile = window.innerWidth <= 768;
  const dpr = isMobile ? Math.min(window.devicePixelRatio || 1, 1.25) : Math.min(window.devicePixelRatio || 1, 1.5);
  W = window.innerWidth;
  H = window.innerHeight;
  HOR = H * 0.4;
  cv.width = Math.floor(W * dpr);
  cv.height = Math.floor(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Cache gradients Äá» khÃ´ng táº¡o má»i 60 láº§n/giÃ¢y
  const skyTop = isNight ? "#030818" : isDawn ? "#1a2a5e" : "#0b1d4d";
  const skyBot = isNight ? "#12306a" : isDawn ? "#e88a6b" : "#1d4580";
  skyGradient = ctx.createLinearGradient(0, 0, 0, HOR);
  skyGradient.addColorStop(0, skyTop);
  skyGradient.addColorStop(1, skyBot);

  seaGradient = ctx.createLinearGradient(0, HOR, 0, H);
  seaGradient.addColorStop(0, isNight ? "#0e2a5c" : "#1d3a6e");
  seaGradient.addColorStop(1, "#040a1c");

  const mx = W * 0.72, my = HOR * (isNight ? 0.5 : isDawn ? 0.8 : 0.2);
  const mr = Math.max(26, Math.min(W, H) * 0.045);
  moonGradient = ctx.createRadialGradient(mx, my, mr * 0.5, mx, my, mr * 5);
  moonGradient.addColorStop(0, isNight ? "rgba(190,225,255,.32)" : "rgba(255,180,100,.32)");
  moonGradient.addColorStop(1, "rgba(190,225,255,0)");

  // Tá»i Æ°u sá» lÆ°á»£ng sao: gom nhÃ³m váº½ siÃªu nhanh
  const starCount = isMobile ? 60 : 100;
  stars = Array.from({ length: starCount }, () => ({
    x: Math.random() * W,
    y: Math.random() * HOR,
    r: Math.random() * 1.1 + 0.3,
    p: Math.random() * 6.28,
    twinkle: Math.random() > 0.65
  }));

  const partCount = isMobile ? 18 : 32;
  parts = Array.from({ length: partCount }, () => newPart(true));

  fog = Array.from({ length: 6 }, () => ({
    x: Math.random() * W,
    y: HOR + Math.random() * (H - HOR),
    r: Math.random() * 70 + 40,
    a: Math.random() * 0.07
  }));
}
addEventListener("resize", resize);
resize();

// Tá»i Æ°u hÃ m váº½ sÃ³ng: TÃ­nh toÃ¡n 1 láº§n duy nháº¥t thay vÃ¬ 2 láº§n!
function drawWave(i, t) {
  const base = HOR + i * (H - HOR) / 6 + 6;
  const amp = 3 + i * 3.5;
  const step = W < 768 ? 16 : 14;

  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W + step; x += step) {
    const y = base + Math.sin(x * 0.012 * (1 + i * 0.15) + t * (0.6 + i * 0.15) + i * 2) * amp
      + Math.sin(x * 0.027 + t * 0.9 + i) * amp * 0.4;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, H);
  ctx.closePath();

  // TÃ´ mÃ u thÃ¢n sÃ³ng
  ctx.fillStyle = isNight ? `hsla(214,72%,${20 - i * 2.6}%,.82)` : `hsla(210,60%,${30 - i * 2.6}%,.82)`;
  ctx.fill();

  // Viá»n ngá»n sÃ³ng báº±ng chÃ­nh ÄÆ°á»ng cong Äá»nh
  ctx.beginPath();
  for (let x = 0; x <= W + step; x += step) {
    const y = base + Math.sin(x * 0.012 * (1 + i * 0.15) + t * (0.6 + i * 0.15) + i * 2) * amp
      + Math.sin(x * 0.027 + t * 0.9 + i) * amp * 0.4;
    (x === 0) ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.strokeStyle = `rgba(150,210,255,${0.07 + i * 0.015})`;
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

function frame(ms) {
  if (!isPageVisible) return;

  const t = (ms / 1000) * (reduced ? 0.3 : 1);
  ctx.globalCompositeOperation = "source-over";

  // Váº½ báº§u trá»i (dÃ¹ng gradient ÄÃ£ cache)
  if (skyGradient) {
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, W, HOR + 2);
  }

  // Váº½ sao: gom cá»¥m váº½ hÃ ng loáº¡t (Batch Draw) cá»±c nháº¹
  if (isNight && stars.length) {
    ctx.fillStyle = "rgba(255,255,255,0.72)";
    ctx.beginPath();
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (!s.twinkle) {
        ctx.rect(s.x, s.y, s.r * 1.5, s.r * 1.5);
      }
    }
    ctx.fill();

    // Chá» tÃ­nh toÃ¡n sin cho cÃ¡c ngÃ´i sao láº¥p lÃ¡nh
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      if (s.twinkle) {
        const alpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + s.p));
        ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
        ctx.fillRect(s.x, s.y, s.r * 1.8, s.r * 1.8);
      }
    }
  }

  // Váº½ trÄng / váº§ng sÃ¡ng (dÃ¹ng gradient ÄÃ£ cache)
  const mx = W * 0.72, my = HOR * (isNight ? 0.5 : isDawn ? 0.8 : 0.2);
  const mr = Math.max(26, Math.min(W, H) * 0.045);
  if (moonGradient) {
    ctx.fillStyle = moonGradient;
    ctx.fillRect(mx - mr * 5, my - mr * 5, mr * 10, mr * 10);
  }
  ctx.fillStyle = isNight ? "#e8f2ff" : "#ffdca8";
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, 6.28);
  ctx.fill();

  // Váº½ ná»n biá»n (dÃ¹ng gradient ÄÃ£ cache)
  if (seaGradient) {
    ctx.fillStyle = seaGradient;
    ctx.fillRect(0, HOR, W, H - HOR);
  }

  // Váº½ 6 lá»p sÃ³ng tá»i Æ°u
  for (let i = 0; i < 6; i++) {
    drawWave(i, t);
  }

  // SÆ°Æ¡ng má» ÄÃªm muá»n
  if (isNight && (hour < 3) && fog.length) {
    ctx.globalCompositeOperation = "screen";
    for (let i = 0; i < fog.length; i++) {
      const f = fog[i];
      f.x += 0.1;
      if (f.x > W + f.r) f.x = -f.r;
      const rg = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      rg.addColorStop(0, `rgba(200, 220, 255, ${f.a})`);
      rg.addColorStop(1, "transparent");
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 6.28);
      ctx.fill();
    }
  }

  // CÃ¡c Äá»m sÃ¡ng phÃ¡t quang (Äom ÄÃ³m biá»n)
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = "rgba(143,227,240,0.42)";
  ctx.beginPath();
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    p.y -= p.vy * (reduced ? 0.3 : 1);
    p.x += Math.sin(t * 0.7 + p.ph) * 0.25;
    if (p.y < HOR * 0.3) parts[i] = newPart(false);
    ctx.rect(p.x, p.y, p.r * 2.2, p.r * 2.2);
  }
  ctx.fill();

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* =========================================================
   LOGIC á»¨NG Dá»¤NG
   ========================================================= */
const el = {
  throwBtn: $("#throwBtn"), fishBtn: $("#fishBtn"), overlay: $("#overlay"), msg: $("#msg"),
  nicknameInput: $("#nicknameInput"), from: $("#cardFrom"),
  counter: $("#counter"), sendBtn: $("#sendBtn"), cancelBtn: $("#cancelBtn"), net: $("#net"),
  card: $("#card"), letter: $("#letterText"), heartCount: $("#heartCount"),
  likeBtn: $("#likeBtn"), backBtn: $("#backBtn"), toast: $("#toast"),
  reportBtn: $("#reportBtn"), driftCount: $("#driftCount"),
  supportBtn: $("#supportBtn"), supportOverlay: $("#supportOverlay"), closeSupportBtn: $("#closeSupportBtn"), confirmCloseSupportBtn: $("#confirmCloseSupportBtn"),
  supportDeviceId: $("#supportDeviceId"), supportQuotaInfo: $("#supportQuotaInfo"), supportTopic: $("#supportTopic"), supportContent: $("#supportContent"), supportCharCounter: $("#supportCharCounter"), submitSupportTicketBtn: $("#submitSupportTicketBtn"),
  musicBtn: $("#musicBtn"), bgMusic: $("#bgMusic"),
  loading: $("#loading"),
  replyToggleBtn: $("#replyToggleBtn"), replyForm: $("#replyForm"), replyInput: $("#replyInput"),
  sendReplyBtn: $("#sendReplyBtn"), repliesBox: $("#repliesBox"), replyList: $("#replyList"), replyCount: $("#replyCount"),
  myBottlesBtn: $("#myBottlesBtn"), myBottlesOverlay: $("#myBottlesOverlay"), myBottlesList: $("#myBottlesList"), closeMyBottlesBtn: $("#closeMyBottlesBtn"),
  vaultTotalBadge: $("#vaultTotalBadge"), vaultSentTitleCount: $("#vaultSentTitleCount"), vaultPickedTitleCount: $("#vaultPickedTitleCount"), vaultSavedTitleCount: $("#vaultSavedTitleCount"),
  tabSentBadge: $("#tabSentBadge"), tabPickedBadge: $("#tabPickedBadge"), tabSavedBadge: $("#tabSavedBadge"),
  saveCardBtn: $("#saveCardBtn"), saveCardHeaderBtn: $("#saveCardHeaderBtn"),
  dailyQuotaBadge: $("#dailyQuotaBadge"), dailyQuotaText: $("#dailyQuotaText"),
  globalChatBtn: $("#globalChatBtn"), globalChatOverlay: $("#globalChatOverlay"),
  chatUnreadBadge: $("#chatUnreadBadge"),
  closeGlobalChatBtn: $("#closeGlobalChatBtn"), globalChatMessages: $("#globalChatMessages"),
  globalChatForm: $("#globalChatForm"),
  chatCharCounter: $("#chatCharCounter"), chatMessageInput: $("#chatMessageInput"),
  sendChatBtn: $("#sendChatBtn")
};

let current = null;
let busy = false;
let toastTimer;
let autoThrowTimer;
let countdownInterval;

// --- Quáº£n lÃ½ Device ID (LÆ°u vÃ o cáº£ Cookie vÃ  LocalStorage) ---
function getDeviceId() {
  const cookieName = "device_id=";
  let id = "";

  // 1. Æ¯u tiÃªn láº¥y tá»« LocalStorage (bá»n vá»¯ng nháº¥t)
  try {
    const localId = localStorage.getItem("device_id");
    if (localId && typeof localId === "string" && localId.trim().length >= 6) {
      id = localId.trim();
    }
  } catch (e) {
    console.warn("LocalStorage access error:", e);
  }

  // 2. Náº¿u LocalStorage chÆ°a cÃ³, tÃ¬m trong Cookie
  if (!id) {
    try {
      const cookies = document.cookie ? document.cookie.split(';') : [];
      for (let i = 0; i < cookies.length; i++) {
        let c = cookies[i].trim();
        if (c.indexOf(cookieName) === 0) {
          const rawVal = c.substring(cookieName.length);
          try {
            const decoded = decodeURIComponent(rawVal).trim();
            if (decoded && decoded.length >= 6) {
              id = decoded;
              break;
            }
          } catch (e) {
            if (rawVal && rawVal.length >= 6) {
              id = rawVal.trim();
              break;
            }
          }
        }
      }
    } catch (e) {
      console.warn("Cookie access error:", e);
    }
  }

  // 3. Tá»° Äá»NG NÃNG Cáº¤P HOáº¶C Táº O Má»I ID DUY NHáº¤T (Chá»ng trÃ¹ng láº·p tuyá»t Äá»i):
  // Náº¿u ID lÃ  dáº¡ng cÅ© "áº¨n danh #XXXX" (chÆ°a cÃ³ háº­u tá» duy nháº¥t _xxxxxx) hoáº·c chÆ°a cÃ³,
  // ta sinh háº­u tá» Äá»c nháº¥t Äá» khÃ´ng bao giá» bá» Äá»¥ng Äá» vá»i chai seed hoáº·c ngÆ°á»i dÃ¹ng khÃ¡c!
  const isOldFormat = !id || /^áº¨n danh #\d{4}$/.test(id);
  if (isOldFormat) {
    const baseNick = (id && /^áº¨n danh #\d{4}$/.test(id)) ? id : ("áº¨n danh #" + Math.floor(1000 + Math.random() * 9000));
    const uniqueSuffix = Math.random().toString(36).substring(2, 8);
    id = `${baseNick}_${uniqueSuffix}`;

    // Dá»n dáº¹p sáº¡ch náº¿u trÆ°á»c ÄÃ³ vÃ´ tÃ¬nh dÃ­nh pháº£i cÃ¡c mÃ£ test máº«u chá»©a hÃ ng trÄm lÆ°á»£t vá»t rÃ¡c
    try {
      const dirtySeedNicknames = ["áº¨n danh #7071", "áº¨n danh #4050", "áº¨n danh #1024", "áº¨n danh #2048", "áº¨n danh #3072", "áº¨n danh #4096", "áº¨n danh #5120", "áº¨n danh #6144", "áº¨n danh #7168", "áº¨n danh #8192"];
      if (dirtySeedNicknames.includes(baseNick)) {
        localStorage.removeItem("picked_bottle_ids");
      }
    } catch (e) { }
  }

  // 4. Äá»ng bá» lÆ°u láº¡i vÃ o cáº£ LocalStorage vÃ  Cookie (chuáº©n hÃ³a RFC 6265 vá»i encodeURIComponent)
  try {
    localStorage.setItem("device_id", id);
  } catch (e) { }

  try {
    const d = new Date();
    d.setTime(d.getTime() + (365 * 24 * 60 * 60 * 1000));
    document.cookie = `${cookieName}${encodeURIComponent(id)}; expires=${d.toUTCString()}; path=/; SameSite=Lax`;
  } catch (e) { }

  return id;
}

// HÃ m kiá»m tra chai cÃ³ pháº£i lÃ  chai seed máº«u há» thá»ng hay khÃ´ng (trÃ¡nh bá» láº«n vÃ o danh sÃ¡ch ngÆ°á»i dÃ¹ng)
function isSeededBottleId(id) {
  const num = Number(id);
  return (num >= 27 && num <= 237) || (num >= 276 && num <= 279);
}

// VÃ´ hiá»u hÃ³a viá»c tá»± Äá»ng ghi ÄÃ¨ device_id qua tham sá» URL ?restore= Äá» chá»ng táº¥n cÃ´ng chiáº¿m Äoáº¡t tÃ i khoáº£n
try {
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.has('restore')) {
    window.history.replaceState({}, document.title, window.location.pathname);
  }
} catch (e) { }

// GÃN myDeviceId
const myDeviceId = getDeviceId();

// --- Quáº£n lÃ½ Thiáº¿t bá» bá» cáº¥m (Banned Device) ---
let isDeviceBanned = false;
let currentBanReason = null;
let hasPendingAppeal = false;

function getBannedToastMessage() {
  return currentBanReason
    ? `Thiáº¿t bá» cá»§a báº¡n ÄÃ£ bá» khÃ³a tÃ­nh nÄng cá»ng Äá»ng. LÃ½ do: ${currentBanReason}`
    : "Thiáº¿t bá» cá»§a báº¡n ÄÃ£ bá» khÃ³a tÃ­nh nÄng do vi pháº¡m tiÃªu chuáº©n cá»ng Äá»ng.";
}

function applyBannedUI() {
  document.body.classList.add("device-banned");
  const lockTitle = currentBanReason
    ? `Thiáº¿t bá» ÄÃ£ bá» khÃ³a. LÃ½ do: ${currentBanReason}`
    : "Thiáº¿t bá» ÄÃ£ bá» khÃ³a tÃ­nh nÄng do vi pháº¡m tiÃªu chuáº©n cá»ng Äá»ng";
  if (el.throwBtn) {
    el.throwBtn.classList.add("banned-locked");
    el.throwBtn.title = lockTitle;
  }
  if (el.fishBtn) {
    el.fishBtn.classList.add("banned-locked");
    el.fishBtn.title = lockTitle;
  }
  if (el.bgMusic && !el.bgMusic.paused) {
    el.bgMusic.pause();
  }
  if (el.musicBtn) {
    el.musicBtn.classList.add("banned-locked");
    el.musicBtn.textContent = "ð";
    el.musicBtn.title = lockTitle;
    el.musicBtn.setAttribute("aria-label", "Thiáº¿t bá» ÄÃ£ bá» khÃ³a");
  }
  const floatingNotice = document.getElementById("bannedFloatingNotice");
  if (floatingNotice) {
    floatingNotice.style.display = "flex";
  }
  const floatingReasonEl = document.getElementById("bannedFloatingReason");
  if (floatingReasonEl) {
    if (currentBanReason) {
      floatingReasonEl.textContent = `LÃ½ do: ${currentBanReason}`;
      floatingReasonEl.style.display = "block";
    } else {
      floatingReasonEl.style.display = "none";
    }
  }
  const supportReasonEl = document.getElementById("bannedSupportReason");
  if (supportReasonEl) {
    if (currentBanReason) {
      supportReasonEl.textContent = `LÃ½ do bá» khÃ³a: ${currentBanReason}`;
      supportReasonEl.style.display = "block";
    } else {
      supportReasonEl.style.display = "none";
    }
  }
}

// --- TIMEOUT HELPER CHá»NG TREO Káº¾T Ná»I (10 GIÃY) ---
async function fetchWithTimeout(url, options = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    return response;
  } catch (err) {
    if (err.name === "AbortError" || err.message?.includes("aborted")) {
      const timeoutErr = new Error("Timeout");
      timeoutErr.name = "TimeoutError";
      throw timeoutErr;
    }
    throw err;
  } finally {
    clearTimeout(id);
  }
}

const isLocalStaticDev = ["localhost", "127.0.0.1", ""].includes(window.location.hostname);

async function postApiWithRetry(url, payload, timeoutMs = 10000) {
  let lastErr = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetchWithTimeout(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }, timeoutMs);
      if (res.status >= 500 && attempt === 0) {
        await new Promise(r => setTimeout(r, 350));
        continue;
      }
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt === 0) {
        await new Promise(r => setTimeout(r, 350));
        continue;
      }
    }
  }
  throw lastErr || new Error("KhÃ´ng thá» káº¿t ná»i mÃ¡y chá»§.");
}

async function withTimeout(promise, timeoutMs = 10000) {
  let timer;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error("Timeout");
      err.name = "TimeoutError";
      reject(err);
    }, timeoutMs);
  });
  try {
    return await Promise.race([promise, timeoutPromise]);
  } finally {
    clearTimeout(timer);
  }
}

async function checkDeviceBannedStatus() {
  if (!myDeviceId) return;
  try {
    let banned = false;
    let reason = null;
    let pending = false;

    const apiRes = await fetchWithTimeout("/api/check-ban", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId: myDeviceId })
    }, 10000).catch(() => null);

    if (apiRes && apiRes.ok) {
      const json = await apiRes.json().catch(() => null);
      if (json && json.success) {
        banned = json.banned === true;
        reason = json.reason || null;
        pending = Boolean(json.hasPendingAppeal);
      }
    } else if (supabase && !isMaintenanceActive && !isApiInBackoff()) {
      // Fallback khi cháº¡y Live Server ná»i bá» khÃ´ng cÃ³ Vercel /api
      const { data: isBanned, error } = await withTimeout(
        supabase.rpc("is_device_banned", { p_device_id: myDeviceId }),
        10000
      );
      if (!error && isBanned === true) {
        banned = true;
      }
    }

    if (banned) {
      isDeviceBanned = true;
      currentBanReason = reason;
      hasPendingAppeal = pending;
      applyBannedUI();
    }
  } catch (err) {
    if (err.name === "TimeoutError" || err.message === "Timeout") {
      console.warn("checkDeviceBannedStatus timed out after 10s");
    } else {
      console.warn("Lá»i kiá»m tra tráº¡ng thÃ¡i thiáº¿t bá»:", err);
    }
  }
}

function openAppealModal() {
  const overlay = document.getElementById("appealOverlay");
  const reasonBox = document.getElementById("appealBanReasonBox");
  const pendingBox = document.getElementById("appealPendingBox");
  const formGroup = document.getElementById("appealFormGroup");
  const input = document.getElementById("appealReasonInput");
  const counter = document.getElementById("appealCharCounter");

  if (reasonBox) {
    if (currentBanReason) {
      reasonBox.textContent = `LÃ½ do khÃ³a: ${currentBanReason}`;
      reasonBox.style.display = "block";
    } else {
      reasonBox.style.display = "none";
    }
  }

  if (pendingBox && formGroup) {
    pendingBox.style.display = hasPendingAppeal ? "block" : "none";
    formGroup.style.display = hasPendingAppeal ? "none" : "block";
  }

  if (input && !hasPendingAppeal) {
    input.value = "";
    if (counter) counter.textContent = "0 / 300";
  }

  if (overlay) overlay.classList.add("open");
}

function closeAppealModal() {
  const overlay = document.getElementById("appealOverlay");
  if (overlay) overlay.classList.remove("open");
}

async function submitBanAppeal() {
  const input = document.getElementById("appealReasonInput");
  const btn = document.getElementById("submitAppealBtn");
  if (!input || !btn) return;

  const reason = input.value.trim();
  if (reason.length < 5 || reason.length > 300) {
    toast("LÃ½ do khiáº¿u náº¡i pháº£i tá»« 5 Äáº¿n 300 kÃ½ tá»±.", 3500);
    return;
  }

  btn.disabled = true;
  const oldText = btn.textContent;
  btn.textContent = "Äang gá»­i ÄÆ¡n...";

  try {
    const res = await fetchWithTimeout("/api/submit-appeal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deviceId: myDeviceId, reason })
    }, 10000);

    const json = await res.json().catch(() => ({}));
    if (!res.ok || !json.success) {
      toast(json.error || "KhÃ´ng thá» gá»­i ÄÆ¡n khiáº¿u náº¡i.", 4000);
      if (json.code === "APPEAL_LIMIT") {
        hasPendingAppeal = true;
        openAppealModal();
      }
      return;
    }

    hasPendingAppeal = true;
    toast("ÄÃ£ gá»­i ÄÆ¡n khiáº¿u náº¡i má» khÃ³a thÃ nh cÃ´ng!", 4500);
    openAppealModal();
  } catch (err) {
    toast("KhÃ´ng thá» káº¿t ná»i mÃ¡y chá»§ Äá» gá»­i khiáº¿u náº¡i.", 4000);
  } finally {
    btn.disabled = false;
    btn.textContent = oldText;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const openBtn = document.getElementById("openAppealModalBtn");
  const openFromSupportBtn = document.getElementById("openAppealFromSupportBtn");
  const closeBtn = document.getElementById("closeAppealBtn");
  const overlay = document.getElementById("appealOverlay");
  const input = document.getElementById("appealReasonInput");
  const counter = document.getElementById("appealCharCounter");
  const submitBtn = document.getElementById("submitAppealBtn");

  if (openBtn) openBtn.addEventListener("click", openAppealModal);
  if (openFromSupportBtn) {
    openFromSupportBtn.addEventListener("click", () => {
      if (el.supportOverlay) el.supportOverlay.classList.remove("open");
      openAppealModal();
    });
  }
  if (closeBtn) closeBtn.addEventListener("click", closeAppealModal);
  if (overlay) {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeAppealModal();
    });
  }
  if (input && counter) {
    input.addEventListener("input", () => {
      counter.textContent = `${input.value.length} / 300`;
    });
  }
  if (submitBtn) submitBtn.addEventListener("click", submitBanAppeal);
});

// --- Cháº¿ Äá» báº£o trÃ¬ (Maintenance Mode) ---
let isMaintenanceActive = false;

async function checkMaintenanceMode() {
  if (!supabase || isApiInBackoff() || isMaintenanceActive) return;
  const MAINT_CACHE_KEY = "ttc_maintenance_cache";
  const MAINT_CACHE_TTL_MS = 30 * 1000; // 30 giÃ¢y

  let maint = null;
  try {
    const raw = sessionStorage.getItem(MAINT_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.savedAt === "number" && (Date.now() - parsed.savedAt < MAINT_CACHE_TTL_MS)) {
        // Chá» dÃ¹ng cache khi báº£o trÃ¬ Äang Táº®T; náº¿u Äang Báº¬T thÃ¬ Æ°u tiÃªn kiá»m tra láº¡i Äá» má» khÃ³a ngay khi Admin táº¯t
        if (parsed.data && parsed.data.enabled !== true) {
          maint = parsed.data;
        }
      }
    }
  } catch (e) { }

  if (maint === null) {
    try {
      let fetchedMaint = null;
      const apiRes = await fetchWithTimeout("/api/maintenance", {
        method: "GET",
        cache: "no-store"
      }, 8000).catch(() => null);

      if (apiRes && apiRes.ok) {
        const json = await apiRes.json().catch(() => null);
        if (json && json.success && json.maintenance && typeof json.maintenance === "object") {
          fetchedMaint = { ...json.maintenance, enabled: Boolean(json.maintenance.enabled) };
        }
      } else if (isLocalStaticDev || !apiRes || apiRes.status === 404) {
        const { data, error } = await withTimeout(
          supabase
            .from("app_settings")
            .select("value")
            .eq("key", "maintenance_mode")
            .maybeSingle(),
          8000
        );
        if (!error) {
          let parsedVal = null;
          if (data && data.value !== undefined && data.value !== null) {
            if (typeof data.value === "string") {
              try {
                parsedVal = JSON.parse(data.value);
              } catch {
                parsedVal = null;
              }
            } else if (typeof data.value === "object") {
              parsedVal = data.value;
            }
          }
          fetchedMaint = (parsedVal && typeof parsedVal === "object")
            ? { ...parsedVal, enabled: Boolean(parsedVal.enabled) }
            : { enabled: false };
        }
      }

      if (fetchedMaint !== null) {
        maint = fetchedMaint;
        try {
          sessionStorage.setItem(MAINT_CACHE_KEY, JSON.stringify({
            savedAt: Date.now(),
            data: maint
          }));
        } catch (e) { }
      }
    } catch (err) {
      console.warn("checkMaintenanceMode warning:", err?.message || err);
    }
  }

function isMaintenanceError(err, allowHttp400 = true) {
  if (!err) return false;
  const text = `${err.message || ""} ${err.details || ""} ${err.hint || ""} ${err.error || ""}`.toUpperCase();
  if (text.includes("MAINTENANCE_MODE")) return true;
  if (allowHttp400 && (Number(err.status) === 400 || String(err.code || "") === "P0001")) return true;
  return false;
}

function activateMaintenanceUI(maint = null) {
  isMaintenanceActive = true;
  const overlayEl = document.getElementById("maintenanceOverlay");
  const titleEl = document.getElementById("maintenanceTitle");
  const msgEl = document.getElementById("maintenanceMessage");
  const etaEl = document.getElementById("maintenanceEtaBox");

  const defaultTitle = "Biá»n Xanh Äang táº¡m nghá» báº£o trÃ¬";
  const defaultMsg = "Biá»n Äang trong thá»i gian báº£o trÃ¬. Khung giá» má» cá»­a: 12:00 â 15:00 vÃ  21:00 â 24:00. Báº¡n vui lÃ²ng quay láº¡i sau nhÃ©!";

  if (titleEl) {
    titleEl.textContent = (maint && maint.title) ? maint.title : defaultTitle;
  }
  if (msgEl) {
    msgEl.textContent = (maint && maint.message) ? maint.message : defaultMsg;
  }
  if (etaEl) {
    if (maint && maint.eta && String(maint.eta).trim()) {
      etaEl.textContent = `â³ Dá»± kiáº¿n hoÃ n táº¥t: ${String(maint.eta).trim()}`;
      etaEl.style.display = "block";
    } else {
      etaEl.style.display = "none";
    }
  }

  // ÄÃ³ng tháº» thÆ° Äang má» (náº¿u cÃ³) Äá» khÃ´ng che/káº¹t phÃ­a sau
  if (el.card && el.card.style.display !== "none") {
    el.card.style.display = "none";
    el.card.classList.remove("show", "leave");
    document.body.classList.remove("reading-letter");
    current = null;
  }

  if (overlayEl) overlayEl.style.display = "flex";
  if (el.bgMusic && !el.bgMusic.paused) {
    el.bgMusic.pause();
  }
  if (typeof stopCountPolling === "function") stopCountPolling();
  if (typeof stopGlobalChatPolling === "function") stopGlobalChatPolling();
}

  if (maint && Boolean(maint.enabled) === true) {
    activateMaintenanceUI(maint);
  }
}

// Cháº·n má»i tÆ°Æ¡ng tÃ¡c báº¥m nÃºt á» cháº¿ Äá» capture khi Äang báº£o trÃ¬ hoáº·c thiáº¿t bá» bá» ban
document.addEventListener("click", (e) => {
  if (isMaintenanceActive) {
    if (!e.target.closest("#maintenanceOverlay")) {
      e.preventDefault();
      e.stopPropagation();
    }
    return;
  }

  if (!isDeviceBanned) return;

  const btn = e.target.closest('button, .icon-btn, [role="button"], a');
  if (!btn) return;

  // Ngoáº¡i lá»: Chá» cho phÃ©p nÃºt Há» trá»£, Khiáº¿u náº¡i má» khÃ³a vÃ  toÃ n bá» thao tÃ¡c trong má»¥c Há» trá»£ / Ticket cá»§a tÃ´i
  if (
    btn.id === "supportBtn" || btn.closest("#supportBtn") ||
    btn.closest("#supportOverlay") ||
    btn.closest("#appealOverlay") ||
    btn.closest("#bannedFloatingNotice") ||
    btn.id === "closeMyBottlesBtn" || btn.closest("#closeMyBottlesBtn") ||
    btn.closest("#myBottlesOverlay .tab-btn[data-tab='my-support']") ||
    btn.closest(".user-ticket-card")
  ) {
    return;
  }

  e.preventDefault();
  e.stopPropagation();
  toast(getBannedToastMessage(), 4500);
}, true);

// --- QUáº¢N LÃ Háº N Má»¨C THáº¢ CHAI HÃNG NGÃY (DAILY QUOTA) ---
const CACHE_KEY_DAILY_QUOTA = "ttc_daily_quota_cache";
let currentDeviceQuota = null;

function getTodayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function getCachedDailyQuota() {
  try {
    const raw = localStorage.getItem(CACHE_KEY_DAILY_QUOTA);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.date !== getTodayKey()) return null;
    return parsed;
  } catch (e) {
    return null;
  }
}

function setCachedDailyQuota(quota) {
  if (!quota) return;
  try {
    const payload = {
      date: getTodayKey(),
      used_today: Number(quota.used_today) || 0,
      daily_limit: Number(quota.daily_limit),
      remaining: Number(quota.remaining),
      updatedAt: Date.now()
    };
    currentDeviceQuota = payload;
    localStorage.setItem(CACHE_KEY_DAILY_QUOTA, JSON.stringify(payload));
  } catch (e) {
    console.warn("Lá»i lÆ°u daily quota cache:", e);
  }
}

function updateQuotaUI(quota) {
  if (!el.dailyQuotaBadge || !el.dailyQuotaText) return;
  if (!quota) {
    el.dailyQuotaBadge.style.display = "none";
    return;
  }

  el.dailyQuotaBadge.className = "daily-quota-badge";
  el.dailyQuotaBadge.style.display = "inline-flex";

  const limit = Number(quota.daily_limit);
  const remaining = Number(quota.remaining);
  const used = Number(quota.sent_count ?? quota.used_today) || 0;

  if (limit < 0) {
    el.dailyQuotaBadge.classList.add("limit-unlimited");
    el.dailyQuotaText.innerHTML = "â¨ HÃ´m nay báº¡n ÄÆ°á»£c tháº£ thÆ°: <strong>KhÃ´ng giá»i háº¡n</strong>";
  } else if (limit === 0) {
    el.dailyQuotaBadge.classList.add("limit-reached");
    el.dailyQuotaText.innerHTML = "ð« TÃ­nh nÄng tháº£ thÆ° hÃ´m nay Äang táº¡m ÄÃ³ng";
  } else if (remaining <= 0) {
    el.dailyQuotaBadge.classList.add("limit-reached");
    el.dailyQuotaText.innerHTML = `â ï¸ Báº¡n ÄÃ£ dÃ¹ng háº¿t lÆ°á»£t tháº£ hÃ´m nay (${used}/${limit} chai)`;
  } else if (remaining === 1) {
    el.dailyQuotaBadge.classList.add("limit-warn");
    el.dailyQuotaText.innerHTML = `â³ HÃ´m nay báº¡n cÃ²n <strong>1/${limit}</strong> lÆ°á»£t tháº£ thÆ°`;
  } else {
    el.dailyQuotaText.innerHTML = `ð HÃ´m nay báº¡n cÃ²n <strong>${remaining}/${limit}</strong> lÆ°á»£t tháº£ thÆ°`;
  }

  // Cáº­p nháº­t láº¡i tráº¡ng thÃ¡i nÃºt sendBtn
  updateCounter();
}

let quotaInFlightPromise = null;

async function checkAndRefreshDeviceQuota(force = false) {
  if (!myDeviceId) return null;
  const cached = getCachedDailyQuota();
  if (cached) {
    currentDeviceQuota = cached;
    updateQuotaUI(cached);
    if (!force && typeof cached.updatedAt === "number" && (Date.now() - cached.updatedAt < 45000)) {
      return cached;
    }
  }

  if (isApiInBackoff()) return cached;
  if (quotaInFlightPromise) return quotaInFlightPromise;

  quotaInFlightPromise = (async () => {
    try {
      let { data, error } = await withTimeout(
        supabase.rpc("get_daily_send_status", { p_device_id: myDeviceId }),
        8000
      );
      if (error && (error.code === "PGRST202" || String(error.message || "").includes("404"))) {
        const fb = await withTimeout(
          supabase.rpc("get_device_quota", { p_device_id: myDeviceId }),
          8000
        );
        data = fb.data;
        error = fb.error;
      }
      const row = Array.isArray(data) ? data[0] : data;
      if (!error && row && typeof row === "object") {
        registerApiSuccess();
        const q = {
          sent_count: Number(row.sent_count ?? row.used_today ?? 0),
          used_today: Number(row.sent_count ?? row.used_today ?? 0),
          daily_limit: Number(row.daily_limit ?? 5),
          remaining: Number(row.remaining ?? 0)
        };
        setCachedDailyQuota(q);
        updateQuotaUI(q);
        return q;
      } else if (error && isTransientOrRateLimitError(error)) {
        registerApiFailure(error);
      }
    } catch (err) {
      if (isTransientOrRateLimitError(err)) registerApiFailure(err);
      console.warn("Lá»i get_daily_send_status:", err);
    } finally {
      quotaInFlightPromise = null;
    }
    return cached;
  })();

  return quotaInFlightPromise;
}

function toast(text, ms = 3200) {
  el.toast.textContent = text; el.toast.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.toast.classList.remove("show"), ms);
}

// --- Bá» lá»c tá»« khÃ³a thÃ´ng minh (Chá»ng Link / Domain / Cá» báº¡c / Khuyáº¿n mÃ£i) ---
function containsSpam(text) {
  if (!text || typeof text !== "string") return null;
  const raw = text.trim();
  if (!raw) return null;

  // 1. Chuáº©n hÃ³a chá»¯ thÆ°á»ng & loáº¡i bá» dáº¥u tiáº¿ng Viá»t
  const normalized = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[ÄÄ]/g, "d")
    .toLowerCase();

  // 2. Cháº·n báº¥t ká»³ Äá»nh dáº¡ng link hoáº·c website: http://, https://, www., ftp://
  if (/(https?:\/\/|www\.|\b(https?|ftp)\b)/i.test(normalized)) {
    return "KhÃ´ng ÄÆ°á»£c phÃ©p chia sáº» link hoáº·c Äá»a chá» website.";
  }

  // 3. Cháº·n báº¥t ká»³ Äá»nh dáº¡ng tÃªn miá»n nÃ o (.net, .com, .vip, .win, .club, .bet, .xyz, .io, .vn, .top, .shop...)
  // Há» trá»£ cáº£ trÆ°á»ng há»£p cá» tÃ¬nh ngáº¯t dáº¥u cÃ¡ch: "domain . com", "domain. com", "domain(dot)com"
  const domainPattern = /(?:\b|[a-z0-9_-])(?:\s*\.\s*|\s*\(dot\)\s*)(com|net|vip|win|club|bet|xyz|io|vn|top|shop|online|cc|pro|site)\b/i;
  if (domainPattern.test(normalized)) {
    return "KhÃ´ng ÄÆ°á»£c phÃ©p ÄÄng tÃªn miá»n hoáº·c link quáº£ng cÃ¡o.";
  }

  // 4. Cháº·n biá»t danh hoáº·c tÃ i khoáº£n chá»©a tÃªn miá»n (@...net, @...com, @...vip, @...win...)
  const handleDomainPattern = /@[\w.-]*(net|com|vip|win|club|bet|xyz|io)\b/i;
  if (handleDomainPattern.test(normalized)) {
    return "KhÃ´ng ÄÆ°á»£c phÃ©p dÃ¹ng biá»t danh hoáº·c tÃ i khoáº£n cÃ³ ÄuÃ´i tÃªn miá»n (@...com, @...net, @...vip).";
  }

  // 5. Cháº·n tá»« khÃ³a cá» báº¡c, khuyáº¿n mÃ£i cáº¥m
  // Lá»c sáº¡ch má»i kÃ½ tá»± Äáº·c biá»t, dáº¥u cÃ¢u, khoáº£ng tráº¯ng Äá» triá»t tiÃªu má»i thá»§ thuáº­t nÃ© bá» lá»c (vd: t.a.i-x.i.u, n h a c a i, c*o*d*e)
  const collapsed = normalized.replace(/[^a-z0-9]/g, "");

  const gamblingKeywords = [
    "nhacai",
    "taixiu",
    "nohu",
    "xocdia",
    "cacuoc",
    "khuyenmai",
    "128k",
    "138k",
    "168k",
    "208k",
    "vongquaymayman",
    "codetanthu",
    "napdau"
  ];

  for (const kw of gamblingKeywords) {
    if (collapsed.includes(kw)) {
      return "Ná»i dung vi pháº¡m tiÃªu chuáº©n cá»ng Äá»ng (chá»©a tá»« khÃ³a cá» báº¡c hoáº·c khuyáº¿n mÃ£i cáº¥m).";
    }
  }

  return null;
}

// --- Cháº·n Spam & Tá»« nháº¡y cáº£m tá»ng há»£p ---
function checkSpam(text, isBottle = true) {
  if (text) {
    // Æ¯u tiÃªn cháº¡y bá» lá»c thÃ´ng minh chá»ng link/tÃªn miá»n/cá» báº¡c
    const spamReason = containsSpam(text);
    if (spamReason) return spamReason;

    const lowerText = text.toLowerCase();
    const words = lowerText.split(/[^a-z0-9Ã Ã¡áº¡áº£Ã£Ã¢áº§áº¥áº­áº©áº«Äáº±áº¯áº·áº³áºµÃ¨Ã©áº¹áº»áº½Ãªá»áº¿á»á»á»Ã¬Ã­á»á»Ä©Ã²Ã³á»á»ÃµÃ´á»á»á»á»á»Æ¡á»á»á»£á»á»¡Ã¹Ãºá»¥á»§Å©Æ°á»«á»©á»±á»­á»¯á»³Ã½á»µá»·á»¹Ä]+/).filter(w => w.length > 0);

    for (let w of words) {
      if (BAD_WORDS.includes(w)) return "HÃ£y giá»¯ biá»n trong sáº¡ch nhÃ©. Äá»«ng dÃ¹ng tá»« ngá»¯ thÃ´ tá»¥c hoáº·c nháº¡y cáº£m.";
    }

    const phonePattern = /(0|\+84)(\s*\.?\s*\d){9}/i;
    if (phonePattern.test(lowerText)) return "KhÃ´ng ÄÆ°á»£c phÃ©p gá»­i sá» Äiá»n thoáº¡i.";
  }

  if (isBottle) {
    let times = JSON.parse(localStorage.getItem("bottle_times") || "[]");
    const now = Date.now();
    times = times.filter(t => now - t < 60000);
    if (times.length >= 2) return "Báº¡n Äang tháº£ chai quÃ¡ nhanh. Tá»i Äa 2 chai trong vÃ²ng 1 phÃºt nhÃ©!";
  } else {
    const lastReply = localStorage.getItem("last_reply_send");
    if (lastReply && Date.now() - parseInt(lastReply) < 10 * 1000) return "Báº¡n vá»«a gá»­i lá»i nháº¯n rá»i, Äá»£i 10 giÃ¢y nhÃ©.";
  }
  return null;
}

// --- Quáº£n lÃ½ Nháº¡c ná»n biá»n cáº£ ---
let isMusicPlaying = false;
if (el.bgMusic) {
  el.bgMusic.volume = 0.65;
}

function toggleBgMusic() {
  if (isDeviceBanned) {
    return toast("Thiáº¿t bá» cá»§a báº¡n ÄÃ£ bá» khÃ³a tÃ­nh nÄng do vi pháº¡m tiÃªu chuáº©n cá»ng Äá»ng.", 4500);
  }
  if (!el.bgMusic) return;

  if (el.bgMusic.paused) {
    el.bgMusic.play().then(() => {
      isMusicPlaying = true;
      if (el.musicBtn) {
        el.musicBtn.textContent = "ð";
        el.musicBtn.title = "Táº¯t nháº¡c ná»n";
        el.musicBtn.setAttribute("aria-label", "Táº¯t nháº¡c ná»n");
      }
    }).catch(err => {
      console.warn("Lá»i phÃ¡t nháº¡c ná»n:", err);
    });
  } else {
    el.bgMusic.pause();
    isMusicPlaying = false;
    if (el.musicBtn) {
      el.musicBtn.textContent = "ð";
      el.musicBtn.title = "Báº­t nháº¡c ná»n";
      el.musicBtn.setAttribute("aria-label", "Báº­t hoáº·c táº¯t nháº¡c ná»n");
    }
  }
}

if (el.musicBtn) {
  el.musicBtn.addEventListener("click", toggleBgMusic);
}

function getMyBottles() {
  try {
    const raw = localStorage.getItem("my_bottle_ids");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // Tá»± Äá»ng thanh lá»c cÃ¡c ID chai seed máº«u bá» dÃ­nh vÃ o LocalStorage
    const cleanIds = parsed.map(Number).filter(id => id && !isSeededBottleId(id));
    if (cleanIds.length !== parsed.length) {
      try { localStorage.setItem("my_bottle_ids", JSON.stringify(cleanIds)); } catch (e) { }
    }
    return cleanIds;
  } catch (e) {
    return [];
  }
}

function saveMyBottle(id) {
  if (!id) return;
  const numId = Number(id);
  if (!numId || isSeededBottleId(numId)) return;
  let ids = getMyBottles();
  if (!ids.includes(numId)) {
    ids.unshift(numId);
    try { localStorage.setItem("my_bottle_ids", JSON.stringify(ids)); } catch (e) { }
  }
}

const sessionPickedIds = new Set();
const sessionSeenContents = new Set();
let dbPickedIdsCache = new Set();
let dbPickedIdsSynced = false;
let pendingPickLogPromise = Promise.resolve();

function normalizeBottleContent(content) {
  if (!content || typeof content !== "string") return "";
  return content.trim().replace(/\s+/g, " ").toLowerCase();
}

function getSeenContents() {
  try {
    const raw = localStorage.getItem("picked_bottle_contents");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveSeenContent(content) {
  const norm = normalizeBottleContent(content);
  if (!norm) return;
  sessionSeenContents.add(norm);
  let list = getSeenContents();
  if (!list.includes(norm)) {
    list.unshift(norm);
    if (list.length > 500) list = list.slice(0, 500);
    try { localStorage.setItem("picked_bottle_contents", JSON.stringify(list)); } catch (e) { }
  }
}

function getPickedBottles() {
  try {
    const raw = localStorage.getItem("picked_bottle_ids");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(Number).filter(id => id && id > 0) : [];
  } catch (e) {
    return [];
  }
}

function savePickedBottle(id) {
  if (!id) return;
  const numId = Number(id);
  if (!numId || numId <= 0) return;
  sessionPickedIds.add(numId);
  let ids = getPickedBottles().filter(x => x !== numId);
  ids.unshift(numId);
  try { localStorage.setItem("picked_bottle_ids", JSON.stringify(ids)); } catch (e) { }
}

function getAllExcludedBottleIds() {
  const all = new Set();
  getPickedBottles().forEach(id => all.add(Number(id)));
  getMyBottles().forEach(id => all.add(Number(id)));
  sessionPickedIds.forEach(id => all.add(Number(id)));
  dbPickedIdsCache.forEach(id => all.add(Number(id)));
  return all;
}

function getAllSeenContents() {
  const set = new Set(sessionSeenContents);
  getSeenContents().forEach(c => set.add(c));
  return set;
}

const DB_PICKED_CACHE_KEY = "ttc_db_picked_ids_cache";
const DB_PICKED_CACHE_TTL_MS = 60 * 60 * 1000; // 60 phÃºt

function getCachedDbPickedIds() {
  try {
    const raw = localStorage.getItem(DB_PICKED_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.ids) || typeof parsed.savedAt !== "number") return null;
    if (Date.now() - parsed.savedAt > DB_PICKED_CACHE_TTL_MS) return null;
    return parsed.ids;
  } catch (e) {
    return null;
  }
}

function saveCachedDbPickedIds(idArray) {
  try {
    const payload = {
      savedAt: Date.now(),
      ids: idArray
    };
    localStorage.setItem(DB_PICKED_CACHE_KEY, JSON.stringify(payload));
  } catch (e) { }
}

async function syncDbPickedIds(force = false) {
  if (dbPickedIdsSynced && !force) return dbPickedIdsCache;

  // 1. Kiá»m tra cache trong LocalStorage náº¿u khÃ´ng Ã©p buá»c (force = false)
  if (!force) {
    const cachedIds = getCachedDbPickedIds();
    if (cachedIds && cachedIds.length > 0) {
      cachedIds.forEach(id => {
        const num = Number(id);
        if (num && num > 0) {
          dbPickedIdsCache.add(num);
          sessionPickedIds.add(num);
        }
      });
      dbPickedIdsSynced = true;
      return dbPickedIdsCache;
    }
  }

  // 2. Chá» truy váº¥n Supabase khi cache háº¿t háº¡n (>60 phÃºt) hoáº·c chÆ°a tá»«ng táº£i (Timeout 10s)
  try {
    const { data, error } = await withTimeout(
      supabase
        .from("picks_log")
        .select("bottle_id")
        .eq("device_id", myDeviceId)
        .limit(500),
      10000
    );
    if (!error && Array.isArray(data)) {
      data.forEach(row => {
        const num = Number(row.bottle_id);
        if (num && num > 0) {
          dbPickedIdsCache.add(num);
          sessionPickedIds.add(num);
        }
      });
      dbPickedIdsSynced = true;
      saveCachedDbPickedIds(Array.from(dbPickedIdsCache));
    }
  } catch (e) {
    console.warn("syncDbPickedIds warning:", e);
  }
  return dbPickedIdsCache;
}

const pickLogInFlightIds = new Set();

function isValidPositiveIntId(val) {
  if (val === null || val === undefined || val === "") return false;
  const num = Number(val);
  return Number.isInteger(num) && num > 0 && num <= Number.MAX_SAFE_INTEGER;
}

function isValidDeviceIdStr(devId) {
  return typeof devId === "string" && devId.trim().length > 0 && devId.trim() !== "undefined" && devId.trim() !== "null";
}

async function ensurePickLoggedInDb(bottleId) {
  if (!supabase || !configured) return;
  if (!isValidPositiveIntId(bottleId) || !isValidDeviceIdStr(myDeviceId)) return;

  const numId = Number(bottleId);
  const cleanDev = myDeviceId.trim();
  if (dbPickedIdsCache.has(numId) || pickLogInFlightIds.has(numId)) return;

  pickLogInFlightIds.add(numId);
  try {
    const { error: directErr } = await supabase
      .from("picks_log")
      .insert({ device_id: cleanDev, bottle_id: numId });
    if (!directErr) {
      dbPickedIdsCache.add(numId);
      saveCachedDbPickedIds(Array.from(dbPickedIdsCache));
    } else if (directErr.code === "23505") {
      // ÄÃ£ tá»n táº¡i trong picks_log -> Äá»ng bá» vÃ o cache Äá» khÃ´ng gá»­i láº¡i
      dbPickedIdsCache.add(numId);
      saveCachedDbPickedIds(Array.from(dbPickedIdsCache));
    } else if (isMaintenanceError(directErr, false)) {
      activateMaintenanceUI();
    }
  } catch (e) {
    console.warn("Lá»i ghi picks_log:", e);
  } finally {
    pickLogInFlightIds.delete(numId);
  }
}

const CACHE_KEY_SENT = "ttc_sent_history_cache";
const CACHE_KEY_CAUGHT = "ttc_caught_history_cache";
const HISTORY_CACHE_TTL = 5 * 60 * 1000; // 5 phÃºt

let isSentHistoryDirty = false;
let isCaughtHistoryDirty = false;

function getHistoryCache(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.data)) return null;
    return parsed;
  } catch (e) {
    return null;
  }
}

function setHistoryCache(key, list) {
  try {
    const payload = {
      updatedAt: Date.now(),
      data: Array.isArray(list) ? list : []
    };
    localStorage.setItem(key, JSON.stringify(payload));
  } catch (e) {
    console.warn("Lá»i lÆ°u history cache:", e);
  }
}

function addBottleToSentCache(bottle) {
  if (!bottle || !bottle.id) return;
  const cached = getHistoryCache(CACHE_KEY_SENT);
  const list = (cached && Array.isArray(cached.data)) ? [...cached.data] : [];
  const existingIdx = list.findIndex(b => Number(b.id) === Number(bottle.id));
  if (existingIdx >= 0) {
    list[existingIdx] = { ...list[existingIdx], ...bottle };
  } else {
    list.unshift(bottle);
  }
  setHistoryCache(CACHE_KEY_SENT, list);
  isSentHistoryDirty = false;
  updateVaultBadges();
}

function removeBottleFromSentCache(bottleId) {
  const cached = getHistoryCache(CACHE_KEY_SENT);
  if (!cached || !Array.isArray(cached.data)) return;
  const list = cached.data.filter(b => Number(b.id) !== Number(bottleId));
  setHistoryCache(CACHE_KEY_SENT, list);
  updateVaultBadges();
}

function addBottleToCaughtCache(bottle) {
  if (!bottle || !bottle.id || isSeededBottleId(bottle.id)) return;
  const cached = getHistoryCache(CACHE_KEY_CAUGHT);
  const list = (cached && Array.isArray(cached.data)) ? [...cached.data] : [];
  const existingIdx = list.findIndex(b => Number(b.id) === Number(bottle.id));
  if (existingIdx >= 0) {
    list[existingIdx] = { ...list[existingIdx], ...bottle };
  } else {
    list.unshift(bottle);
  }
  setHistoryCache(CACHE_KEY_CAUGHT, list);
  isCaughtHistoryDirty = false;
  updateVaultBadges();
}

function updateBottleInCaches(bottleId, updates) {
  const numId = Number(bottleId);
  if (!numId) return;

  [CACHE_KEY_SENT, CACHE_KEY_CAUGHT].forEach(key => {
    const cached = getHistoryCache(key);
    if (!cached || !Array.isArray(cached.data)) return;
    let changed = false;
    const list = cached.data.map(b => {
      if (Number(b.id) === numId) {
        changed = true;
        return { ...b, ...updates };
      }
      return b;
    });
    if (changed) {
      setHistoryCache(key, list);
    }
  });

  // Äá»ng bá» cáº­p nháº­t vÃ o danh sÃ¡ch thÆ° ÄÃ£ lÆ°u (náº¿u cÃ³)
  try {
    const saved = getSavedBottles();
    let savedChanged = false;
    const updatedSaved = saved.map(b => {
      if (Number(b.id) === numId) {
        savedChanged = true;
        return { ...b, ...updates };
      }
      return b;
    });
    if (savedChanged) {
      localStorage.setItem(SAVED_BOTTLES_KEY, JSON.stringify(updatedSaved));
    }
  } catch (e) { }
}

// --- QUáº¢N LÃ THÆ¯ ÄÃ LÆ¯U (BOOKMARKS / LOCALSTORAGE) ---
const SAVED_BOTTLES_KEY = "ttc_saved_bottles";

function getSavedBottles() {
  try {
    const raw = localStorage.getItem(SAVED_BOTTLES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.sort((a, b) => (Number(b.savedAt) || 0) - (Number(a.savedAt) || 0));
  } catch (e) {
    console.error("Lá»i Äá»c thÆ° ÄÃ£ lÆ°u tá»« localStorage:", e);
    return [];
  }
}

function isBottleSaved(bottleId) {
  if (!bottleId) return false;
  const list = getSavedBottles();
  const numId = Number(bottleId);
  return list.some(b => Number(b.id) === numId);
}

function saveBottleToStorage(bottle) {
  if (!bottle || !bottle.id) return false;
  try {
    let list = getSavedBottles();
    const numId = Number(bottle.id);
    const existingIndex = list.findIndex(b => Number(b.id) === numId);

    const bottleToSave = {
      id: numId,
      content: bottle.content || "",
      nickname: bottle.nickname || "",
      created_at: bottle.created_at || new Date().toISOString(),
      hearts: Number(bottle.hearts) || 0,
      reply_count: Number(bottle.reply_count) || 0,
      status: bottle.status || "picked",
      device_id: bottle.device_id || "",
      savedAt: Date.now()
    };

    if (existingIndex >= 0) {
      list[existingIndex] = bottleToSave;
    } else {
      list.unshift(bottleToSave);
    }

    list.sort((a, b) => (Number(b.savedAt) || 0) - (Number(a.savedAt) || 0));
    localStorage.setItem(SAVED_BOTTLES_KEY, JSON.stringify(list));
    updateVaultBadges();
    return true;
  } catch (e) {
    console.error("Lá»i lÆ°u thÆ° vÃ o localStorage:", e);
    return false;
  }
}

function removeSavedBottle(bottleId) {
  if (!bottleId) return false;
  try {
    let list = getSavedBottles();
    const numId = Number(bottleId);
    const filtered = list.filter(b => Number(b.id) !== numId);
    localStorage.setItem(SAVED_BOTTLES_KEY, JSON.stringify(filtered));
    updateVaultBadges();
    return true;
  } catch (e) {
    console.error("Lá»i xÃ³a thÆ° ÄÃ£ lÆ°u khá»i localStorage:", e);
    return false;
  }
}

function updateCardSaveBtn(isSaved) {
  const btns = [document.getElementById("saveCardBtn"), document.getElementById("saveCardHeaderBtn")].filter(Boolean);
  btns.forEach(btn => {
    if (isSaved) {
      btn.innerHTML = btn.id === "saveCardHeaderBtn" ? "ð ÄÃ£ lÆ°u" : "ð ÄÃ£ lÆ°u";
      btn.classList.add("is-saved");
      btn.title = "Bá» lÆ°u lÃ¡ thÆ° nÃ y";
      btn.setAttribute("aria-label", "Bá» lÆ°u lÃ¡ thÆ° nÃ y");
    } else {
      btn.innerHTML = btn.id === "saveCardHeaderBtn" ? "ð LÆ°u" : "ð LÆ°u thÆ°";
      btn.classList.remove("is-saved");
      btn.title = "LÆ°u lÃ¡ thÆ° nÃ y vÃ o má»¥c ÄÃ£ lÆ°u";
      btn.setAttribute("aria-label", "LÆ°u lÃ¡ thÆ° nÃ y vÃ o má»¥c ÄÃ£ lÆ°u");
    }
  });
}

function toggleSaveCurrentBottle() {
  if (isMaintenanceActive) {
    activateMaintenanceUI();
    return;
  }
  if (!current || !current.id) return;
  const currentlySaved = isBottleSaved(current.id);
  if (currentlySaved) {
    removeSavedBottle(current.id);
    updateCardSaveBtn(false);
    toast("ÄÃ£ bá» lÆ°u thÆ°.");
  } else {
    saveBottleToStorage(current);
    updateCardSaveBtn(true);
    toast("ÄÃ£ lÆ°u thÆ° vÃ o má»¥c ÄÃ£ lÆ°u! ð");
  }

  // Äá»ng bá» nÃºt trÃªn item tÆ°Æ¡ng á»©ng trong danh sÃ¡ch (náº¿u Äang má» Nháº­t kÃ½)
  const itemBtn = document.querySelector(`.save-bottle-btn[data-id="${current.id}"]`);
  if (itemBtn) {
    if (!currentlySaved) {
      itemBtn.innerHTML = "ð ÄÃ£ lÆ°u";
      itemBtn.classList.add("is-saved");
      itemBtn.title = "Bá» lÆ°u thÆ° nÃ y";
    } else {
      itemBtn.innerHTML = "ð LÆ°u";
      itemBtn.classList.remove("is-saved");
      itemBtn.title = "LÆ°u vÃ o má»¥c ÄÃ£ lÆ°u";
    }
  }

  if (el.myBottlesOverlay && el.myBottlesOverlay.classList.contains("open") && currentVaultTab === 'my-saved') {
    if (currentlySaved) {
      const card = el.myBottlesList?.querySelector(`.my-bottle-item[data-id="${current.id}"]`);
      if (card) {
        card.style.transition = "opacity 0.25s, transform 0.25s";
        card.style.opacity = "0";
        card.style.transform = "scale(0.96)";
        setTimeout(() => {
          card.remove();
          updateVaultBadges();
          if (el.myBottlesList && el.myBottlesList.querySelectorAll(".my-bottle-item").length === 0) {
            renderVaultList([], 'my-saved');
          }
        }, 250);
      } else {
        renderVaultList(getSavedBottles(), 'my-saved');
      }
    } else {
      renderVaultList(getSavedBottles(), 'my-saved');
    }
  }
}

function updateVaultBadges() {
  const sentCache = getHistoryCache(CACHE_KEY_SENT);
  const sentCount = (sentCache && Array.isArray(sentCache.data))
    ? sentCache.data.length
    : getMyBottles().length;

  const caughtCache = getHistoryCache(CACHE_KEY_CAUGHT);
  const caughtCount = (caughtCache && Array.isArray(caughtCache.data))
    ? caughtCache.data.length
    : getPickedBottles().length;

  const savedCount = getSavedBottles().length;
  const totalCount = sentCount + caughtCount + savedCount;

  // NÃºt Lá»ch sá»­ trÃªn mÃ n hÃ¬nh chÃ­nh
  const vaultBadge = el.vaultTotalBadge || document.getElementById("vaultTotalBadge");
  if (vaultBadge) {
    if (totalCount > 0) {
      vaultBadge.textContent = totalCount > 99 ? "99+" : totalCount;
      vaultBadge.style.display = "inline-flex";
    } else {
      vaultBadge.style.display = "none";
    }
  }

  const myBottlesBtn = el.myBottlesBtn || document.getElementById("myBottlesBtn");
  if (myBottlesBtn) {
    myBottlesBtn.title = `Nháº­t kÃ½ (ÄÃ£ tháº£: ${sentCount} Â· ÄÃ£ vá»t: ${caughtCount} Â· ÄÃ£ lÆ°u: ${savedCount})`;
  }

  // TiÃªu Äá» modal
  const sentTitleCount = el.vaultSentTitleCount || document.getElementById("vaultSentTitleCount");
  if (sentTitleCount) sentTitleCount.textContent = sentCount;

  const pickedTitleCount = el.vaultPickedTitleCount || document.getElementById("vaultPickedTitleCount");
  if (pickedTitleCount) pickedTitleCount.textContent = caughtCount;

  const savedTitleCount = el.vaultSavedTitleCount || document.getElementById("vaultSavedTitleCount");
  if (savedTitleCount) savedTitleCount.textContent = savedCount;

  // Tabs bÃªn trong modal
  const tabSentBadge = el.tabSentBadge || document.getElementById("tabSentBadge");
  if (tabSentBadge) tabSentBadge.textContent = sentCount;

  const tabPickedBadge = el.tabPickedBadge || document.getElementById("tabPickedBadge");
  if (tabPickedBadge) tabPickedBadge.textContent = caughtCount;

  const tabSavedBadge = el.tabSavedBadge || document.getElementById("tabSavedBadge");
  if (tabSavedBadge) tabSavedBadge.textContent = savedCount;
}

function initVaultTabs() {
  const tabs = document.querySelectorAll('#myBottlesOverlay .tab-btn');
  tabs.forEach(tab => {
    tab.onclick = () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      currentVaultTab = tab.getAttribute('data-tab');
      loadVaultData(currentVaultTab, true);
    };
  });
}

let currentVaultTab = 'my-sent';

async function openMyBottles() {
  if (el.myBottlesOverlay) el.myBottlesOverlay.classList.add("open");
  updateVaultBadges();
  loadVaultData(currentVaultTab, true);
}

function renderVaultList(data, tabType) {
  if (!el.myBottlesList) return;
  el.myBottlesList.innerHTML = "";

  if (!data || data.length === 0) {
    if (tabType === 'my-saved') {
      el.myBottlesList.innerHTML = `
        <div style="text-align: center; padding: 35px 15px; opacity: 0.75;">
          <div style="font-size: 2rem; margin-bottom: 8px;">ð</div>
          <p style="font-size: 1rem; margin: 0 0 6px; font-weight: 600;">ChÆ°a cÃ³ thÆ° nÃ o ÄÆ°á»£c lÆ°u</p>
          <p style="font-size: 0.85rem; opacity: 0.8; margin: 0;">Khi Äá»c má»t bá»©c thÆ° yÃªu thÃ­ch, báº¥m nÃºt "ð LÆ°u" Äá» Äá»c láº¡i báº¥t ká»³ lÃºc nÃ o.</p>
        </div>
      `;
      return;
    }
    el.myBottlesList.innerHTML = `<p style='opacity:.6; text-align:center; font-size:1.05rem; padding: 20px 0;'>ChÆ°a cÃ³ dá»¯ liá»u trong má»¥c nÃ y.</p>`;
    return;
  }

  data.forEach(b => {
    const div = document.createElement("div");
    div.className = "my-bottle-item";
    div.dataset.id = b.id;
    const heartClass = b.hearts > 0 ? "highlight" : "";
    const replyClass = b.reply_count > 0 ? "highlight" : "";
    const statusText = b.status === "at_sea" ? "ð Äang trÃ´i" : (b.status === "pending" ? "â³ Chá» duyá»t áº£nh" : (b.status === "hidden" ? "ð« ÄÃ£ áº©n" : "ð£ ÄÃ£ ÄÆ°á»£c vá»t"));
    const nicknameHtml = b.nickname ? `<div class="nickname-tag">âï¸ ${escapeHTML(b.nickname)}</div>` : "";
    const isSaved = isBottleSaved(b.id);

    div.innerHTML = `
      <div class="my-bottle-header">
        ${nicknameHtml || '<span style="font-size:0.82rem; opacity:0.6; font-style:italic;">Má»t ngÆ°á»i láº¡ viáº¿t</span>'}
        <button type="button" class="save-bottle-btn ${isSaved ? 'is-saved' : ''}" data-id="${b.id}" title="${isSaved ? 'Bá» lÆ°u thÆ° nÃ y' : 'LÆ°u vÃ o má»¥c ÄÃ£ lÆ°u'}">
          ${isSaved ? 'ð ÄÃ£ lÆ°u' : 'ð LÆ°u'}
        </button>
      </div>
      <div class="text">"${escapeHTML(b.content)}"</div>
      <div class="stats">
        <span>${statusText}</span>
        <span class="${heartClass}">â¤ï¸ ${b.hearts || 0}</span>
        <span class="${replyClass}">ð¬ ${b.reply_count || 0}</span>
      </div>
    `;

    const saveBtn = div.querySelector(".save-bottle-btn");
    if (saveBtn) {
      saveBtn.onclick = (e) => {
        e.stopPropagation();
        const currentlySaved = isBottleSaved(b.id);
        if (currentlySaved) {
          removeSavedBottle(b.id);
          toast("ÄÃ£ bá» lÆ°u thÆ°.");
          if (tabType === 'my-saved') {
            div.style.transition = "opacity 0.25s, transform 0.25s";
            div.style.opacity = "0";
            div.style.transform = "scale(0.96)";
            setTimeout(() => {
              div.remove();
              updateVaultBadges();
              if (el.myBottlesList && el.myBottlesList.querySelectorAll(".my-bottle-item").length === 0) {
                renderVaultList([], 'my-saved');
              }
            }, 250);
          } else {
            saveBtn.innerHTML = "ð LÆ°u";
            saveBtn.classList.remove("is-saved");
            saveBtn.title = "LÆ°u vÃ o má»¥c ÄÃ£ lÆ°u";
            updateVaultBadges();
          }
        } else {
          saveBottleToStorage(b);
          toast("ÄÃ£ lÆ°u thÆ° vÃ o má»¥c ÄÃ£ lÆ°u! ð");
          saveBtn.innerHTML = "ð ÄÃ£ lÆ°u";
          saveBtn.classList.add("is-saved");
          saveBtn.title = "Bá» lÆ°u thÆ° nÃ y";
          updateVaultBadges();
        }
        if (current && Number(current.id) === Number(b.id)) {
          updateCardSaveBtn(!currentlySaved);
        }
      };
    }

    div.style.cursor = "pointer";
    div.onclick = (e) => {
      if (e.target.closest('.delete-btn') || e.target.closest('.save-bottle-btn')) return;
      if (el.myBottlesOverlay) el.myBottlesOverlay.classList.remove("open");
      showBottle(b, false);
    };

    if (tabType === 'my-sent') {
      const delBtn = document.createElement("button");
      delBtn.className = "delete-btn";
      delBtn.innerHTML = "ðï¸ XÃ³a chai";
      delBtn.title = "Thu há»i chai nÃ y";
      delBtn.onclick = async (e) => {
        e.stopPropagation();
        if (!confirm("Báº¡n cÃ³ cháº¯c muá»n xÃ³a vÄ©nh viá»n chai nÃ y khá»i biá»n khÃ´ng?")) return;

        delBtn.disabled = true;
        delBtn.innerHTML = "â³ Äang xÃ³a...";

        const { error: delError } = await supabase.rpc("delete_my_bottle", {
          b_id: b.id,
          p_device_id: myDeviceId
        });

        if (delError) {
          console.error(delError);
          toast("KhÃ´ng thá» xÃ³a chai lÃºc nÃ y.");
          delBtn.disabled = false;
          delBtn.innerHTML = "ðï¸ XÃ³a chai";
          return;
        }

        // XÃ³a ID khá»i LocalStorage
        let myIds = getMyBottles().filter(id => Number(id) !== Number(b.id));
        try { localStorage.setItem("my_bottle_ids", JSON.stringify(myIds)); } catch (err) { }

        // XÃ³a khá»i cache
        removeBottleFromSentCache(b.id);

        toast("ÄÃ£ thu há»i chai thÃ nh cÃ´ng.");
        div.style.transition = "opacity 0.25s, transform 0.25s";
        div.style.opacity = "0";
        div.style.transform = "scale(0.96)";
        setTimeout(() => {
          div.remove();
          updateVaultBadges();
          if (el.myBottlesList && el.myBottlesList.querySelectorAll(".my-bottle-item").length === 0) {
            renderVaultList([], 'my-sent');
          }
        }, 250);
      };

      const delContainer = document.createElement("div");
      delContainer.style.cssText = "display:flex; justify-content:flex-end; margin-top:8px; padding-top:8px; border-top:1px dashed rgba(143,227,240,.2);";

      delBtn.style.cssText = "background:transparent; border:1px solid rgba(143,227,240,.3); color:var(--glow); font-family:inherit; font-size:0.85rem; cursor:pointer; padding:4px 10px; border-radius:6px; transition:0.2s;";
      delBtn.onmouseover = () => { delBtn.style.background = "rgba(255,80,80,0.1)"; delBtn.style.borderColor = "#ff4d4d"; delBtn.style.color = "#ff4d4d"; };
      delBtn.onmouseout = () => { delBtn.style.background = "transparent"; delBtn.style.borderColor = "rgba(143,227,240,.3)"; delBtn.style.color = "var(--glow)"; };

      delContainer.appendChild(delBtn);
      div.appendChild(delContainer);
    }
    el.myBottlesList.appendChild(div);
  });
}

async function loadVaultData(tabType, force = false) {
  if (tabType !== 'my-saved' && (isMaintenanceActive || isApiInBackoff() || !supabase)) return;
  let data = [];

  try {
    if (tabType === 'my-support') {
      await loadUserSupportTickets();
      return;
    }
    if (tabType === 'my-saved') {
      const savedList = getSavedBottles();
      renderVaultList(savedList, 'my-saved');
      updateVaultBadges();
      return;
    }
    if (tabType === 'my-sent') {
      const cached = getHistoryCache(CACHE_KEY_SENT);

      if (cached && Array.isArray(cached.data)) {
        renderVaultList(cached.data, 'my-sent');
        updateVaultBadges();
      } else {
        el.myBottlesList.innerHTML = "<p style='text-align:center;'>Äang táº£i...</p>";
      }

      const localIds = getMyBottles();

      let dbBottles = [];
      const { data: fetched, error: fetchError } = await supabase
        .from("bottles")
        .select("id,content,nickname,created_at,status,device_id,hearts,reply_count")
        .eq("device_id", myDeviceId)
        .order("created_at", { ascending: false })
        .limit(60);

      if (fetchError) {
        console.warn("Lá»i Äá»ng bá» danh sÃ¡ch chai tá»« Supabase:", fetchError);
        return;
      }

      if (Array.isArray(fetched)) {
        dbBottles = fetched.filter(b => b.device_id !== "Há» thá»ng Biá»n" && !isSeededBottleId(b.id));
      }

      const map = new Map();
      dbBottles.forEach(b => map.set(Number(b.id), b));

      const missingIds = localIds.filter(id => !map.has(Number(id)));
      if (missingIds.length > 0) {
        for (let i = 0; i < missingIds.length; i += 100) {
          const chunk = missingIds.slice(i, i + 100);
          const { data: missingBottles, error: missingError } = await supabase
            .from("bottles")
            .select("id,content,nickname,created_at,status,device_id,hearts,reply_count")
            .in("id", chunk);

          if (!missingError && Array.isArray(missingBottles)) {
            missingBottles
              .filter(b => b.device_id !== "Há» thá»ng Biá»n" && !isSeededBottleId(b.id))
              .forEach(b => map.set(Number(b.id), b));
          }
        }
      }

      const validBottles = Array.from(map.values());
      validBottles.sort((a, b) => (new Date(b.created_at || 0) - new Date(a.created_at || 0)) || (b.id - a.id));

      const validIds = validBottles.map(b => Number(b.id));

      try {
        localStorage.setItem("my_bottle_ids", JSON.stringify(validIds));
      } catch (e) { }

      setHistoryCache(CACHE_KEY_SENT, validBottles);
      isSentHistoryDirty = false;

      if (currentVaultTab === 'my-sent' && el.myBottlesOverlay && el.myBottlesOverlay.classList.contains("open")) {
        renderVaultList(validBottles, 'my-sent');
      }
      updateVaultBadges();
    } else {
      const cached = getHistoryCache(CACHE_KEY_CAUGHT);
      const isStale = !cached || (Date.now() - cached.updatedAt > HISTORY_CACHE_TTL);
      const needFetch = force || isCaughtHistoryDirty || isStale;

      if (cached && Array.isArray(cached.data)) {
        renderVaultList(cached.data, 'my-picked');
        updateVaultBadges();
        if (!needFetch) {
          return;
        }
      } else {
        el.myBottlesList.innerHTML = "<p style='text-align:center;'>Äang táº£i...</p>";
      }

      const localPickedIds = getPickedBottles();

      let dbPickedBottles = [];
      const res = await supabase.rpc("get_picked_bottles", { p_device_id: myDeviceId });
      if (!res.error && Array.isArray(res.data)) {
        dbPickedBottles = res.data;
        dbPickedBottles.forEach(b => {
          const numId = Number(b.id);
          if (numId) {
            dbPickedIdsCache.add(numId);
            sessionPickedIds.add(numId);
          }
          if (b.content) saveSeenContent(b.content);
        });
      }

      const dbPickedIds = dbPickedBottles.map(b => Number(b.id));
      const allPickedIds = Array.from(new Set([...dbPickedIds, ...localPickedIds])).filter(Boolean);

      try { localStorage.setItem("picked_bottle_ids", JSON.stringify(allPickedIds)); } catch (e) { }

      if (allPickedIds.length === 0) {
        setHistoryCache(CACHE_KEY_CAUGHT, []);
        isCaughtHistoryDirty = false;
        renderVaultList([], 'my-picked');
        updateVaultBadges();
        return;
      }

      const map = new Map();
      dbPickedBottles.forEach(b => map.set(Number(b.id), b));

      const idsNeedingFullData = allPickedIds.filter(id => {
        const existing = map.get(id);
        return !existing || !('nickname' in existing) || !existing.created_at;
      });
      if (idsNeedingFullData.length > 0) {
        for (let i = 0; i < idsNeedingFullData.length; i += 150) {
          const chunk = idsNeedingFullData.slice(i, i + 150);
          const { data: extraBottles } = await supabase
            .from("bottles")
            .select("id, content, nickname, created_at, status, hearts, reply_count, device_id")
            .in("id", chunk);
          if (Array.isArray(extraBottles)) {
            extraBottles.forEach(b => {
              map.set(Number(b.id), b);
              if (b.content) saveSeenContent(b.content);
            });
          }
        }
      }

      data = allPickedIds.map(id => map.get(id)).filter(Boolean);

      setHistoryCache(CACHE_KEY_CAUGHT, data);
      isCaughtHistoryDirty = false;
      renderVaultList(data, 'my-picked');
      updateVaultBadges();
    }
  } catch (err) {
    console.error("Lá»i táº£i nháº­t kÃ½:", err);
    if (!el.myBottlesList.querySelector(".my-bottle-item")) {
      el.myBottlesList.innerHTML = "<p style='color:#ff6b6b; text-align:center;'>Lá»i táº£i dá»¯ liá»u. Vui lÃ²ng thá»­ láº¡i.</p>";
    }
  }
}

async function loadUserSupportTickets() {
  if (isMaintenanceActive || isApiInBackoff() || !supabase) return;
  if (!el.myBottlesList) return;
  el.myBottlesList.innerHTML = `<div style="text-align:center; padding: 25px 0; opacity: 0.75;"><div class="spinner" style="margin: 0 auto 10px; width: 24px; height: 24px;"></div>Äang táº£i danh sÃ¡ch yÃªu cáº§u há» trá»£...</div>`;

  try {
    const { data: tickets, error } = await supabase.rpc("get_user_support_tickets", {
      p_device_id: myDeviceId
    });

    if (error) throw error;

    renderUserSupportTickets(Array.isArray(tickets) ? tickets : []);
  } catch (err) {
    console.error("Lá»i táº£i support tickets phÃ­a ngÆ°á»i dÃ¹ng:", err);
    el.myBottlesList.innerHTML = `<p style="color:#ff6b6b; text-align:center; padding:20px 0;">Lá»i khi táº£i yÃªu cáº§u há» trá»£: ${escapeHTML(err.message)}</p>`;
  }
}

function renderUserSupportTickets(tickets) {
  if (!el.myBottlesList) return;
  el.myBottlesList.innerHTML = "";

  if (!tickets || tickets.length === 0) {
    el.myBottlesList.innerHTML = `
      <div style="text-align:center; padding: 30px 10px; opacity: 0.8;">
        <p style="font-size: 1.05rem; margin-bottom: 8px;">Báº¡n chÆ°a gá»­i yÃªu cáº§u há» trá»£ nÃ o.</p>
        <p style="font-size: 0.84rem; opacity: 0.7; line-height: 1.5;">Náº¿u gáº·p sá»± cá» hoáº·c cáº§n khiáº¿u náº¡i, báº¡n hÃ£y báº¥m vÃ o biá»u tÆ°á»£ng ð Há» Trá»£ á» gÃ³c mÃ n hÃ¬nh Äá» gá»­i yÃªu cáº§u nhÃ©.</p>
      </div>
    `;
    return;
  }

  tickets.forEach(t => {
    const card = document.createElement("div");
    card.className = "user-ticket-card";

    let statusText = "ð´ ChÆ°a xá»­ lÃ½";
    let statusColor = "#fca5a5";
    if (t.status === "resolved") {
      statusText = "ð¢ ÄÃ£ giáº£i quyáº¿t";
      statusColor = "#86efac";
    } else if (t.status === "closed") {
      statusText = "âª ÄÃ£ ÄÃ³ng";
      statusColor = "#cbd5e1";
    }

    const timeStr = t.created_at ? new Date(t.created_at).toLocaleString("vi-VN") : "";
    const numId = Number(t.id);

    card.innerHTML = `
      <div class="user-ticket-header">
        <span class="user-ticket-title">ð #${numId} Â· ${escapeHTML(t.topic || "Há» trá»£ chung")}</span>
        <span style="font-size: 0.76rem; font-weight: 600; color: ${statusColor}; background: rgba(0,0,0,0.25); padding: 2px 8px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.1);">${statusText}</span>
      </div>
      <div class="user-ticket-time">â±ï¸ Gá»­i lÃºc: ${escapeHTML(timeStr)}</div>
      <div class="user-ticket-body">${escapeHTML(t.content)}</div>

      <!-- Khu vá»±c xem trao Äá»i / pháº£n há»i 2 chiá»u -->
      <div>
        <button class="user-ticket-toggle-btn" id="btnToggleUserMsgs_${numId}">
          ð¬ Xem pháº£n há»i <span id="chevronUserMsgs_${numId}">â¾</span>
        </button>

        <div id="userMsgBox_${numId}" class="user-ticket-thread" style="display: none;">
          <div id="userMsgList_${numId}" class="user-ticket-msg-list">
            <div style="text-align: center; opacity: 0.7; font-size: 0.8rem; padding: 10px;">Äang táº£i tin nháº¯n...</div>
          </div>

          <div class="user-ticket-reply-row">
            <input type="text" id="userReplyInput_${numId}" class="user-ticket-reply-input" maxlength="1000" placeholder="Nháº­p pháº£n há»i gá»­i Äáº¿n Ban Quáº£n Trá»...">
            <button id="btnSendUserReply_${numId}" class="user-ticket-reply-btn">Gá»­i</button>
          </div>
        </div>
      </div>
    `;

    el.myBottlesList.appendChild(card);

    const toggleBtn = card.querySelector(`#btnToggleUserMsgs_${numId}`);
    if (toggleBtn) {
      toggleBtn.onclick = () => toggleUserTicketMessages(numId);
    }
    const sendBtn = card.querySelector(`#btnSendUserReply_${numId}`);
    if (sendBtn) {
      sendBtn.onclick = () => sendUserTicketReply(numId);
    }
    const replyInput = card.querySelector(`#userReplyInput_${numId}`);
    if (replyInput) {
      replyInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          sendUserTicketReply(numId);
        }
      });
    }
  });
}

async function toggleUserTicketMessages(ticketId) {
  const box = document.getElementById(`userMsgBox_${ticketId}`);
  const toggleBtn = document.getElementById(`btnToggleUserMsgs_${ticketId}`);
  if (!box) return;

  if (box.style.display === "none") {
    if (isMaintenanceActive || isApiInBackoff() || !supabase) return;
    box.style.display = "block";
    if (toggleBtn) toggleBtn.innerHTML = `ð¬ Thu gá»n <span id="chevronUserMsgs_${ticketId}">â´</span>`;
    await loadUserTicketMessages(ticketId);
  } else {
    box.style.display = "none";
    if (toggleBtn) toggleBtn.innerHTML = `ð¬ Xem pháº£n há»i <span id="chevronUserMsgs_${ticketId}">â¾</span>`;
  }
}

async function loadUserTicketMessages(ticketId) {
  const list = document.getElementById(`userMsgList_${ticketId}`);
  if (!list) return;
  list.innerHTML = `<div style="text-align: center; opacity: 0.7; font-size: 0.8rem; padding: 8px;">Äang táº£i tin nháº¯n...</div>`;

  try {
    const { data: msgs, error } = await supabase.rpc("get_user_ticket_messages", {
      p_ticket_id: Number(ticketId),
      p_device_id: myDeviceId
    });

    if (error) throw error;
    renderUserTicketMessagesList(ticketId, Array.isArray(msgs) ? msgs : []);
  } catch (err) {
    console.error("Lá»i táº£i tin nháº¯n pháº£n há»i:", err);
    list.innerHTML = `<div style="color: #ff6b6b; font-size: 0.8rem; padding: 8px;">Lá»i táº£i tin nháº¯n: ${escapeHTML(err.message)}</div>`;
  }
}

function renderUserTicketMessagesList(ticketId, msgs) {
  const list = document.getElementById(`userMsgList_${ticketId}`);
  if (!list) return;

  if (!msgs || msgs.length === 0) {
    list.innerHTML = `<div style="text-align: center; opacity: 0.65; font-size: 0.8rem; padding: 12px 6px;">ChÆ°a cÃ³ pháº£n há»i nÃ o. Ban Quáº£n Trá» sáº½ sá»m kiá»m tra vÃ  tráº£ lá»i táº¡i ÄÃ¢y.</div>`;
    return;
  }

  list.innerHTML = msgs.map(m => {
    const isAdmin = m.sender_type === "admin";
    const senderTitle = isAdmin ? "ð¡ï¸ Ban Quáº£n Trá»" : "ð¤ Báº¡n";
    const dateStr = m.created_at ? new Date(m.created_at).toLocaleString("vi-VN") : "";
    const bubbleClass = isAdmin ? "user-msg-bubble from-admin" : "user-msg-bubble from-user";
    const titleColor = isAdmin ? "#6ee7b7" : "#a5b4fc";

    return `
      <div class="${bubbleClass}">
        <div class="user-msg-meta">
          <strong style="color: ${titleColor}; font-weight: 600;">${senderTitle}</strong>
          <span>${escapeHTML(dateStr)}</span>
        </div>
        <div style="white-space: pre-wrap; word-break: break-word; color: #fff;">${escapeHTML(m.message)}</div>
      </div>
    `;
  }).join("");

  list.scrollTop = list.scrollHeight;
}

async function sendUserTicketReply(ticketId) {
  if (isMaintenanceActive || isApiInBackoff() || !supabase) return;
  const input = document.getElementById(`userReplyInput_${ticketId}`);
  const sendBtn = document.getElementById(`btnSendUserReply_${ticketId}`);
  if (!input) return;
  const text = input.value.trim();

  if (!text || text.length < 2) {
    return toast("Vui lÃ²ng nháº­p ná»i dung pháº£n há»i (tá»i thiá»u 2 kÃ½ tá»±)!", 3500);
  }
  if (text.length > 1000) {
    return toast("Ná»i dung pháº£n há»i vÆ°á»£t quÃ¡ 1000 kÃ½ tá»±!", 3500);
  }

  const spam = containsSpam(text) || checkSpam(text, false);
  if (spam) {
    return toast(spam, 4500);
  }

  if (sendBtn) {
    sendBtn.disabled = true;
    sendBtn.textContent = "...";
  }

  try {
    const { error } = await supabase.from("support_ticket_messages").insert({
      ticket_id: Number(ticketId),
      sender_type: "user",
      sender_device_id: myDeviceId,
      message: text
    });

    if (error) throw error;

    // Tá»± cáº­p nháº­t updated_at trÃªn ticket
    try {
      await supabase.from("support_tickets").update({ updated_at: new Date().toISOString() }).eq("id", Number(ticketId));
    } catch (ignoreErr) { }

    input.value = "";
    toast("ÄÃ£ gá»­i pháº£n há»i thÃ nh cÃ´ng! Ban Quáº£n Trá» sáº½ sá»m xem xÃ©t.", 4000);
    await loadUserTicketMessages(ticketId);
  } catch (err) {
    console.error("Lá»i gá»­i pháº£n há»i:", err);
    toast("Lá»i khi gá»­i pháº£n há»i: " + (err.message || "Vui lÃ²ng thá»­ láº¡i sau"), 4500);
  } finally {
    if (sendBtn) {
      sendBtn.disabled = false;
      sendBtn.textContent = "Gá»­i";
    }
  }
}


// --- QUáº¢N LÃ BÃO CÃO BÃNH LUáº¬N (CHá»NG TRÃNG Láº¶P TRÃN TRÃNH DUYá»T) ---
const REPORTED_REPLIES_KEY = "ttc_reported_replies";

function getReportedReplies() {
  try {
    const raw = localStorage.getItem(REPORTED_REPLIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function hasReportedReply(replyId) {
  if (!replyId) return false;
  const list = getReportedReplies();
  return list.includes(Number(replyId));
}

function addReportedReply(replyId) {
  if (!replyId) return;
  try {
    const list = getReportedReplies();
    const num = Number(replyId);
    if (!list.includes(num)) {
      list.push(num);
      localStorage.setItem(REPORTED_REPLIES_KEY, JSON.stringify(list));
    }
  } catch (e) { }
}

async function loadReplies(bottleId) {
  if (isMaintenanceActive || isApiInBackoff() || !supabase || !isValidPositiveIntId(bottleId)) return;
  let replies = [];
  const { data, error } = await supabase.rpc("get_replies", { b_id: bottleId });
  if (!error && Array.isArray(data)) {
    replies = data;
  } else {
    // Fallback: truy váº¥n trá»±c tiáº¿p báº£ng replies (sáº¯p xáº¿p má»i nháº¥t lÃªn Äáº§u)
    const { data: directData } = await supabase
      .from("replies")
      .select("id, bottle_id, content, created_at, device_id, is_admin, report_count")
      .eq("bottle_id", bottleId)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(100);
    if (Array.isArray(directData)) {
      replies = directData;
    }
  }

  el.replyList.innerHTML = "";
  if (!replies || replies.length === 0) {
    el.replyList.innerHTML = "<span style='font-size:.9rem;opacity:.6'>ChÆ°a cÃ³ lá»i nháº¯n nÃ o. HÃ£y lÃ  ngÆ°á»i Äáº§u tiÃªn!</span>";
    el.repliesBox.style.display = "none";
    if (el.replyCount) el.replyCount.textContent = 0;
  } else {
    if (el.replyCount) el.replyCount.textContent = replies.length;

    // Sáº¯p xáº¿p theo thá»© tá»± thá»i gian giáº£m dáº§n (má»i nháº¥t á» trÃªn cÃ¹ng, cÅ© hÆ¡n á» dÆ°á»i)
    const sorted = [...replies].sort((a, b) => {
      if (a.created_at && b.created_at) {
        const timeDiff = new Date(b.created_at) - new Date(a.created_at);
        if (timeDiff !== 0) return timeDiff;
      }
      if (a.id && b.id) return Number(b.id) - Number(a.id);
      return 0;
    });

    sorted.forEach(r => {
      const p = document.createElement("div");
      p.className = "reply-item";
      p.style.cssText = "display:flex; align-items:flex-start; justify-content:space-between; gap:8px;";

      const textSpan = document.createElement("span");
      textSpan.style.cssText = "flex:1; word-break:break-word;";
      textSpan.textContent = `"${r.content}"`; // An toÃ n vá»i XSS
      p.appendChild(textSpan);

      // Khung chá»©a cÃ¡c nÃºt hÃ nh Äá»ng (XÃ³a cá»§a mÃ¬nh / BÃ¡o cÃ¡o cá»§a ngÆ°á»i khÃ¡c)
      const actionBox = document.createElement("div");
      actionBox.className = "reply-item-actions";

      // 1. Chá» hiá»n nÃºt xÃ³a náº¿u bÃ¬nh luáº­n thuá»c chÃ­nh thiáº¿t bá» hiá»n táº¡i
      if (r.id && r.device_id && r.device_id === myDeviceId) {
        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.title = "XÃ³a lá»i nháº¯n cá»§a báº¡n";
        delBtn.textContent = "ðï¸";
        delBtn.style.cssText = "background:transparent; border:none; color:rgba(42,32,24,0.5); cursor:pointer; padding:0 4px; font-size:0.85rem; flex-shrink:0;";
        delBtn.onclick = async () => {
          if (!confirm("Báº¡n muá»n xÃ³a lá»i nháº¯n nÃ y?")) return;
          delBtn.disabled = true;

          const { data: ok, error } = await supabase.rpc("delete_my_reply", {
            r_id: r.id,
            p_device_id: myDeviceId
          });

          if (error || !ok) {
            toast("KhÃ´ng thá» xÃ³a lá»i nháº¯n lÃºc nÃ y.");
            delBtn.disabled = false;
            return;
          }

          if (current) {
            current.reply_count = Math.max(0, (current.reply_count || 1) - 1);
            updateBottleInCaches(current.id, { reply_count: current.reply_count });
          }
          toast("ÄÃ£ xÃ³a lá»i nháº¯n.");
          await loadReplies(bottleId);
        };
        actionBox.appendChild(delBtn);
      } else if (r.id) {
        // 2. BÃ¬nh luáº­n cá»§a ngÆ°á»i khÃ¡c -> NÃºt BÃ¡o cÃ¡o tinh táº¿
        const reportBtn = document.createElement("button");
        reportBtn.type = "button";
        reportBtn.className = "reply-report-btn";
        reportBtn.innerHTML = "â ï¸";
        reportBtn.title = "BÃ¡o cÃ¡o bÃ¬nh luáº­n nÃ y";

        const isReported = hasReportedReply(r.id);
        if (isReported) {
          reportBtn.classList.add("is-reported");
          reportBtn.title = "Báº¡n ÄÃ£ bÃ¡o cÃ¡o bÃ¬nh luáº­n nÃ y";
          reportBtn.style.opacity = "0.4";
        }

        reportBtn.onclick = async (e) => {
          e.stopPropagation();
          if (hasReportedReply(r.id)) {
            return toast("Báº¡n ÄÃ£ bÃ¡o cÃ¡o bÃ¬nh luáº­n nÃ y rá»i.");
          }

          if (!confirm("Báº¡n cÃ³ cháº¯c cháº¯n muá»n bÃ¡o cÃ¡o bÃ¬nh luáº­n nÃ y vÃ¬ vi pháº¡m tiÃªu chuáº©n cá»ng Äá»ng?")) return;

          reportBtn.disabled = true;
          addReportedReply(r.id);
          reportBtn.classList.add("is-reported");
          reportBtn.style.opacity = "0.4";

          try {
            let res = null;
            // 1. Thá»­ gá»i hÃ m RPC nguyÃªn tá»­ report_reply
            try {
              const { data, error } = await supabase.rpc("report_reply", {
                p_reply_id: r.id,
                p_device_id: myDeviceId,
                p_reason: "Ná»i dung khÃ´ng phÃ¹ há»£p"
              });
              if (!error && data) res = data;
            } catch (rpcErr) {
              console.warn("RPC report_reply lá»i hoáº·c chÆ°a cÃ³, dÃ¹ng fallback:", rpcErr);
            }

            // 2. Fallback náº¿u RPC chÆ°a náº¡p trÃªn database
            if (!res) {
              try {
                await supabase.from("reply_reports").insert({
                  reply_id: r.id,
                  bottle_id: bottleId,
                  device_id: myDeviceId,
                  reporter_device_id: myDeviceId,
                  reported_device_id: r.device_id || null,
                  reason: "Ná»i dung khÃ´ng phÃ¹ há»£p"
                });
              } catch (fbErr) {
                try {
                  await supabase.from("reply_reports").insert({
                    reply_id: r.id,
                    bottle_id: bottleId,
                    device_id: myDeviceId,
                    reason: "Ná»i dung khÃ´ng phÃ¹ há»£p"
                  });
                } catch (e) { }
              }

              const currentReports = Number(r.report_count) || 0;
              const nextReports = currentReports + 1;
              if (nextReports >= 3) {
                await supabase.from("replies").delete().eq("id", r.id);
                if (current) {
                  const newCount = Math.max(0, (current.reply_count || 1) - 1);
                  await supabase.from("bottles").update({ reply_count: newCount }).eq("id", bottleId);
                }
                res = { success: true, deleted: true, report_count: nextReports };
              } else {
                await supabase.from("replies").update({ report_count: nextReports }).eq("id", r.id);
                res = { success: true, deleted: false, report_count: nextReports };
              }
            }

            if (res && res.deleted) {
              toast("BÃ¬nh luáº­n ÄÃ£ nháº­n Äá»§ 3 lÆ°á»£t bÃ¡o cÃ¡o vÃ  ÄÃ£ tá»± Äá»ng biáº¿n máº¥t!");
              if (current) {
                current.reply_count = Math.max(0, (current.reply_count || 1) - 1);
                updateBottleInCaches(current.id, { reply_count: current.reply_count });
              }
              await loadReplies(bottleId);
            } else {
              toast("Cáº£m Æ¡n báº¡n! BÃ¡o cÃ¡o bÃ¬nh luáº­n ÄÃ£ ÄÆ°á»£c ghi nháº­n.");
            }
          } catch (err) {
            console.error("Lá»i khi bÃ¡o cÃ¡o bÃ¬nh luáº­n:", err);
            toast("Cáº£m Æ¡n báº¡n! BÃ¡o cÃ¡o bÃ¬nh luáº­n ÄÃ£ ÄÆ°á»£c ghi nháº­n.");
          } finally {
            reportBtn.disabled = false;
          }
        };
        actionBox.appendChild(reportBtn);
      }

      p.appendChild(actionBox);
      el.replyList.appendChild(p);
    });
    el.repliesBox.style.display = "block";

    // Tá»± Äá»ng cuá»n thanh cuá»n cá»§a #replyList lÃªn Äáº§u Äá» ngÆ°á»i dÃ¹ng tháº¥y ngay bÃ¬nh luáº­n má»i nháº¥t
    el.replyList.scrollTop = 0;
    requestAnimationFrame(() => {
      el.replyList.scrollTop = 0;
    });
  }
}

async function checkSharedLink() {
  if (isMaintenanceActive || isApiInBackoff() || !supabase) return;
  const params = new URLSearchParams(window.location.search);
  const bottleId = params.get("chai");
  if (!bottleId) return;

  el.loading.classList.add("show");
  try {
    let bottle = null;
    const { data: fullRow } = await supabase
      .from("bottles")
      .select("id, content, nickname, created_at, status, hearts, reply_count, device_id")
      .eq("id", bottleId)
      .maybeSingle();

    if (fullRow) {
      bottle = fullRow;
    } else {
      const { data, error } = await supabase.rpc("get_bottle_by_id", { b_id: bottleId });
      if (error) throw error;
      if (data && data.length > 0) bottle = data[0];
    }

    if (bottle) {
      // Cháº·n xem lÃ©n chai chÆ°a duyá»t hoáº·c ÄÃ£ áº©n náº¿u khÃ´ng pháº£i ngÆ°á»i gá»­i
      if ((bottle.status === 'pending' || bottle.status === 'hidden') && bottle.device_id !== myDeviceId) {
        toast("Chai nÃ y Äang chá» kiá»m duyá»t hoáº·c khÃ´ng cÃ²n tá»n táº¡i.", 4500);
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
      }
      await showBottle(bottle, false);
    } else {
      toast("Chai nÃ y ÄÃ£ trÃ´i Äi máº¥t rá»i.");
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  } catch (err) {
    console.error(err);
  } finally {
    el.loading.classList.remove("show");
  }
}

async function showBottle(data, markAsPicked = true) {
  current = data;
  if (markAsPicked) {
    if (supabase && configured && isValidPositiveIntId(current?.id)) {
      const pickedBottleId = Number(current.id);
      supabase.rpc("set_bottle_picked", { b_id: pickedBottleId }).then(({ error: e }) => {
        if (!e) return;
        if (isMaintenanceError(e)) {
          activateMaintenanceUI();
          toast("Biá»n Äang báº£o trÃ¬. Khung giá» má» cá»­a: 12:00 â 15:00 vÃ  21:00 â 24:00. ð", 4500);
          return;
        }
        console.error(e);
      });
      savePickedBottle(pickedBottleId);
      addBottleToCaughtCache(data);
      dbPickedIdsCache.add(pickedBottleId);
      saveCachedDbPickedIds(Array.from(dbPickedIdsCache));
    }
    if (data?.content) saveSeenContent(data.content);
  }

  if (el.from) {
    if (data.is_admin_pinned === true || data.device_id === "ADMIN") {
      const adminNick = data.nickname ? String(data.nickname).trim() : "NgÆ°á»i gÃ¡c biá»n";
      el.from.innerHTML = `<span style="color:#0284c7;font-weight:600;">ð ThÆ° tá»« ${escapeHTML(adminNick)}</span>`;
    } else {
      const cleanNick = data.nickname ? String(data.nickname).trim() : "";
      el.from.innerHTML = cleanNick ? `${escapeHTML(cleanNick)} viáº¿t:` : "Má»t ngÆ°á»i láº¡ viáº¿t:";
    }
  }

  el.letter.innerHTML = "";



  if (data.content) {
    const textNode = document.createElement("span");
    textNode.style.display = "block";
    textNode.style.whiteSpace = "pre-wrap";
    textNode.style.wordBreak = "break-word";
    textNode.style.overflowWrap = "anywhere";
    textNode.textContent = data.content; // An toÃ n vá»i XSS
    el.letter.appendChild(textNode);
  }

  el.heartCount.textContent = `â¤ï¸ ${data.hearts || 0}`;
  updateCardSaveBtn(isBottleSaved(data.id));

  el.repliesBox.style.display = "none";
  el.replyForm.style.display = "none";
  el.replyInput.value = "";
  el.replyList.innerHTML = "";

  el.reportBtn.disabled = false;
  if (el.letter) el.letter.scrollTop = 0;
  if (el.card) el.card.scrollTop = 0;
  el.card.style.display = "flex";
  el.card.classList.remove("leave"); void el.card.offsetWidth; el.card.classList.add("show");

  document.body.classList.add("reading-letter");

  clearTimeout(autoThrowTimer);
  clearInterval(countdownInterval);

  let timeLeft = 5 * 60;
  const timerEl = document.getElementById("countdownTimer");

  if (timerEl) {
    timerEl.style.display = "inline-flex";
    timerEl.textContent = `â³ 05:00`;

    countdownInterval = setInterval(() => {
      timeLeft--;
      const m = Math.floor(timeLeft / 60);
      const s = timeLeft % 60;
      timerEl.textContent = `â³ ${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;

      if (timeLeft <= 0) {
        clearInterval(countdownInterval);
        timerEl.textContent = "â Äang trÃ´i...";
      }
    }, 1000);
  }

  autoThrowTimer = setTimeout(() => {
    if (current && current.id === data.id) {
      toast("ÄÃ£ 5 phÃºt, chai tá»± Äá»ng trÃ´i Äi nhÃ©.");
      throwBack(true);
    }
  }, 5 * 60 * 1000);

  el.likeBtn.focus();
  refreshCount();

  await loadReplies(current.id);
}

function openWriter() {
  if (isDeviceBanned) {
    return toast("Thiáº¿t bá» cá»§a báº¡n ÄÃ£ bá» khÃ³a tÃ­nh nÄng do vi pháº¡m tiÃªu chuáº©n cá»ng Äá»ng.", 4500);
  }
  if (!configured) return toast("ChÆ°a cáº¥u hÃ¬nh Supabase.");
  el.msg.value = "";
  if (el.nicknameInput) el.nicknameInput.value = "";
  checkAndRefreshDeviceQuota();
  updateCounter();
  el.overlay.classList.add("open"); el.msg.focus();
}

function closeWriter() {
  el.overlay.classList.remove("open");
  el.throwBtn.focus();
  if (el.nicknameInput) el.nicknameInput.value = "";
}

function updateCounter() {
  const n = el.msg.value.length;
  el.counter.textContent = `${n} / ${MAX_LEN}`;
  el.counter.classList.toggle("warn", n >= MAX_LEN - 30);

  const isInputEmpty = el.msg.value.trim().length === 0;
  const isQuotaExhausted = Boolean(currentDeviceQuota && currentDeviceQuota.daily_limit >= 0 && currentDeviceQuota.remaining <= 0);

  el.sendBtn.disabled = isInputEmpty || isQuotaExhausted;
}

let isSendingBottle = false;

async function sendBottle() {
  if (isSendingBottle) return;
  if (isDeviceBanned) {
    return toast("Thiáº¿t bá» cá»§a báº¡n ÄÃ£ bá» khÃ³a tÃ­nh nÄng do vi pháº¡m tiÃªu chuáº©n cá»ng Äá»ng.", 4500);
  }
  if (isApiInBackoff()) {
    const waitSec = Math.max(1, Math.ceil((nextAllowedApiTime - Date.now()) / 1000));
    return toast(`MÃ¡y chá»§ Äang táº¡m thá»i quÃ¡ táº£i hoáº·c báº£o trÃ¬ (503/429). Vui lÃ²ng Äá»£i ${waitSec}s rá»i tháº£ thÆ° nhÃ©! ð`, 4000);
  }
  const quota = currentDeviceQuota || getCachedDailyQuota();
  if (quota && quota.daily_limit >= 0 && quota.remaining <= 0) {
    return toast(`Báº¡n ÄÃ£ dÃ¹ng háº¿t lÆ°á»£t tháº£ chai hÃ´m nay (${quota.used_today || quota.daily_limit}/${quota.daily_limit} chai). Báº¡n váº«n cÃ³ thá» vá»t vÃ  Äá»c thÆ° cá»§a má»i ngÆ°á»i nhÃ©! ð`, 5000);
  }
  const content = el.msg.value.trim().slice(0, MAX_LEN);
  const nickname = el.nicknameInput ? el.nicknameInput.value.trim().slice(0, 20) : "";

  if (!content) return toast("Vui lÃ²ng nháº­p ná»i dung thÆ°!");

  const spamError = containsSpam(content) || checkSpam(content, true);
  if (spamError) { toast(spamError, 4500); return; }

  if (nickname) {
    const nickSpamError = containsSpam(nickname) || checkSpam(nickname, false);
    if (nickSpamError) { toast("Biá»t danh khÃ´ng há»£p lá»: " + nickSpamError, 4500); return; }
  }

  isSendingBottle = true;
  el.sendBtn.disabled = true;
  el.loading.classList.add("show");

  try {
    let newId = null;
    let error = null;
    let handledByApi = false;

    try {
      const apiRes = await postApiWithRetry("/api/submit-bottle", {
        content,
        nickname: nickname || null,
        deviceId: myDeviceId
      }, 10000);

      if (apiRes.status !== 404 || !isLocalStaticDev) {
        handledByApi = true;
        const apiData = await apiRes.json().catch(() => ({}));
        if (!apiRes.ok || !apiData.success) {
          error = new Error(apiData.error || `HTTP ${apiRes.status}`);
          error.code = apiData.code || String(apiRes.status);
          if (apiData.reason) error.reason = apiData.reason;
        } else {
          newId = apiData.bottle || null;
        }
      }
    } catch (apiErr) {
      if (!isLocalStaticDev || apiErr.name === "TimeoutError" || apiErr.message === "Timeout") {
        throw apiErr;
      }
    }

    if (!handledByApi) {
      const rpcRes = await supabase.rpc("insert_bottle_safe_v2", {
        b_content: content,
        b_device_id: myDeviceId,
        b_nickname: nickname || null
      });
      newId = rpcRes.data;
      error = rpcRes.error;

      // Fallback an toÃ n náº¿u Database chÆ°a há» trá»£ b_nickname hoáº·c yÃªu cáº§u b_image_urls
      if (error && error.code === "PGRST202") {
        const fb1 = await supabase.rpc("insert_bottle_safe_v2", {
          b_content: content,
          b_image_urls: [],
          b_device_id: myDeviceId,
          b_nickname: nickname || null
        });
        if (!fb1.error) {
          newId = fb1.data;
          error = null;
        } else {
          const fb2 = await supabase.rpc("insert_bottle_safe_v2", {
            b_content: content,
            b_device_id: myDeviceId
          });
          newId = fb2.data;
          error = fb2.error;
        }
      }
    }

    if (error) {
      if (isTransientOrRateLimitError(error)) {
        registerApiFailure(error);
      }
      if (error.message && (error.message.includes("DAILY_LIMIT_REACHED") || error.message.includes("daily_limit"))) {
        const q = getCachedDailyQuota() || {};
        const limit = q.daily_limit !== undefined ? q.daily_limit : 5;
        const exhausted = { used_today: limit, daily_limit: limit, remaining: 0 };
        setCachedDailyQuota(exhausted);
        updateQuotaUI(exhausted);
        throw new Error(`Báº¡n ÄÃ£ dÃ¹ng háº¿t lÆ°á»£t tháº£ chai hÃ´m nay (${limit}/${limit} chai). Báº¡n váº«n cÃ³ thá» vá»t vÃ  Äá»c thÆ° cá»§a má»i ngÆ°á»i nhÃ©! ð`);
      }
      if (isMaintenanceError(error)) {
      activateMaintenanceUI();
      toast("Biá»n Äang báº£o trÃ¬. Khung giá» má» cá»­a: 12:00 â 15:00 vÃ  21:00 â 24:00. ð", 4500);
      return;
    }
    if (error.code === "DEVICE_BANNED" || (error.message && error.message.includes("DEVICE_BANNED"))) {
        isDeviceBanned = true;
        if (error.reason) currentBanReason = error.reason;
        applyBannedUI();
        throw new Error(getBannedToastMessage());
      }
      if (error.message && error.message.includes("SPAM_LIMIT")) {
        throw new Error("Báº¡n Äang tháº£ chai quÃ¡ nhanh. Tá»i Äa 2 chai trong vÃ²ng 1 phÃºt thÃ´i nhÃ©!");
      }
      if (error.message && (error.message.includes("SPAM_CONTENT") || error.message.includes("SPAM_NICKNAME") || error.message.includes("check_is_spam_text"))) {
        throw new Error("Ná»i dung hoáº·c biá»t danh vi pháº¡m tiÃªu chuáº©n cá»ng Äá»ng (chá»©a liÃªn káº¿t hoáº·c tá»« khÃ³a cá» báº¡c cáº¥m)!");
      }
      if (error.message && error.message.includes("bottles_content_check")) {
        throw new Error("Database Äang cÃ³ rÃ ng buá»c giá»i háº¡n Äá» dÃ i kÃ½ tá»± cÅ©. Vui lÃ²ng cháº¡y lá»nh SQL cáº­p nháº­t bottles_content_check lÃªn 800 kÃ½ tá»± trong Supabase!");
      }
      throw error;
    }

    // TrÃ­ch xuáº¥t ID nguyÃªn thá»§y tá»« káº¿t quáº£ tráº£ vá» cá»§a RPC (há» trá»£ cáº£ object {id}, array [{id}] hoáº·c number)
    const createdId =
      (newId && typeof newId === "object" && "id" in newId)
        ? newId.id
        : (Array.isArray(newId) && newId[0] && typeof newId[0] === "object" && "id" in newId[0])
          ? newId[0].id
          : newId;

    // Náº¿u rÆ¡i vÃ o fallback thiáº¿u nickname, cáº­p nháº­t bá» sung
    if (createdId && nickname) {
      try {
        await supabase.from("bottles").update({ nickname }).eq("id", createdId);
      } catch (nickErr) {
        console.warn("Lá»i cáº­p nháº­t nickname fallback:", nickErr);
      }
    }

    registerApiSuccess();
    let times = JSON.parse(localStorage.getItem("bottle_times") || "[]");
    times.push(Date.now());
    localStorage.setItem("bottle_times", JSON.stringify(times));

    saveMyBottle(createdId);
    if (createdId) {
      addBottleToSentCache({
        id: createdId,
        content: content || "",
        nickname: nickname || "áº¨n danh",
        status: "at_sea",
        hearts: 0,
        reply_count: 0,
        created_at: new Date().toISOString(),
        device_id: myDeviceId
      });

      // Tá»± cáº­p nháº­t quota cache sau khi tháº£ thÃ nh cÃ´ng
      const currQ = getCachedDailyQuota();
      if (currQ) {
        currQ.used_today = (currQ.used_today || 0) + 1;
        if (currQ.daily_limit >= 0) {
          currQ.remaining = Math.max(0, currQ.remaining - 1);
        }
        setCachedDailyQuota(currQ);
        updateQuotaUI(currQ);
      }
    }
    closeWriter();

    if (!reduced) {
      // Táº¡o tháº» div bá»c ngoÃ i Äá» dá» táº¡o hiá»u á»©ng mÆ°á»£t
      const wrapper = document.createElement("div");
      wrapper.className = "flying-wrapper";

      // Táº¡o chai SVG
      const b = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      b.setAttribute("viewBox", "0 0 40 90");
      b.innerHTML = '<use href="#bottle"/>';

      wrapper.appendChild(b);
      document.body.appendChild(wrapper);

      // XÃ³a sau khi animation cháº¡y xong (2.8s)
      setTimeout(() => wrapper.remove(), 2800);
    }
    toast("Chai cá»§a báº¡n Äang trÃ´i ra biá»n.");
    refreshCount();
  } catch (err) {
    if (isTransientOrRateLimitError(err)) registerApiFailure(err);
    console.error(err);
    toast("Lá»i khi gá»­i chai: " + (err.message || "Vui lÃ²ng thá»­ láº¡i."), 4000);
  } finally {
    isSendingBottle = false;
    el.sendBtn.disabled = false;
    el.loading.classList.remove("show");
    updateCounter();
  }
}

let lastFishOutTime = 0;
const FISH_OUT_COOLDOWN_MS = 1500; // 1.5 giÃ¢y

async function fishOut() {
  if (isDeviceBanned) {
    return toast(getBannedToastMessage(), 4500);
  }
  if (busy || current || !configured) return;

  // Rate-limit frontend chá»ng spam vá»t (tá»i thiá»u 1.5 giÃ¢y giá»¯a cÃ¡c lÆ°á»£t)
  const now = Date.now();
  if (now - lastFishOutTime < FISH_OUT_COOLDOWN_MS) {
    return toast("Báº¡n Äang vá»t hÆ¡i nhanh, hÃ£y Äá»£i 1.5s nhÃ©... ð", 1500);
  }
  lastFishOutTime = now;

  if (isApiInBackoff()) {
    const waitSec = Math.max(1, Math.ceil((nextAllowedApiTime - Date.now()) / 1000));
    return toast(`MÃ¡y chá»§ Äang táº¡m thá»i quÃ¡ táº£i hoáº·c báº£o trÃ¬ (503/429). Vui lÃ²ng Äá»£i ${waitSec}s rá»i thá»­ láº¡i nhÃ©! ð`, 4000);
  }

  const startTime = Date.now();
  busy = true; el.fishBtn.disabled = true;
  el.net.classList.remove("drop"); void el.net.offsetWidth; el.net.classList.add("drop");

  try {
    const animationPromise = sleep(reduced ? 300 : 2000);

    // 1. Chá» ghi nháº­n lÆ°á»£t vá»t trÆ°á»c hoÃ n táº¥t (trÃ¡nh race condition khi vá»t nhanh liÃªn tiáº¿p)
    //    vÃ  Äá»ng bá» danh sÃ¡ch ID ÄÃ£ vá»t tá»« picks_log trÃªn Database
    await pendingPickLogPromise;
    await syncDbPickedIds();

    const excludedIds = getAllExcludedBottleIds();
    const seenContents = getAllSeenContents();

    const isValidCandidate = (b) => {
      if (!b || !b.id) return false;
      // Tuyá»t Äá»i loáº¡i bá» cÃ¡c chai cÃ³ tráº¡ng thÃ¡i pending hoáº·c báº¥t ká»³ tráº¡ng thÃ¡i nÃ o khÃ´ng pháº£i 'at_sea'
      if (b.status && b.status !== "at_sea") return false;
      if (b.status === "pending") return false;
      const numId = Number(b.id);
      if (excludedIds.has(numId)) return false;
      if (b.device_id && b.device_id === myDeviceId) return false;
      const norm = normalizeBottleContent(b.content);
      if (norm && seenContents.has(norm)) return false;
      return true;
    };

    let chosenBottle = null;

    // 1.5. Æ¯u tiÃªn kiá»m tra ThÆ° Admin ÄÆ°á»£c ghim (is_admin_pinned = true) kÃ¨m cache sessionStorage 10 phÃºt
    try {
      const PINNED_CACHE_KEY = "ttc_pinned_bottles_cache";
      const PINNED_CACHE_TTL_MS = 10 * 60 * 1000;
      let pinnedList = null;

      try {
        const rawPinned = sessionStorage.getItem(PINNED_CACHE_KEY);
        if (rawPinned) {
          const parsedPinned = JSON.parse(rawPinned);
          if (parsedPinned && typeof parsedPinned.savedAt === "number" && Array.isArray(parsedPinned.data) && (Date.now() - parsedPinned.savedAt < PINNED_CACHE_TTL_MS)) {
            pinnedList = parsedPinned.data;
          }
        }
      } catch (e) { }

      if (pinnedList === null) {
        const { data: fetchedPinned, error: pinnedErr } = await withTimeout(
          supabase
            .from("bottles")
            .select("id, content, nickname, created_at, status, hearts, reply_count, device_id, is_admin_pinned")
            .eq("status", "at_sea")
            .eq("is_admin_pinned", true)
            .order("created_at", { ascending: false })
            .limit(5),
          10000
        );

        if (!pinnedErr && Array.isArray(fetchedPinned)) {
          pinnedList = fetchedPinned;
          try {
            sessionStorage.setItem(PINNED_CACHE_KEY, JSON.stringify({
              savedAt: Date.now(),
              data: pinnedList
            }));
          } catch (e) { }
        }
      }

      if (Array.isArray(pinnedList) && pinnedList.length > 0) {
        const unpickedPinned = pinnedList.find(b =>
          b && b.id &&
          !excludedIds.has(Number(b.id)) &&
          (!b.device_id || b.device_id !== myDeviceId)
        );
        if (unpickedPinned) {
          chosenBottle = unpickedPinned;
        }
      }
    } catch (pinErr) {
      console.warn("Kiá»m tra thÆ° Admin ghim:", pinErr?.message || pinErr);
    }

    // 2. Gá»i hÃ m RPC láº¥y chai chÆ°a tá»«ng vá»t tá»« Supabase (Timeout 10s)
    if (!chosenBottle) {
      try {
        const res = await withTimeout(
          supabase.rpc("get_random_unpicked_bottle", { p_device_id: myDeviceId }),
          10000
        );
        if (res.error) {
          if (isMaintenanceError(res.error)) {
            el.net.classList.remove("drop");
            activateMaintenanceUI();
            toast("Biá»n Äang báº£o trÃ¬. Khung giá» má» cá»­a: 12:00 â 15:00 vÃ  21:00 â 24:00. ð", 4500);
            return;
          }
          if (isTransientOrRateLimitError(res.error)) {
            registerApiFailure(res.error);
          }
        } else {
          registerApiSuccess();
          if (Array.isArray(res.data) && res.data.length > 0) {
            const candidate = res.data[0];
            if (isValidCandidate(candidate)) {
              chosenBottle = candidate;
            } else {
              // Chai nÃ y ÄÃ£ cÃ³ á» local / trÃ¹ng ná»i dung / cá»§a chÃ­nh mÃ¬nh / Äang chá» duyá»t -> Äá»ng bá» vÃ o picks_log Äá» DB khÃ´ng tráº£ láº¡i ná»¯a
              ensurePickLoggedInDb(candidate.id, false);
            }
          }
        }
      } catch (rpcErr) {
        if (isMaintenanceError(rpcErr)) {
          el.net.classList.remove("drop");
          activateMaintenanceUI();
          toast("Biá»n Äang báº£o trÃ¬. Khung giá» má» cá»­a: 12:00 â 15:00 vÃ  21:00 â 24:00. ð", 4500);
          return;
        }
        if (rpcErr.name === "TimeoutError" || rpcErr.message === "Timeout") {
          throw rpcErr;
        }
        if (isTransientOrRateLimitError(rpcErr)) registerApiFailure(rpcErr);
        console.warn("RPC get_random_unpicked_bottle lá»i, chuyá»n sang lá»c dá»± phÃ²ng:", rpcErr);
      }
    }

    if (isMaintenanceActive) {
      el.net.classList.remove("drop");
      return;
    }

    // 3. Náº¿u RPC tráº£ vá» chai trÃ¹ng/khÃ´ng há»£p lá» -> Lá»c danh sÃ¡ch chai Äang trÃ´i báº±ng JavaScript
    //    Tá»i Æ°u Egress: CHá» select('id') vÃ  limit(100) Äá» láº¥y danh sÃ¡ch ID nháº¹
    if (!chosenBottle) {
      const { data: pool, error: poolErr } = await withTimeout(
        supabase
          .from("bottles")
          .select("id")
          .eq("status", "at_sea")
          .limit(100),
        10000
      );

      if (poolErr) throw poolErr;

      const eligible = (pool || []).filter(b => {
        if (!b || !b.id) return false;
        const numId = Number(b.id);
        if (excludedIds.has(numId)) return false;
        return true;
      });

      // Láº·p chá»n ngáº«u nhiÃªn tá»i Äa 5 láº§n trong máº£ng eligible (kÃ¨m kiá»m tra device_id vÃ  trÃ¹ng ná»i dung seenContents)
      let attempts = 0;
      while (eligible.length > 0 && attempts < 5 && !chosenBottle) {
        attempts++;
        const randomIndex = Math.floor(Math.random() * eligible.length);
        const pickedMeta = eligible.splice(randomIndex, 1)[0]; // Láº¥y vÃ  xÃ³a khá»i eligible Äá» khÃ´ng láº·p láº¡i

        const { data: fullBottle, error: fullErr } = await withTimeout(
          supabase
            .from("bottles")
            .select("id, content, nickname, created_at, status, hearts, reply_count, device_id")
            .eq("id", pickedMeta.id)
            .eq("status", "at_sea")
            .maybeSingle(),
          10000
        );

        if (!fullErr && fullBottle && fullBottle.status === "at_sea") {
          if (fullBottle.device_id && fullBottle.device_id === myDeviceId) {
            continue;
          }
          const norm = normalizeBottleContent(fullBottle.content);
          if (norm && seenContents.has(norm)) {
            // TrÃ¹ng ná»i dung vá»i chai ÄÃ£ xem -> ghi nháº­n vÃ o picks_log Äá» DB khÃ´ng tráº£ láº¡i ná»¯a vÃ  tiáº¿p tá»¥c thá»­ chai khÃ¡c
            ensurePickLoggedInDb(fullBottle.id, false);
            continue;
          }
          chosenBottle = fullBottle;
        }
      }
    }

    await animationPromise;
    el.net.classList.remove("drop");

    if (!chosenBottle || chosenBottle.status !== "at_sea") {
      toast("Báº¡n ÄÃ£ vá»t háº¿t táº¥t cáº£ cÃ¡c chai Äang trÃ´i rá»i. HÃ£y Äá»£i ngÆ°á»i khÃ¡c tháº£ thÃªm nhÃ©!");
      return;
    }

    // 4. LÆ°u tá»©c thÃ¬ vÃ o bá» nhá» phiÃªn & LocalStorage (ID + ná»i dung) Äá» ngÄn láº·p láº¡i 100%
    savePickedBottle(chosenBottle.id);
    if (chosenBottle.content) saveSeenContent(chosenBottle.content);

    // 5. Ghi nháº­n lÆ°á»£t vá»t vÃ o Database & BXH (await á» lÆ°á»£t vá»t káº¿ tiáº¿p Äá» trÃ¡nh race condition)
    pendingPickLogPromise = ensurePickLoggedInDb(chosenBottle.id, true);

    // 6. Hiá»n thá» chai lÃªn giao diá»n
    await showBottle(chosenBottle, true);

  } catch (err) {
    if (isTransientOrRateLimitError(err)) registerApiFailure(err);
    console.error(err);
    el.net.classList.remove("drop");
    if (err.name === "TimeoutError" || err.message === "Timeout") {
      toast("Máº¡ng Äang yáº¿u, vui lÃ²ng thá»­ láº¡i... ð", 4000);
    } else if (isTransientOrRateLimitError(err)) {
      toast("MÃ¡y chá»§ Äang táº¡m thá»i quÃ¡ táº£i hoáº·c báº£o trÃ¬ (503/429). Thá»­ láº¡i sau giÃ¢y lÃ¡t nhÃ© ð", 4000);
    } else {
      toast("LÆ°á»i trá»ng. Thá»­ láº¡i nhÃ©.");
    }
  } finally {
    // Cooldown tá»i thiá»u 1.5 giÃ¢y (1500ms) chá»ng báº¥m ÄÃºp liÃªn tá»¥c
    const elapsed = Date.now() - startTime;
    if (elapsed < 1500) {
      await sleep(1500 - elapsed);
    }
    busy = false;
    el.fishBtn.disabled = !!current;
  }
}

let likeInFlight = false;
let lastLikeTime = 0;

async function like() {
  if (isMaintenanceActive) {
    activateMaintenanceUI();
    return;
  }
  if (!current || !isValidPositiveIntId(current.id)) return;
  const now = Date.now();
  if (likeInFlight || now - lastLikeTime < 600) return;
  lastLikeTime = now;

  const targetId = Number(current.id);
  current.hearts = (current.hearts || 0) + 1;
  el.heartCount.textContent = `â¤ï¸ ${current.hearts}`;
  updateBottleInCaches(targetId, { hearts: current.hearts });
  for (let i = 0; i < 6; i++) {
    const h = document.createElement("span");
    h.className = "fh"; h.textContent = "â¤ï¸";
    h.style.setProperty("--x", 20 + Math.random() * 60 + "%");
    h.style.setProperty("--dx", (Math.random() * 80 - 40) + "px");
    h.style.animationDelay = i * 90 + "ms";
    el.card.appendChild(h); setTimeout(() => h.remove(), 1800 + i * 90);
  }
  likeInFlight = true;
  try {
    const { error } = await supabase.rpc("increment_hearts", { bottle_id: targetId });
    if (error) {
      if (isMaintenanceError(error)) {
        if (current) {
          current.hearts = Math.max(0, (current.hearts || 1) - 1);
          el.heartCount.textContent = `â¤ï¸ ${current.hearts}`;
          updateBottleInCaches(targetId, { hearts: current.hearts });
        }
        activateMaintenanceUI();
        toast("Biá»n Äang báº£o trÃ¬. Khung giá» má» cá»­a: 12:00 â 15:00 vÃ  21:00 â 24:00. ð", 4500);
        return;
      }
      console.error(error);
    }
  } finally {
    likeInFlight = false;
  }
}

async function toggleReplies() {
  if (isDeviceBanned) {
    return toast("Thiáº¿t bá» cá»§a báº¡n ÄÃ£ bá» khÃ³a tÃ­nh nÄng bÃ¬nh luáº­n do vi pháº¡m tiÃªu chuáº©n cá»ng Äá»ng.", 4500);
  }
  if (!current) return;
  if (el.replyForm.style.display === "flex") {
    el.replyForm.style.display = "none";
    return;
  }
  el.replyForm.style.display = "flex";
  el.replyInput.focus();
  el.loading.classList.add("show");
  await loadReplies(current.id);
  el.loading.classList.remove("show");
}

let isSendingReply = false;

async function sendReply() {
  if (isSendingReply) return;
  if (!current || !isValidPositiveIntId(current.id)) return;
  if (isDeviceBanned) {
    return toast("Thiáº¿t bá» cá»§a báº¡n ÄÃ£ bá» khÃ³a tÃ­nh nÄng bÃ¬nh luáº­n do vi pháº¡m tiÃªu chuáº©n cá»ng Äá»ng.", 4500);
  }
  if (isApiInBackoff()) {
    const waitSec = Math.max(1, Math.ceil((nextAllowedApiTime - Date.now()) / 1000));
    return toast(`MÃ¡y chá»§ Äang táº¡m thá»i quÃ¡ táº£i hoáº·c báº£o trÃ¬ (503/429). Vui lÃ²ng Äá»£i ${waitSec}s rá»i pháº£n há»i nhÃ©!`, 3500);
  }
  const text = el.replyInput.value.trim();
  if (!text) return;

  const spamError = containsSpam(text) || checkSpam(text, false);
  if (spamError) { toast(spamError, 4500); return; }

  isSendingReply = true;
  el.sendReplyBtn.disabled = true;
  let error = null;
  let handledByApi = false;

  try {
    const apiRes = await postApiWithRetry("/api/submit-reply", {
      bottleId: current.id,
      content: text,
      deviceId: myDeviceId
    }, 10000);

    if (apiRes.status !== 404 || !isLocalStaticDev) {
      handledByApi = true;
      const apiData = await apiRes.json().catch(() => ({}));
      if (!apiRes.ok || !apiData.success) {
        error = new Error(apiData.error || `HTTP ${apiRes.status}`);
        error.code = apiData.code || String(apiRes.status);
        if (apiData.reason) error.reason = apiData.reason;
      }
    }
  } catch (apiErr) {
    if (!isLocalStaticDev || apiErr.name === "TimeoutError" || apiErr.message === "Timeout") {
      error = apiErr;
      handledByApi = true;
    }
  }

  if (!handledByApi) {
    let directRes = await supabase.from("replies").insert({
      bottle_id: current.id,
      content: text,
      device_id: myDeviceId
    });
    error = directRes.error;

    // Fallback an toÃ n náº¿u database chÆ°a cÃ³ cá»t device_id trÃªn báº£ng replies
    if (error && error.message && error.message.includes("device_id")) {
      const fb = await supabase.from("replies").insert({ bottle_id: current.id, content: text });
      error = fb.error;
    }
  }
  isSendingReply = false;
  el.sendReplyBtn.disabled = false;

  if (error) {
    if (isTransientOrRateLimitError(error)) registerApiFailure(error);
    console.error("[sendReply error]", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint
    });
    if (isMaintenanceError(error)) {
      activateMaintenanceUI();
      toast("Biá»n Äang báº£o trÃ¬. Khung giá» má» cá»­a: 12:00 â 15:00 vÃ  21:00 â 24:00. ð", 4500);
      return;
    }
    if (error.code === "DEVICE_BANNED" || (error.message && error.message.includes("DEVICE_BANNED"))) {
      isDeviceBanned = true;
      if (error.reason) currentBanReason = error.reason;
      applyBannedUI();
      toast(getBannedToastMessage(), 4500);
      return;
    }
    if (error.message && error.message.includes("SPAM_LIMIT")) {
      toast("Báº¡n Äang gá»­i pháº£n há»i quÃ¡ nhanh. Vui lÃ²ng Äá»£i chÃºt nhÃ©!", 4000);
      return;
    }
    if (error.message && (error.message.includes("SPAM_CONTENT") || error.message.includes("check_is_spam_text"))) {
      toast("Ná»i dung pháº£n há»i vi pháº¡m tiÃªu chuáº©n cá»ng Äá»ng (chá»©a liÃªn káº¿t hoáº·c tá»« khÃ³a cá» báº¡c cáº¥m)!", 4500);
      return;
    }
    if (error.code === '23503') {
      toast("Chai nÃ y ÄÃ£ bá» xÃ³a hoáº·c trÃ´i Äi máº¥t rá»i. KhÃ´ng thá» tráº£ lá»i.");
      await sleep(1200);
      throwBack();
      return;
    }
    toast("KhÃ´ng gá»­i ÄÆ°á»£c.");
    return;
  }

  registerApiSuccess();
  localStorage.setItem("last_reply_send", Date.now());
  if (!handledByApi) {
    await supabase.rpc("increment_replies", { b_id: current.id });
  }
  current.reply_count = (current.reply_count || 0) + 1;
  updateBottleInCaches(current.id, { reply_count: current.reply_count });

  el.replyInput.value = "";
  toast("ÄÃ£ gá»­i lá»i nháº¯n áº¥m Ã¡p!");
  el.replyForm.style.display = "none";

  await loadReplies(current.id);
}

let isThrowingBack = false;

async function throwBack(isAuto = false) {
  if (!current || isThrowingBack) return;
  isThrowingBack = true;

  clearTimeout(autoThrowTimer);
  clearInterval(countdownInterval);
  const timerEl = document.getElementById("countdownTimer");
  if (timerEl) timerEl.style.display = "none";

  const id = current.id;
  el.card.classList.remove("show");
  el.card.classList.add("leave");

  // Hiá»u á»©ng chai rÆ¡i xuá»ng nÆ°á»c vÃ  trÃ´i xa dáº§n
  if (!reduced) {
    setTimeout(() => {
      const wrapper = document.createElement("div");
      wrapper.className = "throwback-wrapper";
      const b = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      b.setAttribute("viewBox", "0 0 40 90");
      b.innerHTML = '<use href="#bottle"/>';
      wrapper.appendChild(b);
      document.body.appendChild(wrapper);
      setTimeout(() => wrapper.remove(), 2700);
    }, 200);
  }

  if (supabase && configured && !window.location.search.includes('chai=') && isValidPositiveIntId(id)) {
    const seaBottleId = Number(id);
    supabase.rpc("set_bottle_at_sea", { b_id: seaBottleId }).then(({ error }) => {
      if (!error) return;
      if (isMaintenanceError(error)) {
        activateMaintenanceUI();
        toast("Biá»n Äang báº£o trÃ¬. Khung giá» má» cá»­a: 12:00 â 15:00 vÃ  21:00 â 24:00. ð", 4500);
        return;
      }
      console.error(error);
    });
  }

  // Chá» animation rá»i Äi cá»§a lÃ¡ thÆ° hoÃ n táº¥t (600ms)
  await sleep(reduced ? 50 : 600);

  document.body.classList.remove("reading-letter");
  el.card.classList.remove("leave");
  el.card.style.display = "none";
  current = null;
  isThrowingBack = false;
  el.fishBtn.disabled = false;
  if (!isAuto) el.fishBtn.focus();

  window.history.replaceState({}, document.title, window.location.pathname);
  toast("Chai ÄÃ£ ÄÆ°á»£c tháº£ trÃ´i vá» vá»i biá»n cáº£ ð");
  refreshCount();
}

let lastRefreshCountTime = 0;
let cachedCountAtSea = null;
let refreshCountInFlight = null;
const COUNT_AT_SEA_CACHE_TTL_MS = 30000; // 30 giÃ¢y

async function refreshCount(force = false) {
  if (document.hidden || isMaintenanceActive) return cachedCountAtSea;
  if (!supabase || isApiInBackoff()) return cachedCountAtSea;

  const now = Date.now();
  if (!force && cachedCountAtSea !== null && (now - lastRefreshCountTime < COUNT_AT_SEA_CACHE_TTL_MS)) {
    return cachedCountAtSea;
  }
  if (refreshCountInFlight) {
    return refreshCountInFlight;
  }

  refreshCountInFlight = (async () => {
    try {
      const { data, error } = await withTimeout(supabase.rpc("count_at_sea"), 8000);
      if (error) {
        if (isTransientOrRateLimitError(error)) registerApiFailure(error);
        return cachedCountAtSea;
      }
      registerApiSuccess();
      lastRefreshCountTime = Date.now();
      if (data !== null) {
        cachedCountAtSea = data;
        el.driftCount.textContent = `ð ${data} chai Äang trÃ´i`;
      }
      return cachedCountAtSea;
    } catch (err) {
      if (isTransientOrRateLimitError(err)) registerApiFailure(err);
      return cachedCountAtSea;
    } finally {
      refreshCountInFlight = null;
    }
  })();

  return refreshCountInFlight;
}
let refreshCountInterval = null;
const REFRESH_COUNT_INTERVAL_MS = 300000; // 300 giÃ¢y (5 phÃºt)

function startCountPolling() {
  stopCountPolling();
  if (Date.now() - lastRefreshCountTime > 120000) {
    refreshCount();
  }
  refreshCountInterval = setInterval(refreshCount, REFRESH_COUNT_INTERVAL_MS);
}

function stopCountPolling() {
  if (refreshCountInterval) {
    clearInterval(refreshCountInterval);
    refreshCountInterval = null;
  }
}

// Khá»i cháº¡y polling ÄÆ°á»£c Äiá»u phá»i trong luá»ng khá»i táº¡o chÃ­nh

async function reportBottle() {
  if (!supabase || isMaintenanceActive || isApiInBackoff()) return;
  if (!current || !isValidPositiveIntId(current.id) || el.reportBtn.disabled) return;

  let reported = JSON.parse(localStorage.getItem("reported_bottles") || "[]");
  if (reported.includes(current.id)) {
    toast("Báº¡n ÄÃ£ bÃ¡o cÃ¡o chai nÃ y rá»i. Há» thá»ng sáº½ sá»m xá»­ lÃ½.");
    return;
  }

  el.reportBtn.disabled = true;

  const { data: repRes, error: reportError } = await supabase.rpc("report_bottle_safe", {
    p_bottle_id: current.id,
    p_device_id: myDeviceId,
    p_reason: "BÃ¡o cÃ¡o tá»« ngÆ°á»i dÃ¹ng"
  });
  if (reportError || (repRes && repRes.success === false)) {
    const errMsg = repRes?.error || "BÃ¡o cÃ¡o tháº¥t báº¡i.";
    toast(errMsg);
    el.reportBtn.disabled = false;
    return;
  }

  reported.push(current.id);
  localStorage.setItem("reported_bottles", JSON.stringify(reported));

  if (repRes && repRes.hidden) {
    toast("Cáº£m Æ¡n báº¡n! Chai chá»©a ná»i dung xáº¥u ÄÃ£ bá» áº©n.");
  } else {
    toast("ÄÃ£ gá»­i bÃ¡o cÃ¡o. Cáº£m Æ¡n báº¡n ÄÃ£ giÃºp biá»n trong sáº¡ch hÆ¡n!");
  }

  await sleep(600);
  current.id = -1;
  await throwBack();
}

// --- Há» trá»£ & HÆ°á»ng dáº«n & Ticket ---
function getSupportTicketDateKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function updateSupportQuotaUI(usedToday) {
  const maxPerDay = 2;
  const remaining = Math.max(0, maxPerDay - usedToday);
  if (el.supportQuotaInfo) {
    el.supportQuotaInfo.textContent = `HÃ´m nay cÃ²n: ${remaining}/${maxPerDay} lÆ°á»£t`;
    el.supportQuotaInfo.style.color = remaining > 0 ? "#38bdf8" : "#ef4444";
  }
  if (el.submitSupportTicketBtn) {
    if (remaining <= 0) {
      el.submitSupportTicketBtn.disabled = true;
      el.submitSupportTicketBtn.textContent = "Háº¿t lÆ°á»£t gá»­i hÃ´m nay (2/2)";
      el.submitSupportTicketBtn.style.opacity = "0.6";
      el.submitSupportTicketBtn.style.cursor = "not-allowed";
    } else {
      el.submitSupportTicketBtn.disabled = false;
      el.submitSupportTicketBtn.textContent = "Gá»­i YÃªu Cáº§u Há» Trá»£";
      el.submitSupportTicketBtn.style.opacity = "1";
      el.submitSupportTicketBtn.style.cursor = "pointer";
    }
  }
}

let lastSupportTicketFetchTime = 0;
let supportTicketsInFlight = null;
const SUPPORT_TICKET_CACHE_TTL_MS = 30000; // 30 giÃ¢y

async function openSupportModal() {
  if (el.supportOverlay) el.supportOverlay.classList.add("open");
  if (el.supportDeviceId) el.supportDeviceId.value = myDeviceId || "KhÃ´ng xÃ¡c Äá»nh";

  const bannedNotice = document.getElementById("bannedSupportNotice");
  if (bannedNotice) {
    bannedNotice.style.display = isDeviceBanned ? "block" : "none";
  }
  if (isDeviceBanned && el.supportTopic) {
    el.supportTopic.value = "Khiáº¿u náº¡i khÃ³a thiáº¿t bá»";
  }

  const cacheKey = `ttc_support_tickets_${myDeviceId}_${getSupportTicketDateKey()}`;
  const cachedCount = parseInt(localStorage.getItem(cacheKey) || "0", 10);
  updateSupportQuotaUI(cachedCount);

  if (isMaintenanceActive || isApiInBackoff() || !supabase) return;
  if (Date.now() - lastSupportTicketFetchTime < SUPPORT_TICKET_CACHE_TTL_MS) {
    return;
  }
  if (supportTicketsInFlight) return supportTicketsInFlight;

  // Chá» truy váº¥n tá»i Äa 1 láº§n má»i 30s khi má» modal (0 polling, 0 realtime)
  supportTicketsInFlight = (async () => {
    try {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      const { data: tickets, error } = await withTimeout(
        supabase.rpc("get_user_support_tickets", { p_device_id: myDeviceId }),
        8000
      );

      if (!error && Array.isArray(tickets)) {
        lastSupportTicketFetchTime = Date.now();
        const count = tickets.filter(t => t.created_at && new Date(t.created_at) >= startOfDay).length;
        localStorage.setItem(cacheKey, String(count));
        updateSupportQuotaUI(count);
      }
    } catch (err) {
      console.warn("Lá»i kiá»m tra sá» ticket hÃ´m nay:", err);
    } finally {
      supportTicketsInFlight = null;
    }
  })();

  return supportTicketsInFlight;
}

let isSubmittingTicket = false;

async function submitSupportTicket() {
  if (isSubmittingTicket || !el.supportContent) return;
  const content = el.supportContent.value.trim();
  const topic = el.supportTopic ? el.supportTopic.value : "Há» trá»£ chung";

  if (!content || content.length < 5) {
    return toast("Vui lÃ²ng nháº­p mÃ´ táº£ chi tiáº¿t (tá»i thiá»u 5 kÃ½ tá»±)!", 3500);
  }
  if (content.length > 1000) {
    return toast("Ná»i dung mÃ´ táº£ vÆ°á»£t quÃ¡ giá»i háº¡n 1000 kÃ½ tá»±!", 3500);
  }

  const spamError = containsSpam(content) || checkSpam(content, false);
  if (spamError) {
    return toast(spamError, 4500);
  }

  const cacheKey = `ttc_support_tickets_${myDeviceId}_${getSupportTicketDateKey()}`;
  let usedToday = parseInt(localStorage.getItem(cacheKey) || "0", 10);
  if (usedToday >= 2) {
    return toast("Báº¡n ÄÃ£ sá»­ dá»¥ng háº¿t 2 lÆ°á»£t gá»­i yÃªu cáº§u há» trá»£ trong hÃ´m nay!", 4500);
  }

  isSubmittingTicket = true;
  if (el.submitSupportTicketBtn) {
    el.submitSupportTicketBtn.disabled = true;
    el.submitSupportTicketBtn.textContent = "Äang gá»­i yÃªu cáº§u...";
  }

  try {
    const { error } = await supabase.from("support_tickets").insert({
      device_id: myDeviceId,
      topic: topic,
      content: content,
      status: "open"
    });

    if (error) throw error;

    usedToday++;
    localStorage.setItem(cacheKey, String(usedToday));
    updateSupportQuotaUI(usedToday);

    el.supportContent.value = "";
    if (el.supportCharCounter) el.supportCharCounter.textContent = "0 / 1000";

    toast("YÃªu cáº§u há» trá»£ ÄÃ£ ÄÆ°á»£c gá»­i thÃ nh cÃ´ng! Ban quáº£n trá» sáº½ sá»m xem xÃ©t.", 4500);
  } catch (err) {
    console.error("Lá»i gá»­i support ticket:", err);
    toast("Lá»i khi gá»­i yÃªu cáº§u há» trá»£: " + (err.message || "Vui lÃ²ng thá»­ láº¡i sau"), 4500);
    updateSupportQuotaUI(usedToday);
  } finally {
    isSubmittingTicket = false;
  }
}

if (el.supportBtn) {
  el.supportBtn.addEventListener("click", openSupportModal);
}
const viewMySupportTicketsBtn = document.getElementById("viewMySupportTicketsBtn");
if (viewMySupportTicketsBtn) {
  viewMySupportTicketsBtn.addEventListener("click", () => {
    if (el.supportOverlay) el.supportOverlay.classList.remove("open");
    if (el.myBottlesOverlay) {
      el.myBottlesOverlay.classList.add("open");
      const tabs = document.querySelectorAll('#myBottlesOverlay .tab-btn');
      tabs.forEach(t => t.classList.toggle('active', t.getAttribute('data-tab') === 'my-support'));
      currentVaultTab = 'my-support';
      loadVaultData('my-support', true);
    }
  });
}
if (el.submitSupportTicketBtn) {
  el.submitSupportTicketBtn.addEventListener("click", submitSupportTicket);
}
if (el.supportContent) {
  el.supportContent.addEventListener("input", () => {
    const len = el.supportContent.value.length;
    if (el.supportCharCounter) {
      el.supportCharCounter.textContent = `${len} / 1000`;
      el.supportCharCounter.style.color = len >= 950 ? "#ef4444" : "rgba(255,255,255,0.6)";
    }
  });
}
if (el.closeSupportBtn) {
  el.closeSupportBtn.addEventListener("click", () => {
    if (el.supportOverlay) el.supportOverlay.classList.remove("open");
  });
}
if (el.confirmCloseSupportBtn) {
  el.confirmCloseSupportBtn.addEventListener("click", () => {
    if (el.supportOverlay) el.supportOverlay.classList.remove("open");
  });
}
// --- Gáº¯n sá»± kiá»n ---
el.throwBtn.addEventListener("click", openWriter);
el.fishBtn.addEventListener("click", fishOut);
el.cancelBtn.addEventListener("click", closeWriter);
el.sendBtn.addEventListener("click", sendBottle);
el.msg.addEventListener("input", updateCounter);
if (el.nicknameInput) el.nicknameInput.addEventListener("input", updateCounter);
el.overlay.addEventListener("mousedown", (e) => { if (e.target === el.overlay) closeWriter(); });
el.likeBtn.addEventListener("click", like);
el.backBtn.addEventListener("click", throwBack);
const closeCardBtn = document.getElementById("closeCardBtn");
if (closeCardBtn) closeCardBtn.addEventListener("click", throwBack);

const stageEl = document.querySelector(".stage");
if (stageEl) {
  stageEl.addEventListener("click", (e) => {
    if (e.target === stageEl && el.card && el.card.classList.contains("show")) {
      throwBack();
    }
  });
}
el.reportBtn.addEventListener("click", reportBottle);
el.replyToggleBtn.addEventListener("click", toggleReplies);
el.sendReplyBtn.addEventListener("click", sendReply);
const saveCardBtn = document.getElementById("saveCardBtn");
if (saveCardBtn) saveCardBtn.addEventListener("click", toggleSaveCurrentBottle);
const saveCardHeaderBtn = document.getElementById("saveCardHeaderBtn");
if (saveCardHeaderBtn) saveCardHeaderBtn.addEventListener("click", toggleSaveCurrentBottle);
el.myBottlesBtn.addEventListener("click", openMyBottles);
el.closeMyBottlesBtn.addEventListener("click", () => el.myBottlesOverlay.classList.remove("open"));
initVaultTabs();
updateVaultBadges();

// Tá»± Äá»ng cuá»n Ã´ Äang nháº­p vÃ o táº§m nhÃ¬n khi bÃ n phÃ­m áº£o xuáº¥t hiá»n trÃªn Mobile (In-App Browser & Safari)
function setupMobileKeyboardScroll() {
  const inputs = [
    { target: el.msg, focusContainer: () => el.overlay?.querySelector('.dialog') },
    { target: el.nicknameInput, focusContainer: () => el.overlay?.querySelector('.dialog') },
    { target: el.replyInput, focusContainer: () => el.card },
    { target: el.chatMessageInput, focusContainer: () => el.globalChatOverlay?.querySelector('.dialog') },
  ];

  inputs.forEach(({ target, focusContainer }) => {
    if (!target) return;

    target.addEventListener("focus", () => {
      // Äá»£i bÃ n phÃ­m áº£o trÆ°á»£t lÃªn hoÃ n táº¥t (250-350ms)
      setTimeout(() => {
        try {
          target.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });

          // Vá»i form viáº¿t chai, cuá»n Äá» hÃ ng nÃºt gá»­i/há»§y cÅ©ng khÃ´ng bá» che
          const container = focusContainer();
          if (container && target !== el.replyInput && el.sendBtn) {
            setTimeout(() => {
              const sendBtnRect = el.sendBtn.getBoundingClientRect();
              const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
              if (sendBtnRect.bottom > vh) {
                el.sendBtn.scrollIntoView({ behavior: "smooth", block: "end" });
              }
            }, 180);
          } else if (target === el.replyInput && el.sendReplyBtn) {
            setTimeout(() => {
              el.sendReplyBtn.scrollIntoView({ behavior: "smooth", block: "nearest" });
            }, 180);
          }
        } catch (e) {
          target.scrollIntoView(false);
        }
      }, 300);
    });
  });

  // Há» trá»£ visualViewport API trÃªn iOS Safari, Android Chrome vÃ  In-App Browsers (TikTok, Threads, Instagram, FB)
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", () => {
      const active = document.activeElement;
      if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA")) {
        setTimeout(() => {
          active.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
        }, 100);
      }
    });
  }
}

setupMobileKeyboardScroll();

checkMaintenanceMode();
checkDeviceBannedStatus();
checkSharedLink();
updateVaultBadges();

setTimeout(() => {
  if (!document.hidden && !isMaintenanceActive) {
    startCountPolling();
  }
}, 450);

setTimeout(() => {
  if (!document.hidden && !isMaintenanceActive) {
    checkAndShowSeaAnnouncement();
  }
}, 900);

setTimeout(() => {
  if (!document.hidden && !isMaintenanceActive) {
    checkAndRefreshDeviceQuota();
  }
}, 1800);

/* =========================================================
   Báº¢N TIN BIá»N ÄÃM 21:00 â VINH DANH NGÆ¯á»I Vá»T CHAI TRONG NGÃY
   ========================================================= */

// Cáº¤U HÃNH THá»I ÄIá»M PHÃT Báº¢N TIN:
// [DÃNH CHO Báº N TEST]: CÃ³ thá» táº¡m Äá»i giÃ¡ trá» 21 thÃ nh 0 (hoáº·c giá» hiá»n táº¡i) á» dÃ²ng dÆ°á»i ÄÃ¢y
// Äá» kiá»m tra hiá»n thá» ngay láº­p tá»©c vÃ o ban ngÃ y. Äá»i láº¡i thÃ nh 21 trÆ°á»c khi cháº¡y chÃ­nh thá»©c!
const NIGHT_BULLETIN_TRIGGER_HOUR = 21; // 21:00 tá»i hÃ ng ngÃ y theo giá» Viá»t Nam (UTC+7)

const NIGHT_BULLETIN_CLOSED_KEY = "ttc_night_bulletin_closed_date";
const NIGHT_BULLETIN_CACHE_KEY_PREFIX = "ttc_night_bulletin_cache_";
let nightBulletinTimer = null;

// Láº¥y thá»i gian hiá»n táº¡i chuáº©n theo mÃºi giá» Viá»t Nam (UTC+7)
function getVietnamNow() {
  const now = new Date();
  const utcMs = now.getTime() + (now.getTimezoneOffset() * 60000);
  return new Date(utcMs + (7 * 3600000));
}

// Láº¥y chuá»i ngÃ y YYYY-MM-DD theo giá» Viá»t Nam
function getVietnamDateString(d) {
  const vn = d || getVietnamNow();
  const y = vn.getFullYear();
  const m = String(vn.getMonth() + 1).padStart(2, "0");
  const day = String(vn.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

// Kiá»m tra xem hiá»n táº¡i ÄÃ£ bÆ°á»c sang má»c 21:00 hÃ´m nay chÆ°a
function isPastBulletinTimeToday() {
  const vnNow = getVietnamNow();
  return vnNow.getHours() >= NIGHT_BULLETIN_TRIGGER_HOUR;
}

// RÃºt gá»n tÃªn: loáº¡i bá» háº­u tá» ngáº«u nhiÃªn _xxxxxx (vÃ­ dá»¥ "áº¨n danh #1541_3mkwtw" -> "áº¨n danh #1541")
function formatWinnerName(rawName) {
  if (!rawName) return "Má»t lÃ£ng khÃ¡ch áº©n danh";
  let name = String(rawName).trim();
  const underIdx = name.lastIndexOf("_");
  if (underIdx > 0) {
    name = name.substring(0, underIdx);
  }
  return name.trim() || "Má»t lÃ£ng khÃ¡ch áº©n danh";
}

// Hiá»n thá» banner lÃªn giao diá»n
function renderNightBulletin(periodDate, winnerName, pickCount) {
  let banner = document.getElementById("nightBulletinBanner");
  let textEl = document.getElementById("nightBulletinText");

  // Tá»± Äá»ng táº¡o DOM náº¿u chÆ°a cÃ³ sáºµn trong HTML
  if (!banner) {
    banner = document.createElement("div");
    banner.id = "nightBulletinBanner";
    banner.className = "night-bulletin-banner";
    banner.setAttribute("role", "status");
    banner.setAttribute("aria-live", "polite");
    banner.style.display = "none";

    banner.innerHTML = `
      <div class="night-bulletin-badge">
        <span>ð Báº¢N TIN BIá»N ÄÃM 21:00 â¨</span>
      </div>
      <div class="night-bulletin-body" id="nightBulletinText"></div>
      <button type="button" class="night-bulletin-close" id="closeNightBulletinBtn" title="Táº¯t báº£n tin hÃ´m nay" aria-label="ÄÃ³ng báº£n tin">â</button>
    `;
    document.body.appendChild(banner);
    textEl = banner.querySelector("#nightBulletinText");

    const closeBtn = banner.querySelector("#closeNightBulletinBtn");
    if (closeBtn) {
      closeBtn.onclick = () => closeNightBulletin(periodDate);
    }
  } else {
    const closeBtn = document.getElementById("closeNightBulletinBtn");
    if (closeBtn) {
      closeBtn.onclick = () => closeNightBulletin(periodDate);
    }
  }

  if (!textEl) return;

  const count = Number(pickCount || 0);

  if (count > 0 && winnerName) {
    const cleanWinner = formatWinnerName(winnerName);
    textEl.innerHTML = `ChÃºc má»«ng <strong class="winner-name">${escapeHTML(cleanWinner)}</strong> ÄÃ£ trá» thÃ nh "KÃ¬nh ngÆ° cá»§a biá»n" hÃ´m nay vá»i <strong class="pick-count">${count}</strong> lÃ¡ thÆ° ÄÆ°á»£c vá»t! ð£â¨`;
  } else {
    // CÃ¢u nÃ³i hÃ i hÆ°á»c, vui váº» mang phong cÃ¡ch biá»n ÄÃªm khi chÆ°a cÃ³ ai vá»t (0 lÆ°á»£t)
    textEl.innerHTML = `ÄÃªm nay biá»n láº·ng nhÆ° tá», chÆ°a cÃ³ lÃ£ng khÃ¡ch nÃ o kÃ©o lÆ°á»i... HÃ£y lÃ  ngÆ°á»i Äáº§u tiÃªn gieo duyÃªn cÃ¹ng sÃ³ng nÆ°á»c ÄÃªm nay nhÃ©! ðâ¨`;
  }

  banner.style.display = "flex";
  requestAnimationFrame(() => {
    banner.classList.add("show");
  });
}

// ÄÃ³ng banner vÃ  lÆ°u ngÃ y ÄÃ£ ÄÃ³ng vÃ o localStorage Äá» khÃ´ng hiá»n láº¡i khi F5
function closeNightBulletin(periodDate) {
  const banner = document.getElementById("nightBulletinBanner");
  if (banner) {
    banner.classList.remove("show");
    setTimeout(() => {
      banner.style.display = "none";
      // Náº¿u cÃ³ thÃ´ng bÃ¡o biá»n Äang chá» hiá»n thá», kÃ­ch hoáº¡t sau khi báº£n tin 21h ÄÃ£ ÄÃ³ng
      checkAndShowPendingSeaAnnouncement();
    }, 450);
  }

  const pDate = periodDate || getVietnamDateString();
  try {
    localStorage.setItem(NIGHT_BULLETIN_CLOSED_KEY, pDate);
  } catch (e) { }
}

// Láº¥y dá»¯ liá»u ngÆ°á»i vá»t nhiá»u nháº¥t (Æ°u tiÃªn RPC Supabase, cÃ³ fallback picks_log)
async function fetchDailyTopPicker(periodDate) {
  if (!supabase) return null;

  try {
    // 1. Gá»i RPC get_daily_top_picker trÃªn Supabase (Timeout 10s)
    const { data, error } = await withTimeout(
      supabase.rpc("get_daily_top_picker", { p_target_date: periodDate }),
      10000
    );

    if (!error && Array.isArray(data) && data.length > 0) {
      const row = data[0];
      return {
        period_date: row.period_date || periodDate,
        winner_name: row.winner_name || null,
        pick_count: Number(row.pick_count || 0)
      };
    }
  } catch (err) {
    console.warn("RPC get_daily_top_picker chÆ°a cÃ³ hoáº·c lá»i, kÃ­ch hoáº¡t fallback:", err);
  }

  // 2. Fallback trá»±c tiáº¿p báº£ng picks_log (náº¿u báº¡n chÆ°a cháº¡y file SQL trÃªn Supabase)
  try {
    const startIso = new Date(`${periodDate}T00:00:00+07:00`).toISOString();
    const endIso = new Date(`${periodDate}T21:00:00+07:00`).toISOString();

    const { data: rows, error: fbErr } = await withTimeout(
      supabase
        .from("picks_log")
        .select("device_id, display_name")
        .gte("created_at", startIso)
        .lt("created_at", endIso)
        .limit(2000),
      10000
    );

    if (fbErr || !Array.isArray(rows) || rows.length === 0) {
      return { period_date: periodDate, winner_name: null, pick_count: 0 };
    }

    const counts = new Map();
    const names = new Map();
    rows.forEach(r => {
      const dev = r.device_id;
      if (!dev || dev === "Há» thá»ng Biá»n") return;
      counts.set(dev, (counts.get(dev) || 0) + 1);
      if (r.display_name && r.display_name.trim()) {
        names.set(dev, r.display_name.trim());
      }
    });

    let topDevice = null;
    let maxCount = 0;
    for (const [dev, count] of counts.entries()) {
      if (count > maxCount) {
        maxCount = count;
        topDevice = dev;
      }
    }

    if (maxCount > 0 && topDevice) {
      return {
        period_date: periodDate,
        winner_name: names.get(topDevice) || topDevice,
        pick_count: maxCount
      };
    }

    return { period_date: periodDate, winner_name: null, pick_count: 0 };
  } catch (e) {
    return { period_date: periodDate, winner_name: null, pick_count: 0 };
  }
}

// ÄÃ£ táº¯t hoÃ n toÃ n Báº£n tin biá»n ÄÃªm 21:00 theo yÃªu cáº§u
async function initNightBulletin() {
  if (nightBulletinTimer) {
    clearTimeout(nightBulletinTimer);
    nightBulletinTimer = null;
  }
  const banner = document.getElementById("nightBulletinBanner");
  if (banner) banner.remove();
}

/* =========================================================
   THÃNG BÃO & BÃNH CHá»N TOÃN BIá»N (SEA ANNOUNCEMENTS & POLLS)
   ========================================================= */
const SEA_ANN_SESSION_CACHE_KEY = "ttc_active_sea_ann_session_cache";
const SEA_ANN_CACHE_TTL_MS = 3 * 60 * 1000; // 3 phÃºt
const SEA_ANN_CLOSED_PREFIX = "ttc_ann_closed_";
const SEA_ANN_REACTED_PREFIX = "ttc_ann_reacted_";
const SEA_ANN_VOTED_PREFIX = "ttc_ann_voted_";

let currentSeaAnnouncement = null;
let seaAnnExpireTimer = null;
let seaAnnInFlightPromise = null;

// Láº¥y thÃ´ng bÃ¡o Äang hoáº¡t Äá»ng tá»« Supabase (kÃ¨m cache sessionStorage 3 phÃºt & dedup promise)
async function fetchActiveSeaAnnouncement() {
  if (!supabase || isMaintenanceActive) return null;

  // 1. Kiá»m tra cache trong sessionStorage
  try {
    const raw = sessionStorage.getItem(SEA_ANN_SESSION_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.savedAt === "number" && (Date.now() - parsed.savedAt < SEA_ANN_CACHE_TTL_MS)) {
        return parsed.data; // Dá»¯ liá»u cÃ²n má»i trong 3 phÃºt
      }
    }
  } catch (e) { }

  if (isApiInBackoff()) return null;
  if (seaAnnInFlightPromise) return seaAnnInFlightPromise;

  // 2. Gá»i hÃ m RPC get_active_sea_announcement trÃªn Supabase
  seaAnnInFlightPromise = (async () => {
    try {
      const { data, error } = await withTimeout(
        supabase.rpc("get_active_sea_announcement"),
        8000
      );

      let activeItem = null;
      if (!error && Array.isArray(data) && data.length > 0) {
        registerApiSuccess();
        activeItem = data[0];
      } else if (error) {
        if (isTransientOrRateLimitError(error)) registerApiFailure(error);
        // Fallback query trá»±c tiáº¿p náº¿u RPC chÆ°a sáºµn sÃ ng
        const { data: rows, error: fbErr } = await withTimeout(
          supabase
            .from("sea_announcements")
            .select("id, type, title, content, options, reactions, start_at, end_at, is_active, created_at")
            .eq("is_active", true)
            .lte("start_at", new Date().toISOString())
            .order("created_at", { ascending: false })
            .limit(1),
          8000
        );

        if (!fbErr && Array.isArray(rows) && rows.length > 0) {
          registerApiSuccess();
          const item = rows[0];
          if (!item.end_at || new Date(item.end_at) > new Date()) {
            activeItem = item;
          }
        } else if (fbErr && isTransientOrRateLimitError(fbErr)) {
          registerApiFailure(fbErr);
        }
      }

      // 3. LÆ°u vÃ o sessionStorage
      try {
        sessionStorage.setItem(SEA_ANN_SESSION_CACHE_KEY, JSON.stringify({
          savedAt: Date.now(),
          data: activeItem
        }));
      } catch (e) { }

      return activeItem;
    } catch (err) {
      if (isTransientOrRateLimitError(err)) registerApiFailure(err);
      console.warn("Lá»i táº£i thÃ´ng bÃ¡o toÃ n biá»n:", err);
      return null;
    } finally {
      seaAnnInFlightPromise = null;
    }
  })();

  return seaAnnInFlightPromise;
}

// Kiá»m tra vÃ  hiá»n thá» thÃ´ng bÃ¡o
async function checkAndShowSeaAnnouncement() {
  if (!supabase) return;

  const ann = await fetchActiveSeaAnnouncement();
  if (!ann || !ann.id) {
    hideSeaAnnouncement();
    return;
  }

  currentSeaAnnouncement = ann;

  // Kiá»m tra xem ngÆ°á»i dÃ¹ng ÄÃ£ báº¥m táº¯t thÃ´ng bÃ¡o nÃ y chÆ°a
  try {
    if (localStorage.getItem(SEA_ANN_CLOSED_PREFIX + ann.id) === "1") {
      return; // ÄÃ£ táº¯t thÃ´ng bÃ¡o cÃ³ id nÃ y
    }
  } catch (e) { }

  // Háº¹n ÄÃºng 1 timer áº©n khi háº¿t giá» (náº¿u cÃ³ end_at)
  if (seaAnnExpireTimer) clearTimeout(seaAnnExpireTimer);
  if (ann.end_at) {
    const msUntilEnd = new Date(ann.end_at).getTime() - Date.now();
    if (msUntilEnd > 0 && msUntilEnd <= 24 * 3600 * 1000) {
      seaAnnExpireTimer = setTimeout(() => {
        hideSeaAnnouncement();
      }, msUntilEnd);
    } else if (msUntilEnd <= 0) {
      hideSeaAnnouncement();
      return;
    }
  }

  renderSeaAnnouncement(ann);
}

// KÃ­ch hoáº¡t khi báº£n tin 21h vá»«a ÄÃ³ng
function checkAndShowPendingSeaAnnouncement() {
  if (currentSeaAnnouncement) {
    try {
      if (localStorage.getItem(SEA_ANN_CLOSED_PREFIX + currentSeaAnnouncement.id) === "1") return;
    } catch (e) { }
    renderSeaAnnouncement(currentSeaAnnouncement);
  }
}

// Hiá»n thá» ná»i dung thÃ´ng bÃ¡o / bÃ¬nh chá»n
function renderSeaAnnouncement(ann) {
  let banner = document.getElementById("seaAnnouncementBanner");
  if (!banner) return;

  const badgeEl = document.getElementById("seaAnnBadge");
  const iconEl = document.getElementById("seaAnnIcon");
  const tagEl = document.getElementById("seaAnnTag");
  const titleEl = document.getElementById("seaAnnTitle");
  const contentEl = document.getElementById("seaAnnContent");
  const interactiveEl = document.getElementById("seaAnnInteractive");
  const closeBtn = document.getElementById("closeSeaAnnBtn");

  if (closeBtn) {
    closeBtn.onclick = () => closeSeaAnnouncement(ann.id);
  }

  // TiÃªu Äá» & ná»i dung
  if (ann.title && ann.title.trim()) {
    titleEl.textContent = ann.title.trim();
    titleEl.style.display = "block";
  } else {
    titleEl.style.display = "none";
  }

  contentEl.textContent = ann.content || "";

  // PhÃ¢n loáº¡i: notice hoáº·c poll
  const isPoll = ann.type === "poll";
  if (isPoll) {
    if (badgeEl) badgeEl.classList.add("poll-badge");
    if (iconEl) iconEl.textContent = "ð";
    if (tagEl) tagEl.textContent = "BÃNH CHá»N TOÃN BIá»N";
    renderPollInteractive(ann, interactiveEl);
  } else {
    if (badgeEl) badgeEl.classList.remove("poll-badge");
    if (iconEl) iconEl.textContent = "ð¢";
    if (tagEl) tagEl.textContent = "THÃNG BÃO Tá»ª BIá»N Cáº¢";
    renderNoticeInteractive(ann, interactiveEl);
  }

  banner.style.display = "flex";
  requestAnimationFrame(() => {
    banner.classList.add("show");
  });
}

// Giao diá»n tháº£ cáº£m xÃºc cho ThÃ´ng bÃ¡o (Notice)
function renderNoticeInteractive(ann, container) {
  if (!container) return;
  const reacts = ann.reactions || {};
  const myReact = localStorage.getItem(SEA_ANN_REACTED_PREFIX + ann.id);

  container.innerHTML = `
    <div class="sea-ann-reactions">
      <button type="button" class="sea-react-btn ${myReact === 'heart' ? 'reacted' : ''}" data-react="heart">
        â¤ï¸ <span>${reacts.heart || 0}</span>
      </button>
      <button type="button" class="sea-react-btn ${myReact === 'wave' ? 'reacted' : ''}" data-react="wave">
        ð <span>${reacts.wave || 0}</span>
      </button>
      <button type="button" class="sea-react-btn ${myReact === 'sparkle' ? 'reacted' : ''}" data-react="sparkle">
        â¨ <span>${reacts.sparkle || 0}</span>
      </button>
    </div>
  `;

  container.querySelectorAll(".sea-react-btn").forEach(btn => {
    btn.onclick = () => handleNoticeReact(ann, btn.dataset.react);
  });
}

// Xá»­ lÃ½ khi user báº¥m tháº£ cáº£m xÃºc
async function handleNoticeReact(ann, reactionKey) {
  const currentReact = localStorage.getItem(SEA_ANN_REACTED_PREFIX + ann.id);
  if (currentReact) return; // Má»i ngÆ°á»i chá» tháº£ 1 láº§n

  // Optimistic UI
  localStorage.setItem(SEA_ANN_REACTED_PREFIX + ann.id, reactionKey);
  ann.reactions = ann.reactions || {};
  ann.reactions[reactionKey] = (Number(ann.reactions[reactionKey]) || 0) + 1;

  const interactiveEl = document.getElementById("seaAnnInteractive");
  renderNoticeInteractive(ann, interactiveEl);

  // Gá»i RPC Supabase
  try {
    await supabase.rpc("react_sea_announcement", {
      p_announcement_id: ann.id,
      p_reaction_key: reactionKey
    });
  } catch (err) {
    console.warn("Lá»i gá»­i react_sea_announcement:", err);
  }
}

// Giao diá»n bÃ¬nh chá»n cho BÃ¬nh chá»n (Poll)
function renderPollInteractive(ann, container) {
  if (!container) return;
  const options = Array.isArray(ann.options) ? ann.options : [];
  const votedOptIndex = localStorage.getItem(SEA_ANN_VOTED_PREFIX + ann.id);

  if (votedOptIndex !== null && votedOptIndex !== undefined) {
    // ÄÃ£ vote -> Hiá»n thá» thanh tiáº¿n trÃ¬nh % káº¿t quáº£
    const myChoiceIdx = Number(votedOptIndex);
    const totalVotes = options.reduce((sum, opt) => sum + (Number(opt.votes) || 0), 0);

    container.innerHTML = `
      <div class="sea-poll-results">
        ${options.map((opt, idx) => {
          const vCount = Number(opt.votes) || 0;
          const pct = totalVotes > 0 ? Math.round((vCount / totalVotes) * 100) : 0;
          const isMyChoice = idx === myChoiceIdx;
          return `
            <div class="sea-poll-result-bar-wrap ${isMyChoice ? 'my-choice' : ''}">
              <div class="sea-poll-fill" style="width: ${pct}%;"></div>
              <div class="sea-poll-result-text">
                <span>${escapeHTML(opt.label || "")} ${isMyChoice ? '<span style="color:#c084fc; font-weight:700;">(Báº¡n chá»n â)</span>' : ''}</span>
                <span><strong>${pct}%</strong> (${vCount})</span>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  } else {
    // ChÆ°a vote -> Hiá»n thá» danh sÃ¡ch nÃºt chá»n ÄÃ¡p Ã¡n
    container.innerHTML = `
      <div class="sea-ann-poll-options">
        ${options.map((opt, idx) => `
          <button type="button" class="sea-poll-vote-btn" data-opt-idx="${idx}">
            <span>${escapeHTML(opt.label || "")}</span>
            <span style="opacity: 0.6; font-size: 0.78rem;">BÃ¬nh chá»n â¯</span>
          </button>
        `).join("")}
      </div>
    `;

    container.querySelectorAll(".sea-poll-vote-btn").forEach(btn => {
      btn.onclick = () => handlePollVote(ann, Number(btn.dataset.optIdx));
    });
  }
}

// Xá»­ lÃ½ khi user báº¥m vote 1 ÄÃ¡p Ã¡n
async function handlePollVote(ann, optionIndex) {
  const currentVote = localStorage.getItem(SEA_ANN_VOTED_PREFIX + ann.id);
  if (currentVote !== null) return; // ÄÃ£ vote trÆ°á»c ÄÃ³

  // Optimistic UI: tÄng vote ngay láº­p tá»©c
  localStorage.setItem(SEA_ANN_VOTED_PREFIX + ann.id, String(optionIndex));
  if (Array.isArray(ann.options) && ann.options[optionIndex]) {
    ann.options[optionIndex].votes = (Number(ann.options[optionIndex].votes) || 0) + 1;
  }

  const interactiveEl = document.getElementById("seaAnnInteractive");
  renderPollInteractive(ann, interactiveEl);

  // Gá»i RPC Supabase
  try {
    await supabase.rpc("vote_sea_announcement", {
      p_announcement_id: ann.id,
      p_option_index: optionIndex
    });
  } catch (err) {
    console.warn("Lá»i gá»­i vote_sea_announcement:", err);
  }
}

// ÄÃ³ng banner thÃ´ng bÃ¡o
function closeSeaAnnouncement(annId) {
  const banner = document.getElementById("seaAnnouncementBanner");
  if (banner) {
    banner.classList.remove("show");
    setTimeout(() => {
      banner.style.display = "none";
    }, 450);
  }

  if (annId) {
    try {
      localStorage.setItem(SEA_ANN_CLOSED_PREFIX + annId, "1");
    } catch (e) { }
  }
}

function hideSeaAnnouncement() {
  const banner = document.getElementById("seaAnnouncementBanner");
  if (banner) {
    banner.classList.remove("show");
    setTimeout(() => {
      banner.style.display = "none";
    }, 450);
  }
}

// ThÃ´ng bÃ¡o toÃ n biá»n ÄÆ°á»£c khá»i cháº¡y sau khi vÆ°á»£t qua Room Gate trong startAppAfterGate()

// ====================================================================
// CHAT Tá»NG (TRÃ CHUYá»N TRÃN BIá»N)
// CÆ¡ cháº¿ siÃªu tiáº¿t kiá»m tÃ i nguyÃªn (0 Realtime, Smart Delta Polling 7s -> 15s)
// Cache 20 giÃ¢y trong bá» nhá», tá»± Äá»ng dá»n lÃºc 03:00 sÃ¡ng hÃ ng ngÃ y (UTC+7)
// ====================================================================

let isGlobalChatOpen = false;
let globalChatLastId = 0;
let globalChatPollTimer = null;
let isGlobalChatPolling = false;
let chatCooldownTimer = null;
let chatCooldownSeconds = 0;

// Smart Polling state (7s -> 15s náº¿u 3 láº§n liÃªn tiáº¿p khÃ´ng cÃ³ tin má»i)
let consecutiveEmptyPolls = 0;
let currentPollDelay = 7000;

// Cache bá» nhá» 20 giÃ¢y
let chatMemoryCache = [];
let chatMemoryCacheTimestamp = 0;
let chatMemoryCacheCutoff = null;

/**
 * Quáº£n lÃ½ má»c ÄÃ£ Äá»c tin nháº¯n Chat Tá»ng (tiáº¿t kiá»m tÃ i nguyÃªn)
 */
function getLastSeenChatId() {
  try {
    return parseInt(localStorage.getItem("ttc_last_seen_chat_id") || "0", 10) || 0;
  } catch (e) {
    return 0;
  }
}

function markChatAsSeen(lastId) {
  try {
    const current = getLastSeenChatId();
    const newId = Math.max(current, Number(lastId) || 0);
    if (newId > 0) {
      localStorage.setItem("ttc_last_seen_chat_id", String(newId));
    }
  } catch (e) {}
  if (el.chatUnreadBadge) {
    el.chatUnreadBadge.style.display = "none";
    el.chatUnreadBadge.textContent = "0";
  }
}

/**
 * Kiá»m tra tin nháº¯n chÆ°a Äá»c duy nháº¥t 1 láº§n sau khi táº£i trang (0 tá»n tÃ i nguyÃªn ná»n)
 */
async function checkUnreadChatOnce() {
  if (isGlobalChatOpen || document.hidden || isMaintenanceActive || isApiInBackoff() || !supabase) return;
  try {
    const cutoff = getGlobalChatCutoffIso();
    const lastSeen = getLastSeenChatId();
    const { data, error } = await withTimeout(
      supabase
        .from("global_chat")
        .select("id")
        .gte("created_at", cutoff)
        .gt("id", lastSeen)
        .neq("device_id", myDeviceId)
        .limit(10),
      8000
    );

    if (error) {
      if (isTransientOrRateLimitError(error)) registerApiFailure(error);
      return;
    }
    registerApiSuccess();
    if (!data) return;
    const count = data.length;
    if (count > 0 && !isGlobalChatOpen) {
      if (el.chatUnreadBadge) {
        el.chatUnreadBadge.textContent = count >= 10 ? "9+" : String(count);
        el.chatUnreadBadge.style.display = "inline-flex";
      }
    }
  } catch (err) {
    if (isTransientOrRateLimitError(err)) registerApiFailure(err);
    // KhÃ´ng lÃ m giÃ¡n Äoáº¡n tráº£i nghiá»m ngÆ°á»i dÃ¹ng
  }
}

/**
 * TÃ­nh má»c thá»i gian ISO tÆ°Æ¡ng á»©ng vá»i 03:00:00 sÃ¡ng (UTC+7) gáº§n nháº¥t
 */
function getGlobalChatCutoffIso() {
  const now = new Date();
  const utcMs = now.getTime() + (now.getTimezoneOffset() * 60000);
  const vnMs = utcMs + (7 * 3600000);
  const vnDate = new Date(vnMs);
  const y = vnDate.getFullYear();
  const m = vnDate.getMonth();
  const d = vnDate.getDate();
  const h = vnDate.getHours();
  let targetDate = d;
  if (h < 3) targetDate -= 1;
  const cutoffUtcMs = Date.UTC(y, m, targetDate, -4, 0, 0, 0);
  return new Date(cutoffUtcMs).toISOString();
}

/**
 * Äá»nh dáº¡ng tÃªn hiá»n thá» trÃªn huy hiá»u Admin
 */
function formatAdminBadgeName(nickname) {
  const raw = (nickname || "").trim();
  if (!raw || raw === "ADMIN") {
    return "ð NgÆ°á»i gÃ¡c biá»n";
  }
  const startsWithEmoji = /^[\p{Extended_Pictographic}\p{Emoji}]/u.test(raw);
  return startsWithEmoji ? raw : `ð ${raw}`;
}

/**
 * Tá»± Äá»ng Äá»nh dáº¡ng tÃªn ngÆ°á»i gá»­i tá»« device_id hoáº·c nháº­n diá»n Admin
 */
function formatChatSenderName(deviceId, nickname) {
  if (nickname === "ADMIN" || deviceId === "ADMIN" || deviceId === "admin") {
    return { name: formatAdminBadgeName(nickname), isAdmin: true };
  }
  if (!deviceId) return { name: "NgÆ°á»i láº¡ #1000", isAdmin: false };
  let num = "";
  for (let i = 0; i < deviceId.length; i++) {
    if (deviceId[i] >= "0" && deviceId[i] <= "9") {
      num += deviceId[i];
      if (num.length >= 4) break;
    }
  }
  if (num.length < 4) {
    let hash = 0;
    for (let i = 0; i < deviceId.length; i++) {
      hash = ((hash << 5) - hash) + deviceId.charCodeAt(i);
      hash |= 0;
    }
    num = String(1000 + Math.abs(hash) % 9000);
  }
  return { name: `NgÆ°á»i láº¡ #${num}`, isAdmin: false };
}

/**
 * Äá»nh dáº¡ng thá»i gian hiá»n thá» trong tin nháº¯n chat (giá»:phÃºt)
 */
function formatChatTime(dateString) {
  if (!dateString) return "";
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "";
    const h = String(d.getHours()).padStart(2, "0");
    const m = String(d.getMinutes()).padStart(2, "0");
    return `${h}:${m}`;
  } catch (e) {
    return "";
  }
}

/**
 * Táº¡o pháº§n tá»­ DOM hiá»n thá» bong bÃ³ng tin nháº¯n
 */
function createChatBubbleElement(item) {
  const div = document.createElement("div");
  const sender = formatChatSenderName(item.device_id, item.nickname);
  const isMine = item.device_id && item.device_id === myDeviceId;
  const isAdmin = sender.isAdmin;

  div.className = `chat-msg-item${isMine ? " is-mine" : ""}${isAdmin ? " is-admin" : ""}`;
  div.setAttribute("data-chat-id", item.id);

  let authorHtml = "";
  if (isAdmin) {
    authorHtml = `<span class="chat-msg-author"><span class="admin-crown-badge">${escapeHTML(sender.name)}</span></span>`;
  } else if (isMine) {
    authorHtml = `<span class="chat-msg-author">${sender.name} <span class="mine-badge">Báº¡n</span></span>`;
  } else {
    authorHtml = `<span class="chat-msg-author">${sender.name}</span>`;
  }

  const timeStr = formatChatTime(item.created_at);

  let actionBtnHtml = "";
  if (isMine) {
    actionBtnHtml = `<button type="button" class="chat-msg-action-btn delete-btn" title="XÃ³a tin nháº¯n nÃ y">ðï¸</button>`;
  } else if (!isAdmin) {
    actionBtnHtml = `<button type="button" class="chat-msg-action-btn report-btn" title="BÃ¡o cÃ¡o tin nháº¯n">â ï¸</button>`;
  }

  div.innerHTML = `
    <div class="chat-msg-meta">
      ${authorHtml}
      <div class="chat-msg-time-actions">
        <span class="chat-msg-time">${timeStr}</span>
        ${actionBtnHtml}
      </div>
    </div>
    <div class="chat-msg-content">${escapeHTML(item.content)}</div>
  `;

  // Gáº¯n sá»± kiá»n xÃ³a hoáº·c bÃ¡o cÃ¡o
  if (isMine) {
    const delBtn = div.querySelector(".delete-btn");
    if (delBtn) {
      delBtn.onclick = (e) => {
        e.stopPropagation();
        deleteMyGlobalChat(item.id, div);
      };
    }
  } else if (!isAdmin) {
    const repBtn = div.querySelector(".report-btn");
    if (repBtn) {
      repBtn.onclick = (e) => {
        e.stopPropagation();
        reportGlobalChat(item.id, div);
      };
    }
  }

  return div;
}

/**
 * ThÃªm danh sÃ¡ch tin nháº¯n vÃ o container
 */
function appendChatMessages(messages, isInitial = false) {
  if (!el.globalChatMessages || !messages || messages.length === 0) return;

  const emptyState = el.globalChatMessages.querySelector(".chat-empty-state");
  const loadingPlaceholder = el.globalChatMessages.querySelector(".chat-loading-placeholder");
  if (emptyState) emptyState.remove();
  if (loadingPlaceholder) loadingPlaceholder.remove();

  const container = el.globalChatMessages;
  const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 120;

  const fragment = document.createDocumentFragment();
  messages.forEach(msg => {
    if (container.querySelector(`[data-chat-id="${msg.id}"]`)) return;
    const bubble = createChatBubbleElement(msg);
    fragment.appendChild(bubble);
    if (msg.id > globalChatLastId) {
      globalChatLastId = msg.id;
    }
  });

  container.appendChild(fragment);

  if (isInitial || isNearBottom) {
    container.scrollTop = container.scrollHeight;
  }
}

/**
 * Táº£i 30 tin nháº¯n gáº§n nháº¥t khi má» khung chat (náº¿u khÃ´ng cÃ³ cache)
 */
async function loadInitialGlobalChat() {
  if (!supabase || !el.globalChatMessages) return;

  el.globalChatMessages.innerHTML = `
    <div class="chat-loading-placeholder">
      <span>ð Äang láº¯ng nghe tiáº¿ng sÃ³ng...</span>
    </div>
  `;
  globalChatLastId = 0;

  try {
    const cutoff = getGlobalChatCutoffIso();
    const { data, error } = await supabase
      .from("global_chat")
      .select("id, device_id, nickname, content, created_at")
      .gte("created_at", cutoff)
      .order("id", { ascending: false })
      .limit(30);

    if (error) {
      if (isTransientOrRateLimitError(error)) registerApiFailure(error);
      el.globalChatMessages.innerHTML = `
        <div class="chat-empty-state" style="color: #f87171;">
          <span>KhÃ´ng thá» táº£i tin nháº¯n lÃºc nÃ y. Vui lÃ²ng thá»­ láº¡i sau.</span>
        </div>
      `;
      return;
    }

    registerApiSuccess();

    if (!data || data.length === 0) {
      el.globalChatMessages.innerHTML = `
        <div class="chat-empty-state">
          <span>ð ChÆ°a cÃ³ lá»i nháº¯n nÃ o hÃ´m nay.<br>HÃ£y gá»­i lá»i chÃ o Äáº§u tiÃªn Äáº¿n Äáº¡i dÆ°Æ¡ng nhÃ©!</span>
        </div>
      `;
      chatMemoryCache = [];
      chatMemoryCacheTimestamp = Date.now();
      chatMemoryCacheCutoff = cutoff;
      return;
    }

    // Äáº£o ngÆ°á»£c máº£ng Äá» tin cÅ© á» trÃªn, tin má»i á» dÆ°á»i
    const chronoSorted = [...data].reverse();
    el.globalChatMessages.innerHTML = "";
    appendChatMessages(chronoSorted, true);

    // Cáº­p nháº­t memory cache
    chatMemoryCache = chronoSorted;
    chatMemoryCacheTimestamp = Date.now();
    chatMemoryCacheCutoff = cutoff;
  } catch (err) {
    console.error("[Global Chat Initial Load Error]", err);
  }
}

/**
 * Delta query: chá» láº¥y tin má»i cÃ³ id > globalChatLastId
 */
async function pollGlobalChatDelta() {
  if (!isGlobalChatOpen || document.hidden || isApiInBackoff() || isGlobalChatPolling) return;
  if (!supabase || !el.globalChatMessages) return;

  isGlobalChatPolling = true;
  try {
    const cutoff = getGlobalChatCutoffIso();
    const { data, error } = await supabase
      .from("global_chat")
      .select("id, device_id, nickname, content, created_at")
      .gte("created_at", cutoff)
      .gt("id", globalChatLastId)
      .order("id", { ascending: true })
      .limit(50);

    if (error) {
      if (isTransientOrRateLimitError(error)) registerApiFailure(error);
      return;
    }

    registerApiSuccess();

    if (data && data.length > 0) {
      // CÃ³ tin má»i -> Reset idle, giá»¯ nhá»p 7 giÃ¢y
      consecutiveEmptyPolls = 0;
      currentPollDelay = 7000;
      appendChatMessages(data, false);
      markChatAsSeen(globalChatLastId);

      // Cáº­p nháº­t memory cache
      chatMemoryCache = [...chatMemoryCache, ...data].slice(-60);
      chatMemoryCacheTimestamp = Date.now();
    } else {
      // KhÃ´ng cÃ³ tin má»i -> tÄng bá» Äáº¿m, náº¿u 3 láº§n liÃªn tiáº¿p thÃ¬ giÃ£n nhá»p lÃªn 15s
      consecutiveEmptyPolls++;
      if (consecutiveEmptyPolls >= 3) {
        currentPollDelay = 15000;
      }
    }
  } catch (err) {
    console.warn("[Global Chat Delta Error]", err);
  } finally {
    isGlobalChatPolling = false;
  }
}

/**
 * Smart Polling: Äiá»u phá»i lá»ch kiá»m tra linh hoáº¡t (7s -> 15s)
 */
function scheduleNextGlobalChatPoll() {
  stopGlobalChatPolling();
  if (!isGlobalChatOpen || document.hidden) return;

  globalChatPollTimer = setTimeout(async () => {
    if (!isGlobalChatOpen || document.hidden) return;
    await pollGlobalChatDelta();
    scheduleNextGlobalChatPoll();
  }, currentPollDelay);
}

function startGlobalChatPolling() {
  scheduleNextGlobalChatPoll();
}

function stopGlobalChatPolling() {
  if (globalChatPollTimer) {
    clearTimeout(globalChatPollTimer);
    globalChatPollTimer = null;
  }
  isGlobalChatPolling = false;
}

/**
 * Má» modal Chat Tá»ng vá»i cache 20s
 */
function openGlobalChat() {
  if (!el.globalChatOverlay) return;
  isGlobalChatOpen = true;
  el.globalChatOverlay.classList.add("open");

  if (el.chatMessageInput) {
    setTimeout(() => el.chatMessageInput?.focus(), 150);
  }

  const now = Date.now();
  const cutoff = getGlobalChatCutoffIso();
  const isCacheValid = chatMemoryCache.length > 0 &&
    (now - chatMemoryCacheTimestamp < 20000) &&
    (chatMemoryCacheCutoff === cutoff);

  // Äáº·t láº¡i nhá»p polling vá» 7s
  consecutiveEmptyPolls = 0;
  currentPollDelay = 7000;

  if (isCacheValid) {
    // Hiá»n thá» ngay láº­p tá»©c tá»« bá» nhá» Äá»m
    el.globalChatMessages.innerHTML = "";
    appendChatMessages(chatMemoryCache, true);
    startGlobalChatPolling();
    // Cháº¡y kiá»m tra delta ngay Äá» cáº­p nháº­t tin má»i nháº¥t
    pollGlobalChatDelta();
    markChatAsSeen(globalChatLastId);
  } else {
    loadInitialGlobalChat().then(() => {
      startGlobalChatPolling();
      markChatAsSeen(globalChatLastId);
    });
  }
}

/**
 * ÄÃ³ng modal Chat Tá»ng
 */
function closeGlobalChat() {
  if (!el.globalChatOverlay) return;
  isGlobalChatOpen = false;
  el.globalChatOverlay.classList.remove("open");
  stopGlobalChatPolling();
}

/**
 * Gá»­i tin nháº¯n lÃªn Chat Tá»ng
 */
let isSendingGlobalChat = false;

async function sendGlobalChatMessage() {
  if (isSendingGlobalChat) return;
  if (isApiInBackoff()) {
    const waitSec = Math.max(1, Math.ceil((nextAllowedApiTime - Date.now()) / 1000));
    return toast(`MÃ¡y chá»§ Äang táº¡m nghá» (503/429). Vui lÃ²ng Äá»£i ${waitSec}s nhÃ©!`, 3500);
  }

  if (chatCooldownSeconds > 0) {
    return toast(`Vui lÃ²ng Äá»£i ${chatCooldownSeconds}s ná»¯a trÆ°á»c khi gá»­i tin nháº¯n tiáº¿p theo.`, 2500);
  }

  const content = el.chatMessageInput ? el.chatMessageInput.value.trim() : "";

  if (!content) {
    return toast("Vui lÃ²ng nháº­p ná»i dung tin nháº¯n.", 2500);
  }

  if (content.length > 300) {
    return toast("Tin nháº¯n tá»i Äa 300 kÃ½ tá»±.", 3000);
  }

  // Cháº¡y qua bá» lá»c containsSpam & checkSpam
  const spamError = containsSpam(content) || checkSpam(content, false);
  if (spamError) {
    return toast(spamError, 4500);
  }

  isSendingGlobalChat = true;
  if (el.sendChatBtn) el.sendChatBtn.disabled = true;

  try {
    let data = null;
    let error = null;

    let apiRes = null;
    try {
      apiRes = await postApiWithRetry("/api/submit-message", {
        content,
        nickname: null,
        deviceId: myDeviceId
      }, 10000);
    } catch (fetchErr) {
      apiRes = { ok: false, status: 0, _fetchErr: fetchErr };
    }

    if (apiRes && apiRes.status === 404 && isLocalStaticDev) {
      // Chá» fallback khi cháº¡y Live Server ná»i bá» khÃ´ng cÃ³ Vercel /api
      const rpcRes = await supabase.rpc("send_global_chat", {
        p_device_id: myDeviceId,
        p_nickname: null,
        p_content: content
      });
      data = rpcRes.data;
      error = rpcRes.error;
    } else if (apiRes && apiRes._fetchErr) {
      error = apiRes._fetchErr;
    } else {
      const json = await apiRes.json().catch(() => null);
      if (!apiRes.ok || !json?.success) {
        error = {
          status: apiRes.status,
          code: json?.code,
          reason: json?.reason,
          message: json?.error || "KhÃ´ng thá» gá»­i tin nháº¯n."
        };
      } else {
        data = json;
      }
    }

    if (error) {
      if (isTransientOrRateLimitError(error)) registerApiFailure(error);
      const isBannedErr = error.status === 403 || error.code === "DEVICE_BANNED" || error.message?.includes("DEVICE_BANNED");
      if (isBannedErr) {
        isDeviceBanned = true;
        if (error.reason) currentBanReason = error.reason;
        applyBannedUI();
      }
      const errMsg = isBannedErr
        ? getBannedToastMessage()
        : (error.message || "KhÃ´ng thá» gá»­i tin nháº¯n.");
      toast(errMsg, 4000);
      if (el.sendChatBtn) el.sendChatBtn.disabled = false;
      return;
    }

    if (!data || !data.success) {
      toast(data?.error || "Gá»­i tin nháº¯n tháº¥t báº¡i.", 4000);
      if (el.sendChatBtn) el.sendChatBtn.disabled = false;
      return;
    }

    registerApiSuccess();

    if (el.chatMessageInput) {
      el.chatMessageInput.value = "";
      el.chatMessageInput.style.height = "";
    }
    if (el.chatCharCounter) {
      el.chatCharCounter.textContent = "0/300";
      el.chatCharCounter.classList.remove("warn");
    }

    // Hiá»n thá» ngay tin nháº¯n gá»­i thÃ nh cÃ´ng
    if (data.data) {
      appendChatMessages([data.data], false);
      chatMemoryCache = [...chatMemoryCache, data.data].slice(-60);
      chatMemoryCacheTimestamp = Date.now();
      const container = el.globalChatMessages;
      if (container) container.scrollTop = container.scrollHeight;
      markChatAsSeen(globalChatLastId);
    }

    // Reset nhá»p polling vá» 7s
    consecutiveEmptyPolls = 0;
    currentPollDelay = 7000;
    startGlobalChatPolling();

    startChatCooldown(8);
  } catch (err) {
    console.error("[Send Global Chat Error]", err);
    toast("Lá»i káº¿t ná»i khi gá»­i tin nháº¯n.", 3500);
    if (el.sendChatBtn) el.sendChatBtn.disabled = false;
  } finally {
    isSendingGlobalChat = false;
  }
}

/**
 * Äáº¿m ngÆ°á»£c cooldown 8 giÃ¢y sau khi gá»­i tin
 */
function startChatCooldown(seconds) {
  chatCooldownSeconds = seconds;
  if (chatCooldownTimer) clearInterval(chatCooldownTimer);

  const updateBtnText = () => {
    if (el.sendChatBtn) {
      if (chatCooldownSeconds > 0) {
        el.sendChatBtn.disabled = true;
        el.sendChatBtn.textContent = `Gá»­i (${chatCooldownSeconds}s)`;
      } else {
        el.sendChatBtn.disabled = false;
        el.sendChatBtn.textContent = "Gá»­i ð";
      }
    }
  };

  updateBtnText();
  chatCooldownTimer = setInterval(() => {
    chatCooldownSeconds--;
    if (chatCooldownSeconds <= 0) {
      clearInterval(chatCooldownTimer);
      chatCooldownTimer = null;
      chatCooldownSeconds = 0;
    }
    updateBtnText();
  }, 1000);
}

/**
 * XÃ³a tin nháº¯n cá»§a chÃ­nh mÃ¬nh
 */
async function deleteMyGlobalChat(chatId, element) {
  if (isMaintenanceActive || isApiInBackoff() || !supabase) return;
  const ok = confirm("Báº¡n cÃ³ muá»n xÃ³a lá»i nháº¯n nÃ y cá»§a mÃ¬nh khÃ´ng?");
  if (!ok) return;

  try {
    const { data, error } = await supabase.rpc("delete_my_global_chat", {
      p_chat_id: chatId,
      p_device_id: myDeviceId
    });

    if (error || !data || !data.success) {
      return toast(data?.error || error?.message || "KhÃ´ng thá» xÃ³a tin nháº¯n.", 3000);
    }

    if (element) {
      element.style.transition = "opacity 0.25s, transform 0.25s";
      element.style.opacity = "0";
      element.style.transform = "scale(0.95)";
      setTimeout(() => element.remove(), 250);
    }

    chatMemoryCache = chatMemoryCache.filter(m => m.id !== chatId);
    toast("ÄÃ£ xÃ³a tin nháº¯n cá»§a báº¡n.", 2500);
  } catch (err) {
    console.error("[Delete My Chat Error]", err);
    toast("Lá»i khi xÃ³a tin nháº¯n.", 3000);
  }
}

/**
 * BÃ¡o cÃ¡o tin nháº¯n cá»§a ngÆ°á»i khÃ¡c
 */
async function reportGlobalChat(chatId, element) {
  if (isMaintenanceActive || isApiInBackoff() || !supabase) return;
  const reportedSet = getReportedChatsSet();
  if (reportedSet.has(chatId)) {
    return toast("Báº¡n ÄÃ£ bÃ¡o cÃ¡o tin nháº¯n nÃ y rá»i.", 2500);
  }

  const ok = confirm("BÃ¡o cÃ¡o tin nháº¯n nÃ y vÃ¬ vi pháº¡m tiÃªu chuáº©n cá»ng Äá»ng biá»n cáº£?");
  if (!ok) return;

  try {
    const { data, error } = await supabase.rpc("report_global_chat", {
      p_chat_id: chatId,
      p_device_id: myDeviceId
    });

    if (error || !data || !data.success) {
      return toast(data?.error || error?.message || "Gá»­i bÃ¡o cÃ¡o tháº¥t báº¡i.", 3000);
    }

    reportedSet.add(chatId);
    saveReportedChatsSet(reportedSet);

    if (data.deleted) {
      if (element) {
        element.style.transition = "opacity 0.25s, transform 0.25s";
        element.style.opacity = "0";
        element.style.transform = "scale(0.95)";
        setTimeout(() => element.remove(), 250);
      }
      chatMemoryCache = chatMemoryCache.filter(m => m.id !== chatId);
      toast(data.message || "Tin nháº¯n ÄÃ£ bá» gá»¡ bá» do nháº­n nhiá»u bÃ¡o cÃ¡o.", 3500);
    } else {
      toast("ÄÃ£ gá»­i bÃ¡o cÃ¡o. Cáº£m Æ¡n báº¡n ÄÃ£ giá»¯ gÃ¬n biá»n cáº£ vÄn minh!", 3000);
    }
  } catch (err) {
    console.error("[Report Chat Error]", err);
    toast("Lá»i khi gá»­i bÃ¡o cÃ¡o.", 3000);
  }
}

function getReportedChatsSet() {
  try {
    const raw = localStorage.getItem("ttc_reported_chat_ids");
    if (!raw) return new Set();
    return new Set(JSON.parse(raw));
  } catch (e) {
    return new Set();
  }
}

function saveReportedChatsSet(set) {
  try {
    const arr = Array.from(set).slice(-100);
    localStorage.setItem("ttc_reported_chat_ids", JSON.stringify(arr));
  } catch (e) {}
}

// Gáº¯n sá»± kiá»n cho Chat Tá»ng
if (el.globalChatBtn) {
  el.globalChatBtn.addEventListener("click", openGlobalChat);
}
if (el.closeGlobalChatBtn) {
  el.closeGlobalChatBtn.addEventListener("click", closeGlobalChat);
}
if (el.globalChatOverlay) {
  el.globalChatOverlay.addEventListener("mousedown", (e) => {
    if (e.target === el.globalChatOverlay) closeGlobalChat();
  });
}
if (el.chatMessageInput && el.chatCharCounter) {
  const syncChatInputLayout = () => {
    if (!el.chatMessageInput.value) {
      el.chatMessageInput.style.height = "";
    } else {
      el.chatMessageInput.style.height = "0px";
      const nextHeight = Math.min(el.chatMessageInput.scrollHeight, 76);
      el.chatMessageInput.style.height = nextHeight + "px";
    }
    const len = el.chatMessageInput.value.length;
    el.chatCharCounter.textContent = `${len}/300`;
    el.chatCharCounter.classList.toggle("warn", len >= 280);
  };
  el.chatMessageInput.addEventListener("input", syncChatInputLayout);
  el.chatMessageInput.addEventListener("keyup", syncChatInputLayout);
  el.chatMessageInput.addEventListener("cut", () => requestAnimationFrame(syncChatInputLayout));
  el.chatMessageInput.addEventListener("paste", () => requestAnimationFrame(syncChatInputLayout));
  el.chatMessageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendGlobalChatMessage();
    }
  });
}
if (el.globalChatForm) {
  el.globalChatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    sendGlobalChatMessage();
  });
}
if (el.sendChatBtn) {
  el.sendChatBtn.addEventListener("click", (e) => {
    e.preventDefault();
    sendGlobalChatMessage();
  });
}

// Kiá»m tra 1 láº§n duy nháº¥t sau khi vÃ o trang xem cÃ³ tin nháº¯n Chat má»i chÆ°a Äá»c khÃ´ng
setTimeout(() => {
  if (!document.hidden && !isMaintenanceActive) {
    checkUnreadChatOnce();
  }
}, 2600);

