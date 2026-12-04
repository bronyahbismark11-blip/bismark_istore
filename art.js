(() => {
  let uid = 0;
  function nextId(prefix) {
    uid += 1;
    return `${prefix}-${uid}`;
  }

  function renderHeroIphone(accent = "#c4a78b") {
    const g1 = nextId("hi1");
    const g2 = nextId("hi2");
    return `
      <svg viewBox="0 0 380 340" width="380" height="340" aria-hidden="true">
        <defs>
          <radialGradient id="${g1}" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stop-color="${accent}" stop-opacity="0.45"/>
            <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
          </radialGradient>
          <linearGradient id="${g2}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#2c3e50"/>
            <stop offset="45%" stop-color="#141824"/>
            <stop offset="100%" stop-color="${accent}"/>
          </linearGradient>
        </defs>
        <circle cx="190" cy="170" r="155" fill="url(#${g1})"/>
        <!-- Back phone angled -->
        <g transform="translate(88, 34) rotate(-8 95 135)">
          <rect x="0" y="0" width="150" height="274" rx="28" fill="#1b1b1f" stroke="${accent}" stroke-width="4"/>
          <rect x="10" y="10" width="130" height="254" rx="22" fill="#232328"/>
          <rect x="18" y="18" width="58" height="58" rx="15" fill="#141418" stroke="${accent}" stroke-width="1.5"/>
          <circle cx="35" cy="35" r="10" fill="#09090b" stroke="#4f4f58" stroke-width="2"/>
          <circle cx="35" cy="59" r="10" fill="#09090b" stroke="#4f4f58" stroke-width="2"/>
          <circle cx="59" cy="47" r="10" fill="#09090b" stroke="#4f4f58" stroke-width="2"/>
          <circle cx="59" cy="28" r="4" fill="#fde68a"/>
        </g>
        <!-- Front Display Phone -->
        <g transform="translate(154, 24) rotate(5 80 140)">
          <rect x="0" y="0" width="156" height="292" rx="30" fill="#0c0c0f" stroke="${accent}" stroke-width="4.5"/>
          <rect x="8" y="8" width="140" height="276" rx="24" fill="url(#${g2})"/>
          <path d="M12 200 C50 130, 110 230, 146 155 L146 274 C146 280, 140 284, 134 284 L20 284 C14 284, 10 280, 10 274 Z" fill="${accent}" opacity="0.28"/>
          <rect x="53" y="16" width="50" height="14" rx="7" fill="#050507"/>
          <circle cx="91" cy="23" r="3" fill="#1d4ed8" opacity="0.8"/>
          <text x="78" y="88" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="32" font-weight="700" opacity="0.95">9:41</text>
          <text x="78" y="106" text-anchor="middle" fill="#e5e7eb" font-family="Inter, sans-serif" font-size="10" font-weight="500" opacity="0.8">Apple Intelligence</text>
          <rect x="52" y="272" width="52" height="4" rx="2" fill="#ffffff" opacity="0.65"/>
        </g>
      </svg>
    `;
  }

  function renderMacSvg(accent = "#2c2c30", large = false) {
    const g1 = nextId("mc");
    const w = large ? 420 : 240;
    const h = large ? 300 : 170;
    return `
      <svg viewBox="0 0 360 240" width="${w}" height="${h}" aria-hidden="true">
        <defs>
          <linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="50%" stop-color="#0071e3"/>
            <stop offset="100%" stop-color="#9333ea"/>
          </linearGradient>
        </defs>
        <ellipse cx="180" cy="212" rx="145" ry="12" fill="#000000" opacity="0.12"/>
        <!-- Lid -->
        <rect x="44" y="24" width="272" height="168" rx="14" fill="#111114" stroke="${accent}" stroke-width="4"/>
        <rect x="54" y="34" width="252" height="146" rx="7" fill="url(#${g1})"/>
        <!-- Abstract wallpaper wave -->
        <path d="M54 140 Q135 90, 210 135 T306 105 L306 180 L54 180 Z" fill="#ffffff" opacity="0.14"/>
        <!-- Notch -->
        <rect x="160" y="34" width="40" height="8" rx="4" fill="#111114"/>
        <!-- Base -->
        <path d="M20 192 L340 192 L328 206 C324 210, 318 212, 310 212 L50 212 C42 212, 36 210, 32 206 Z" fill="${accent}"/>
        <rect x="148" y="192" width="64" height="5" rx="2.5" fill="#000000" opacity="0.25"/>
      </svg>
    `;
  }

  function renderIpadSvg(accent = "#d4d4d8", large = false) {
    const g1 = nextId("ipd");
    const w = large ? 380 : 220;
    const h = large ? 300 : 170;
    return `
      <svg viewBox="0 0 340 260" width="${w}" height="${h}" aria-hidden="true">
        <defs>
          <linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0ea5e9"/>
            <stop offset="55%" stop-color="#6366f1"/>
            <stop offset="100%" stop-color="#ec4899"/>
          </linearGradient>
        </defs>
        <ellipse cx="165" cy="236" rx="122" ry="10" fill="#000000" opacity="0.1"/>
        <!-- iPad Frame -->
        <rect x="38" y="24" width="238" height="190" rx="18" fill="#141418" stroke="${accent}" stroke-width="5"/>
        <rect x="49" y="35" width="216" height="168" rx="11" fill="url(#${g1})"/>
        <circle cx="157" cy="29.5" r="2.2" fill="#3f3f46"/>
        <path d="M50 155 C110 100, 175 185, 265 110 L265 203 L50 203 Z" fill="#ffffff" opacity="0.18"/>
        <!-- Apple Pencil Pro -->
        <g transform="translate(294, 42) rotate(8)">
          <rect x="0" y="0" width="12" height="156" rx="6" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5"/>
          <polygon points="0,152 12,152 6,168" fill="#e4e4e7"/>
          <rect x="3" y="10" width="6" height="22" rx="3" fill="#0071e3" opacity="0.25"/>
        </g>
      </svg>
    `;
  }

  function renderPhoneSvg(accent = "#3b82f6") {
    const g1 = nextId("ph");
    return `
      <svg viewBox="0 0 180 200" width="150" height="165" aria-hidden="true">
        <defs>
          <linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#18181b"/>
            <stop offset="55%" stop-color="#1e293b"/>
            <stop offset="100%" stop-color="${accent}"/>
          </linearGradient>
        </defs>
        <ellipse cx="90" cy="186" rx="48" ry="6" fill="#000" opacity="0.12"/>
        <rect x="44" y="14" width="92" height="166" rx="20" fill="#111114" stroke="${accent}" stroke-width="4"/>
        <rect x="50" y="20" width="80" height="154" rx="15" fill="url(#${g1})"/>
        <rect x="74" y="25" width="32" height="9" rx="4.5" fill="#09090b"/>
        <circle cx="90" cy="96" r="24" fill="${accent}" opacity="0.35"/>
        <rect x="72" y="164" width="36" height="3" rx="1.5" fill="#fff" opacity="0.7"/>
      </svg>
    `;
  }

  function renderImacSvg(accent = "#38bdf8") {
    const g1 = nextId("imc");
    return `
      <svg viewBox="0 0 240 200" width="190" height="160" aria-hidden="true">
        <defs>
          <linearGradient id="${g1}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="100%" stop-color="${accent}"/>
          </linearGradient>
        </defs>
        <rect x="86" y="150" width="68" height="30" rx="2" fill="${accent}" opacity="0.75"/>
        <rect x="66" y="178" width="108" height="7" rx="3.5" fill="${accent}"/>
        <rect x="26" y="16" width="188" height="136" rx="10" fill="#f4f4f5" stroke="${accent}" stroke-width="3"/>
        <rect x="34" y="24" width="172" height="100" rx="4" fill="url(#${g1})"/>
        <rect x="34" y="124" width="172" height="22" fill="${accent}" opacity="0.35"/>
      </svg>
    `;
  }

  function renderWatchSvg(accent = "#f97316") {
    return `
      <svg viewBox="0 0 180 200" width="150" height="165" aria-hidden="true">
        <ellipse cx="90" cy="186" rx="38" ry="6" fill="#000" opacity="0.12"/>
        <!-- Band -->
        <rect x="64" y="14" width="52" height="164" rx="14" fill="${accent}" opacity="0.88"/>
        <!-- Watch Case -->
        <rect x="48" y="50" width="84" height="94" rx="24" fill="#27272a" stroke="#a1a1aa" stroke-width="3"/>
        <!-- Digital Crown -->
        <rect x="132" y="72" width="7" height="18" rx="3" fill="#71717a"/>
        <!-- Screen -->
        <rect x="55" y="57" width="70" height="80" rx="18" fill="#09090b"/>
        <circle cx="90" cy="97" r="24" fill="none" stroke="${accent}" stroke-width="4" stroke-dasharray="110 40"/>
        <text x="90" y="102" text-anchor="middle" fill="#fff" font-family="Inter, sans-serif" font-size="14" font-weight="700">10:09</text>
      </svg>
    `;
  }

  function renderAirpodsSvg(accent = "#e4e4e7") {
    return `
      <svg viewBox="0 0 200 180" width="165" height="150" aria-hidden="true">
        <ellipse cx="100" cy="160" rx="58" ry="8" fill="#000" opacity="0.1"/>
        <!-- Case Body -->
        <rect x="44" y="56" width="112" height="94" rx="28" fill="#ffffff" stroke="#d4d4d8" stroke-width="2.5"/>
        <!-- Open Lid -->
        <path d="M44 64 C44 34, 156 34, 156 64 Z" fill="#f4f4f5" stroke="#d4d4d8" stroke-width="2"/>
        <!-- Left & Right Pods -->
        <rect x="70" y="42" width="22" height="36" rx="11" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5"/>
        <rect x="76" y="70" width="8" height="24" rx="4" fill="#fafafa" stroke="#d4d4d8" stroke-width="1.2"/>
        <rect x="108" y="42" width="22" height="36" rx="11" fill="#ffffff" stroke="#d4d4d8" stroke-width="1.5"/>
        <rect x="116" y="70" width="8" height="24" rx="4" fill="#fafafa" stroke="#d4d4d8" stroke-width="1.2"/>
        <!-- LED -->
        <circle cx="100" cy="108" r="3.5" fill="#22c55e"/>
        <circle cx="100" cy="108" r="8" fill="${accent}" opacity="0.18"/>
      </svg>
    `;
  }

  function renderAccessorySvg(accent = "#71717a") {
    return `
      <svg viewBox="0 0 200 180" width="165" height="150" aria-hidden="true">
        <ellipse cx="100" cy="158" rx="54" ry="8" fill="#000" opacity="0.1"/>
        <!-- MagSafe Puck -->
        <circle cx="84" cy="96" r="44" fill="#ffffff" stroke="${accent}" stroke-width="4"/>
        <circle cx="84" cy="96" r="24" fill="none" stroke="#0071e3" stroke-width="3" opacity="0.7"/>
        <rect x="81" y="138" width="6" height="20" rx="3" fill="#d4d4d8"/>
        <!-- 20W Adapter -->
        <rect x="126" y="54" width="48" height="58" rx="12" fill="#ffffff" stroke="#d4d4d8" stroke-width="2.5"/>
        <rect x="142" y="112" width="16" height="8" rx="3" fill="#a1a1aa"/>
      </svg>
    `;
  }

  function renderWatchAirpodsBento() {
    return `
      <svg viewBox="0 0 380 210" width="360" height="200" aria-hidden="true">
        <g transform="translate(36, 6)">
          ${renderWatchSvg("#f97316").replace(/<svg[^>]*>|<\/svg>/g, "")}
        </g>
        <g transform="translate(182, 20)">
          ${renderAirpodsSvg("#38bdf8").replace(/<svg[^>]*>|<\/svg>/g, "")}
        </g>
      </svg>
    `;
  }

  window.StudioArt = {
    renderHeroOrBento(key) {
      switch (key) {
        case "hero-iphone":
          return renderHeroIphone("#c5a486");
        case "hero-mac":
          return renderMacSvg("#27272a", true);
        case "hero-ipad":
          return renderIpadSvg("#d4d4d8", true);
        case "bento-watch-airpods":
          return renderWatchAirpodsBento();
        case "bento-mac":
          return renderMacSvg("#3f3f46", false);
        default:
          return renderPhoneSvg("#0071e3");
      }
    },
    renderProduct(category, accent, id = "") {
      if (id.includes("imac")) return renderImacSvg(accent);
      switch (category) {
        case "iphone":
          return renderPhoneSvg(accent);
        case "mac":
          return renderMacSvg(accent, false);
        case "ipad":
          return renderIpadSvg(accent, false);
        case "watch":
          return renderWatchSvg(accent);
        case "airpods":
          return renderAirpodsSvg(accent);
        case "accessories":
          return renderAccessorySvg(accent);
        default:
          return renderPhoneSvg(accent);
      }
    }
  };
})();

