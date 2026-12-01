export function escapeXml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function truncate(str, max) {
  const s = String(str ?? "").trim();
  if (s.length <= max) return s;
  return `${s.slice(0, Math.max(1, max - 1)).trimEnd()}…`;
}

function getTheme(mode, config) {
  const isDark = mode === "dark";
  const accent = isDark
    ? config.accentColor?.dark || "#FF8C42"
    : config.accentColor?.light || "#E06324";

  return isDark
    ? {
        mode: "dark",
        canvas: "#0D1117",
        card: "#161B22",
        cardAlt: "#1C2128",
        border: "#30363D",
        borderSoft: "#262C36",
        ink: "#F0F6FC",
        inkMuted: "#8B949E",
        inkSubtle: "#6E7681",
        accent,
        accentSoft: "rgba(255, 140, 66, 0.14)",
        accentBorder: "rgba(255, 140, 66, 0.38)",
        emerald: "#3FB950",
        emeraldSoft: "rgba(63, 185, 80, 0.14)",
        dotGrid: "#262C36",
        track: "#21262D",
        contrib: ["#161B22", "#0E4429", "#006D32", "#26A641", "#39D353"],
        tiers: {
          MYTHIC: { bg: "rgba(57, 211, 83, 0.14)", fg: "#3FB950", border: "rgba(63, 185, 80, 0.4)" },
          GOLD: { bg: "rgba(245, 158, 11, 0.15)", fg: "#FBBF24", border: "rgba(251, 191, 36, 0.4)" },
          SILVER: { bg: "rgba(148, 163, 184, 0.15)", fg: "#CBD5E1", border: "rgba(203, 213, 225, 0.35)" },
          BRONZE: { bg: "rgba(255, 140, 66, 0.15)", fg: "#FF9D5C", border: "rgba(255, 157, 92, 0.4)" },
          STARTER: { bg: "rgba(139, 148, 158, 0.12)", fg: "#8B949E", border: "rgba(139, 148, 158, 0.3)" },
        },
      }
    : {
        mode: "light",
        canvas: "#FFFFFF",
        card: "#F6F8FA",
        cardAlt: "#FFFFFF",
        border: "#D0D7DE",
        borderSoft: "#E5E9F0",
        ink: "#1F2328",
        inkMuted: "#59636E",
        inkSubtle: "#818B98",
        accent,
        accentSoft: "rgba(224, 99, 36, 0.10)",
        accentBorder: "rgba(224, 99, 36, 0.35)",
        emerald: "#1A7F37",
        emeraldSoft: "rgba(26, 127, 55, 0.10)",
        dotGrid: "#DCE2E8",
        track: "#EAECEF",
        contrib: ["#EBEDF0", "#9BE9A8", "#40C463", "#30A14E", "#216E39"],
        tiers: {
          MYTHIC: { bg: "rgba(26, 127, 55, 0.10)", fg: "#1A7F37", border: "rgba(26, 127, 55, 0.32)" },
          GOLD: { bg: "rgba(191, 135, 0, 0.12)", fg: "#9A6700", border: "rgba(191, 135, 0, 0.35)" },
          SILVER: { bg: "rgba(89, 99, 110, 0.10)", fg: "#475569", border: "rgba(100, 116, 139, 0.32)" },
          BRONZE: { bg: "rgba(224, 99, 36, 0.11)", fg: "#C24E15", border: "rgba(224, 99, 36, 0.34)" },
          STARTER: { bg: "rgba(130, 140, 150, 0.10)", fg: "#59636E", border: "rgba(130, 140, 150, 0.25)" },
        },
      };
}

const FONT_SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif";
const FONT_MONO = "'Consolas', 'SFMono-Regular', Menlo, Monaco, monospace";

function renderIcon(name, color, x, y) {
  const icons = {
    layers: `<g transform="translate(${x},${y})" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="10 2 2 6 10 10 18 6 10 2"/><polyline points="2 10 10 14 18 10"/><polyline points="2 14 10 18 18 14"/></g>`,
    code: `<g transform="translate(${x},${y})" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 6 2 10 7 14"/><polyline points="13 6 18 10 13 14"/><line x1="11" y1="4" x2="9" y2="16"/></g>`,
    flame: `<g transform="translate(${x},${y})" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 2c.3 2.5-1.5 4.2-3 5.5C6.2 8.7 5 10.1 5 12.2A5 5 0 0 0 15 12c0-2.5-1.4-4.5-2.6-5.9-.3 1.4-1.2 2.2-2.2 2.5.4-1.7.7-4 .3-6.6Z"/></g>`,
    bolt: `<g transform="translate(${x},${y})" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 2 4 11 10 11 9 18 16 9 10 9 11 2"/></g>`,
    shield: `<g transform="translate(${x},${y})" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2l7 3v5c0 4.2-3 7.5-7 8.5-4-1-7-4.3-7-8.5V5l7-3z"/><polyline points="7.5 10 9.5 12 13 8"/></g>`,
    moon: `<g transform="translate(${x},${y})" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 11.5A6.5 6.5 0 0 1 8.5 3.5 6.5 6.5 0 1 0 16.5 11.5z"/></g>`,
    sun: `<g transform="translate(${x},${y})" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="3.5"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="10" y1="16" x2="10" y2="18"/><line x1="2" y1="10" x2="4" y2="10"/><line x1="16" y1="10" x2="18" y2="10"/><line x1="4.4" y1="4.4" x2="5.8" y2="5.8"/><line x1="14.2" y1="14.2" x2="15.6" y2="15.6"/><line x1="15.6" y1="4.4" x2="14.2" y2="5.8"/><line x1="5.8" y1="14.2" x2="4.4" y2="15.6"/></g>`,
    spark: `<g transform="translate(${x},${y})" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2l1.8 5.2L17 9l-5.2 1.8L10 16l-1.8-5.2L3 9l5.2-1.8L10 2z"/></g>`,
  };
  return icons[name] || icons.spark;
}

export function renderHeroSvg(data, config, mode = "dark") {
  const t = getTheme(mode, config);
  const topLangs = data.languages.slice(0, 5);
  const catName = escapeXml(config.companions?.catName || "Mochi");

  let pillX = 32;
  const langPills = topLangs
    .map((lang) => {
      const label = escapeXml(lang.name);
      const w = Math.max(66, label.length * 7.2 + 30);
      if (pillX + w > 520) return "";
      const svg = `
        <g transform="translate(${pillX}, 178)">
          <rect width="${w}" height="26" rx="13" fill="${t.cardAlt}" stroke="${t.border}" stroke-width="1"/>
          <circle cx="14" cy="13" r="4" fill="${lang.color}"/>
          <text x="24" y="17" font-family="${FONT_SANS}" font-size="11.5" font-weight="600" fill="${t.ink}">${label}</text>
        </g>`;
      pillX += w + 8;
      return svg;
    })
    .join("");

  const statusRaw = truncate(`Active on ${data.latestRepoShort} · ${data.latestPushRelative}`, 38);
  const statusText = escapeXml(statusRaw);
  const statusPillW = Math.max(188, Math.round(statusRaw.length * 6.7 + 40));

  // Wrap bio cleanly onto max 2 lines in strict word order
  const bioWords = String(data.bio || "").trim().split(/\s+/);
  let bioLine1 = "";
  let bioLine2 = "";
  let onSecondLine = false;
  for (const word of bioWords) {
    if (!onSecondLine && (bioLine1 + " " + word).trim().length <= 54) {
      bioLine1 = (bioLine1 + " " + word).trim();
    } else {
      onSecondLine = true;
      if ((bioLine2 + " " + word).trim().length <= 54) {
        bioLine2 = (bioLine2 + " " + word).trim();
      }
    }
  }

  const displayName = escapeXml(data.displayName);
  const roleLine = escapeXml(`${data.role} · ${data.location}`);
  const pandaName = escapeXml(config.companions?.pandaName || "Boba");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 242" width="840" height="242" role="img" aria-label="${displayName} GitHub Profile Header">
  <defs>
    <pattern id="hero-dots-${mode}" width="18" height="18" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="${t.dotGrid}" opacity="0.7"/>
    </pattern>
    <linearGradient id="hero-accent-${mode}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${t.accent}"/>
      <stop offset="100%" stop-color="${mode === "dark" ? "#FFB478" : "#F59E0B"}"/>
    </linearGradient>
    <style>
      @keyframes pulseDot { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: 0.45; transform: scale(1.35); } }
      @keyframes floatSteam { 0% { opacity: 0; transform: translateY(3px); } 45% { opacity: 0.75; } 100% { opacity: 0; transform: translateY(-7px); } }
      .pulse-dot { transform-box: fill-box; transform-origin: center; animation: pulseDot 2.4s ease-in-out infinite; }
      .steam-1 { animation: floatSteam 2.4s ease-in-out infinite; }
      .steam-2 { animation: floatSteam 2.4s ease-in-out 1.1s infinite; }
    </style>
  </defs>

  <!-- Outer Card -->
  <rect x="1" y="1" width="838" height="240" rx="14" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
  <rect x="2" y="2" width="836" height="238" rx="13" fill="url(#hero-dots-${mode})" opacity="0.55"/>
  <!-- Top Accent Hairline -->
  <rect x="32" y="1" width="140" height="3" rx="1.5" fill="url(#hero-accent-${mode})"/>

  <!-- Status Pill -->
  <g transform="translate(32, 24)">
    <rect width="${statusPillW}" height="26" rx="13" fill="${t.emeraldSoft}" stroke="${t.emerald}" stroke-opacity="0.35" stroke-width="1"/>
    <circle class="pulse-dot" cx="15" cy="13" r="4" fill="${t.emerald}"/>
    <text x="27" y="17" font-family="${FONT_MONO}" font-size="11" font-weight="600" fill="${t.emerald}">${statusText}</text>
  </g>

  <!-- Identity Typography -->
  <text x="32" y="88" font-family="${FONT_SANS}" font-size="31" font-weight="800" letter-spacing="-0.6" fill="${t.ink}">${displayName}</text>
  <g transform="translate(32, 102)">
    <text x="0" y="13" font-family="${FONT_SANS}" font-size="14" font-weight="600" fill="${t.accent}">${roleLine}</text>
    <text x="0" y="34" font-family="${FONT_SANS}" font-size="13" fill="${t.inkMuted}">${escapeXml(bioLine1)}</text>
    ${bioLine2 ? `<text x="0" y="51" font-family="${FONT_SANS}" font-size="13" fill="${t.inkMuted}">${escapeXml(bioLine2)}</text>` : ""}
  </g>

  <!-- Dynamic Top Language Pills -->
  <g transform="translate(0, 6)">
    ${langPills}
  </g>

  <!-- Right Studio Terminal + Peeking Mochi Cat -->
  <g transform="translate(546, 42)">
    <!-- Terminal Shadow & Frame -->
    <rect x="0" y="28" width="262" height="148" rx="12" fill="${t.cardAlt}" stroke="${t.border}" stroke-width="1.2"/>
    <!-- Terminal Header -->
    <path d="M1 40 Q1 29 12 29 L250 29 Q261 29 261 40 L261 54 L1 54 Z" fill="${t.track}"/>
    <circle cx="16" cy="41.5" r="4" fill="#FF5F56"/>
    <circle cx="30" cy="41.5" r="4" fill="#FFBD2E"/>
    <circle cx="44" cy="41.5" r="4" fill="#27C93F"/>
    <text x="131" y="45" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" fill="${t.inkMuted}">~/denisptra.ts</text>

    <!-- Peeking Mochi Cat sitting on top of the terminal -->
    <g transform="translate(166, -12)">
      <!-- Swishing Tail behind -->
      <path d="M62 40 Q82 28 76 12" fill="none" stroke="#E07234" stroke-width="6.5" stroke-linecap="round">
        <animateTransform attributeName="transform" type="rotate" values="0 62 40; 12 62 40; -6 62 40; 0 62 40" dur="2.2s" repeatCount="indefinite"/>
      </path>
      <!-- Body peek -->
      <ellipse cx="38" cy="38" rx="24" ry="12" fill="#FF9D5C" stroke="#5A3018" stroke-width="2"/>
      <!-- Ears -->
      <path d="M18 22 L15 5 L29 15 Z" fill="#FF9D5C" stroke="#5A3018" stroke-width="2" stroke-linejoin="round"/>
      <path d="M58 22 L61 5 L47 15 Z" fill="#FF9D5C" stroke="#5A3018" stroke-width="2" stroke-linejoin="round">
        <animateTransform attributeName="transform" type="rotate" values="0 53 15; 8 53 15; 0 53 15" keyTimes="0;0.15;0.3" dur="4s" repeatCount="indefinite"/>
      </path>
      <path d="M19.5 19 L18 9.5 L26 15.5 Z" fill="#FFC4A8"/>
      <path d="M56.5 19 L58 9.5 L50 15.5 Z" fill="#FFC4A8"/>
      <!-- Head -->
      <ellipse cx="38" cy="24" rx="22" ry="17" fill="#FF9D5C" stroke="#5A3018" stroke-width="2"/>
      <!-- Forehead stripes -->
      <path d="M35 8 L35 14 M38 7 L38 15 M41 8 L41 14" stroke="#C85D22" stroke-width="1.8" stroke-linecap="round"/>
      <!-- Rosy Cheeks -->
      <ellipse cx="23" cy="28" rx="4" ry="2.5" fill="#FF9494" opacity="0.65"/>
      <ellipse cx="53" cy="28" rx="4" ry="2.5" fill="#FF9494" opacity="0.65"/>
      <!-- Eyes with blink -->
      <g>
        <animate attributeName="opacity" values="1;1;0;1;1" keyTimes="0;0.88;0.92;0.96;1" dur="4.2s" repeatCount="indefinite"/>
        <circle cx="29" cy="23" r="2.7" fill="#231F20"/>
        <circle cx="47" cy="23" r="2.7" fill="#231F20"/>
        <circle cx="29.8" cy="22" r="0.9" fill="#FFFFFF"/>
        <circle cx="47.8" cy="22" r="0.9" fill="#FFFFFF"/>
      </g>
      <!-- Nose & ":3" Mouth -->
      <polygon points="36.5,27 39.5,27 38,29.2" fill="#D95E5E"/>
      <path d="M38 29.2 Q36 32 33.5 31 M38 29.2 Q40 32 42.5 31" fill="none" stroke="#5A3018" stroke-width="1.6" stroke-linecap="round"/>
      <!-- Little Paws gripping the top bezel -->
      <g>
        <ellipse cx="22" cy="40" rx="6.5" ry="4.5" fill="#FFE6D4" stroke="#5A3018" stroke-width="1.8"/>
        <ellipse cx="54" cy="40" rx="6.5" ry="4.5" fill="#FFE6D4" stroke="#5A3018" stroke-width="1.8">
          <animateTransform attributeName="transform" type="translate" values="0,0; 0,-3; 0,0; 0,0" keyTimes="0;0.15;0.3;1" dur="3s" repeatCount="indefinite"/>
        </ellipse>
      </g>
    </g>

    <!-- Terminal Code Lines -->
    <g font-family="${FONT_MONO}" font-size="11.5">
      <text x="16" y="76" fill="${t.inkMuted}"><tspan fill="${t.accent}">const</tspan> <tspan fill="${t.ink}">dev</tspan> = {</text>
      <text x="28" y="96" fill="${t.inkMuted}">repos: <tspan fill="${t.emerald}">${data.publicRepos}</tspan>,</text>
      <text x="28" y="116" fill="${t.inkMuted}">top: <tspan fill="${t.ink}">"${escapeXml(truncate(data.languages[0]?.name || "TypeScript", 14))}"</tspan>,</text>
      <text x="28" y="136" fill="${t.inkMuted}">crew: <tspan fill="${t.accent}">"${catName} &amp; ${pandaName}"</tspan>,</text>
      <text x="16" y="156" fill="${t.inkMuted}">};</text>
    </g>

    <!-- Tiny Coffee Mug with Soft Steam -->
    <g transform="translate(216, 134)">
      <path class="steam-1" d="M8 -1 Q6 -5 9 -9" fill="none" stroke="${t.inkMuted}" stroke-width="1.3" stroke-linecap="round"/>
      <path class="steam-2" d="M14 -1 Q16 -5 13 -9" fill="none" stroke="${t.inkMuted}" stroke-width="1.3" stroke-linecap="round"/>
      <rect x="2" y="4" width="18" height="17" rx="4" fill="${t.accent}" opacity="0.92"/>
      <path d="M20 7 Q26 7 26 12 Q26 17 20 17" fill="none" stroke="${t.accent}" stroke-width="2.2"/>
      <rect x="5" y="6" width="12" height="3" rx="1.5" fill="#5A3018"/>
    </g>
  </g>
</svg>`;
}

export function renderPlaygroundSvg(data, config, mode = "dark") {
  const t = getTheme(mode, config);
  const catName = escapeXml(config.companions?.catName || "Mochi");
  const pandaName = escapeXml(config.companions?.pandaName || "Boba");

  // Render 34x7 contribution turf tiles spanning the entire playground stage
  const weeks = (data.recentWeeks || []).slice(-34);
  const maxCount = Math.max(
    1,
    ...weeks.flatMap((w) => (w.contributionDays || []).map((d) => d.contributionCount || 0))
  );

  let gridCells = "";
  const gridStartX = 36;
  const gridStartY = 68;
  const cellSize = 10;
  const cellGap = 5;

  weeks.forEach((week, wi) => {
    (week.contributionDays || []).forEach((day, di) => {
      const cnt = day.contributionCount || 0;
      let level = 0;
      if (cnt > 0) {
        const ratio = cnt / maxCount;
        level = ratio > 0.72 ? 4 : ratio > 0.45 ? 3 : ratio > 0.2 ? 2 : 1;
      }
      const x = gridStartX + wi * (cellSize + cellGap);
      const y = gridStartY + di * (cellSize + cellGap);
      const fill = t.contrib[level];
      gridCells += `<rect x="${x}" y="${y}" width="${cellSize}" height="${cellSize}" rx="2.5" fill="${fill}" opacity="${level === 0 ? 0.45 : 0.88}"/>`;
    });
  });

  // Live ticker info on the right panel of playground
  const top3 = data.languages.slice(0, 3);
  const tickerRows = top3
    .map((lang, i) => {
      const y = 96 + i * 34;
      const barW = Math.max(10, Math.round((lang.percent / 100) * 202));
      return `
        <g transform="translate(592, ${y})">
          <circle cx="6" cy="8" r="4" fill="${lang.color}"/>
          <text x="16" y="12" font-family="${FONT_SANS}" font-size="11.5" font-weight="600" fill="${t.ink}">${escapeXml(truncate(lang.name, 14))}</text>
          <text x="202" y="12" text-anchor="end" font-family="${FONT_MONO}" font-size="11" fill="${t.inkMuted}">${lang.percent.toFixed(1)}%</text>
          <rect x="0" y="19" width="202" height="5" rx="2.5" fill="${t.track}"/>
          <rect x="0" y="19" width="${barW}" height="5" rx="2.5" fill="${lang.color}"/>
        </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 250" width="840" height="250" role="img" aria-label="${catName} the Cat and ${pandaName} the Panda Playground">
  <defs>
    <linearGradient id="stage-floor-${mode}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${t.cardAlt}" stop-opacity="0"/>
      <stop offset="100%" stop-color="${t.accent}" stop-opacity="0.07"/>
    </linearGradient>
    <style>
      @keyframes floatHeart {
        0%, 100% { opacity: 0; transform: translateY(6px) scale(0.7); }
        25%, 65% { opacity: 1; transform: translateY(-6px) scale(1); }
        85% { opacity: 0; transform: translateY(-14px) scale(0.85); }
      }
      @keyframes twinkle {
        0%, 100% { opacity: 0.25; transform: scale(0.8); }
        50% { opacity: 1; transform: scale(1.15); }
      }
      .heart-pop { transform-box: fill-box; transform-origin: center; animation: floatHeart 3.8s ease-in-out infinite; }
      .heart-pop-2 { transform-box: fill-box; transform-origin: center; animation: floatHeart 4.4s ease-in-out 1.6s infinite; }
      .sparkle { transform-box: fill-box; transform-origin: center; animation: twinkle 2.4s ease-in-out infinite; }
    </style>
  </defs>

  <!-- Main Card -->
  <rect x="1" y="1" width="838" height="248" rx="14" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>

  <!-- Card Header -->
  <g transform="translate(26, 22)">
    <text x="0" y="14" font-family="${FONT_SANS}" font-size="14" font-weight="700" fill="${t.ink}">${catName} &amp; ${pandaName} · Contribution Playground</text>
    <rect x="580" y="-4" width="208" height="24" rx="12" fill="${t.accentSoft}" stroke="${t.accentBorder}" stroke-width="1"/>
    <text x="684" y="12" text-anchor="middle" font-family="${FONT_MONO}" font-size="10.5" font-weight="600" fill="${t.accent}">playing on ${escapeXml(truncate(data.latestRepoShort, 16))}</text>
  </g>
  <line x1="24" y1="50" x2="816" y2="50" stroke="${t.borderSoft}" stroke-width="1"/>

  <!-- Playground Stage -->
  <rect x="20" y="58" width="542" height="172" rx="10" fill="${t.cardAlt}" stroke="${t.borderSoft}" stroke-width="1"/>
  <rect x="20" y="160" width="542" height="70" rx="10" fill="url(#stage-floor-${mode})"/>

  <!-- Real Repo Activity Turf (18 weeks) -->
  <g opacity="0.72">
    ${gridCells}
  </g>

  <!-- Ground line -->
  <line x1="36" y1="208" x2="546" y2="208" stroke="${t.border}" stroke-width="1.5" stroke-dasharray="4 4"/>

  <!-- Sparkle decorations -->
  <path class="sparkle" d="M292 84 L295 90 L301 93 L295 96 L292 102 L289 96 L283 93 L289 90 Z" fill="${t.accent}" opacity="0.8"/>

  <!-- ==================== MOCHI THE ORANGE CAT (Left -> Center Playful Pounce) ==================== -->
  <g id="mochi-cat">
    <!-- Mochi trots forward to bat the yarn, hops, and trots back -->
    <animateTransform attributeName="transform" type="translate"
      values="48,118; 138,112; 178,118; 138,116; 48,118"
      keyTimes="0; 0.35; 0.5; 0.8; 1"
      dur="5.2s" repeatCount="indefinite"/>

    <!-- Ground shadow -->
    <ellipse cx="64" cy="91" rx="34" ry="5" fill="#000000" opacity="0.14"/>

    <!-- Floating Love Heart -->
    <path class="heart-pop" d="M98 14 C98 10 92 10 92 14 C92 17 98 21 98 21 C98 21 104 17 104 14 C104 10 98 10 98 14 Z" fill="#FF6B8B"/>

    <!-- Flip container when walking back? Keep facing right playfully toward Boba! -->
    <g>
      <!-- Tail -->
      <path d="M24 62 Q4 52 8 32 Q10 22 18 24" fill="none" stroke="#E87A38" stroke-width="8" stroke-linecap="round">
        <animateTransform attributeName="transform" type="rotate" values="0 24 62; -18 24 62; 8 24 62; 0 24 62" dur="1.1s" repeatCount="indefinite"/>
      </path>

      <!-- Back Legs -->
      <rect x="34" y="68" width="10" height="21" rx="5" fill="#E07234" stroke="#5A3018" stroke-width="2">
        <animateTransform attributeName="transform" type="rotate" values="0 39 70; 20 39 70; 0 39 70; -20 39 70; 0 39 70" dur="0.65s" repeatCount="indefinite"/>
      </rect>
      <rect x="52" y="68" width="10" height="21" rx="5" fill="#FF9D5C" stroke="#5A3018" stroke-width="2">
        <animateTransform attributeName="transform" type="rotate" values="0 57 70; -20 57 70; 0 57 70; 20 57 70; 0 57 70" dur="0.65s" repeatCount="indefinite"/>
      </rect>

      <!-- Chubby Body -->
      <ellipse cx="58" cy="60" rx="33" ry="21" fill="#FF9D5C" stroke="#5A3018" stroke-width="2.2"/>
      <!-- Cream Belly -->
      <ellipse cx="62" cy="68" rx="20" ry="11" fill="#FFF0E3"/>
      <!-- Tabby Back Stripes -->
      <path d="M44 41 Q47 48 44 53 M54 39 Q57 47 54 52" fill="none" stroke="#D16428" stroke-width="2.4" stroke-linecap="round"/>

      <!-- Front Paws (batting!) -->
      <rect x="74" y="68" width="10" height="21" rx="5" fill="#E07234" stroke="#5A3018" stroke-width="2">
        <animateTransform attributeName="transform" type="rotate" values="0 79 70; -22 79 70; 0 79 70; 18 79 70; 0 79 70" dur="0.65s" repeatCount="indefinite"/>
      </rect>
      <rect x="86" y="64" width="10" height="21" rx="5" fill="#FFE6D4" stroke="#5A3018" stroke-width="2">
        <animateTransform attributeName="transform" type="rotate" values="0 91 66; -48 91 66; -15 91 66; 0 91 66" keyTimes="0;0.42;0.55;1" dur="5.2s" repeatCount="indefinite"/>
      </rect>

      <!-- Head with cheerful bob -->
      <g>
        <animateTransform attributeName="transform" type="translate" values="0,0; 0,-3; 0,0" dur="0.8s" repeatCount="indefinite"/>
        <!-- Ears -->
        <path d="M74 27 L72 8 L88 19 Z" fill="#FF9D5C" stroke="#5A3018" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M108 27 L113 8 L96 19 Z" fill="#FF9D5C" stroke="#5A3018" stroke-width="2.2" stroke-linejoin="round">
          <animateTransform attributeName="transform" type="rotate" values="0 104 20; 10 104 20; 0 104 20" keyTimes="0;0.12;0.24" dur="3.5s" repeatCount="indefinite"/>
        </path>
        <path d="M76 23 L75 13 L85 19 Z" fill="#FFC4A8"/>
        <path d="M106 23 L109 13 L99 19 Z" fill="#FFC4A8"/>

        <!-- Face Circle -->
        <circle cx="92" cy="37" r="23" fill="#FF9D5C" stroke="#5A3018" stroke-width="2.2"/>
        <!-- Cheeks -->
        <ellipse cx="77" cy="43" rx="4.5" ry="2.8" fill="#FF8C94" opacity="0.7"/>
        <ellipse cx="107" cy="43" rx="4.5" ry="2.8" fill="#FF8C94" opacity="0.7"/>
        <!-- Eyes + Blink -->
        <g>
          <animate attributeName="opacity" values="1;1;0;1;1" keyTimes="0;0.84;0.88;0.92;1" dur="3.8s" repeatCount="indefinite"/>
          <circle cx="84" cy="36" r="3" fill="#231F20"/>
          <circle cx="101" cy="36" r="3" fill="#231F20"/>
          <circle cx="85" cy="34.8" r="1" fill="#FFFFFF"/>
          <circle cx="102" cy="34.8" r="1" fill="#FFFFFF"/>
        </g>
        <!-- Nose & Smile -->
        <polygon points="90.5,40 94.5,40 92.5,42.8" fill="#D95E5E"/>
        <path d="M92.5 42.8 Q90 46 87 44.8 M92.5 42.8 Q95 46 98 44.8" fill="none" stroke="#5A3018" stroke-width="1.8" stroke-linecap="round"/>
        <!-- Whiskers -->
        <g stroke="#7A4424" stroke-width="1.3" opacity="0.75">
          <line x1="70" y1="38" x2="58" y2="36"/>
          <line x1="70" y1="42" x2="58" y2="43"/>
          <line x1="114" y1="38" x2="126" y2="36"/>
          <line x1="114" y1="42" x2="126" y2="43"/>
        </g>
      </g>
    </g>
  </g>

  <!-- ==================== BOUNCING ORANGE YARN BALL (Shared Toy!) ==================== -->
  <g>
    <!-- Shadow follows X -->
    <ellipse cx="0" cy="208" rx="11" ry="3.2" fill="#000000" opacity="0.16">
      <animate attributeName="cx" values="288; 345; 396; 345; 288" keyTimes="0; 0.25; 0.5; 0.75; 1" dur="5.2s" repeatCount="indefinite"/>
      <animate attributeName="rx" values="10; 6; 11; 6; 10" keyTimes="0; 0.25; 0.5; 0.75; 1" dur="5.2s" repeatCount="indefinite"/>
    </ellipse>
    <!-- Yarn Ball parabolic arc -->
    <g>
      <animateTransform attributeName="transform" type="translate"
        values="288,194; 345,126; 396,194; 345,134; 288,194"
        keyTimes="0; 0.25; 0.5; 0.75; 1"
        dur="5.2s" repeatCount="indefinite"/>
      <g>
        <animateTransform attributeName="transform" type="rotate" values="0; 360; 0" dur="5.2s" repeatCount="indefinite"/>
        <circle cx="0" cy="0" r="12" fill="${t.accent}" stroke="#5A3018" stroke-width="1.8"/>
        <path d="M-8 -5 Q0 2 8 -5 M-10 2 Q0 -4 10 2 M-6 8 Q2 1 8 7" fill="none" stroke="#FFE6D4" stroke-width="1.4" stroke-linecap="round"/>
      </g>
    </g>
  </g>

  <!-- ==================== BOBA THE PANDA (Right, catching & waving!) ==================== -->
  <g id="boba-panda">
    <animateTransform attributeName="transform" type="translate"
      values="420,114; 420,111; 412,107; 420,114"
      keyTimes="0; 0.35; 0.52; 1"
      dur="5.2s" repeatCount="indefinite"/>

    <!-- Ground shadow -->
    <ellipse cx="62" cy="95" rx="36" ry="5.5" fill="#000000" opacity="0.16"/>

    <!-- Floating Love Heart -->
    <path class="heart-pop-2" d="M30 12 C30 8 24 8 24 12 C24 15 30 19 30 19 C30 19 36 15 36 12 C36 8 30 8 30 12 Z" fill="#3FB950"/>

    <!-- Cute Bamboo Stalk next to Boba -->
    <g transform="translate(104, 24)">
      <rect x="0" y="14" width="6" height="56" rx="3" fill="#2DA44E" stroke="#185C2B" stroke-width="1.5"/>
      <line x1="0" y1="32" x2="6" y2="32" stroke="#185C2B" stroke-width="1.5"/>
      <line x1="0" y1="50" x2="6" y2="50" stroke="#185C2B" stroke-width="1.5"/>
      <path d="M6 20 Q18 12 20 20 Q12 25 6 20 Z" fill="#3FB950" stroke="#185C2B" stroke-width="1.2"/>
      <path d="M0 36 Q-12 28 -14 36 Q-6 41 0 36 Z" fill="#3FB950" stroke="#185C2B" stroke-width="1.2"/>
    </g>

    <!-- Chubby Legs -->
    <ellipse cx="44" cy="84" rx="11" ry="8" fill="#23272D" stroke="#111317" stroke-width="2"/>
    <ellipse cx="80" cy="84" rx="11" ry="8" fill="#23272D" stroke="#111317" stroke-width="2"/>
    <ellipse cx="44" cy="85" rx="5" ry="3.5" fill="#FFC4C4" opacity="0.6"/>
    <ellipse cx="80" cy="85" rx="5" ry="3.5" fill="#FFC4C4" opacity="0.6"/>

    <!-- Round Body -->
    <ellipse cx="62" cy="64" rx="33" ry="26" fill="#FFFFFF" stroke="#23272D" stroke-width="2.2"/>
    <!-- Black Shoulder Band -->
    <path d="M31 54 Q62 66 93 54 Q90 42 62 42 Q34 42 31 54 Z" fill="#23272D"/>

    <!-- Left Arm (waves / bats yarn!) -->
    <g>
      <animateTransform attributeName="transform" type="rotate" values="0 36 54; 28 36 54; -12 36 54; 0 36 54" keyTimes="0;0.48;0.62;1" dur="5.2s" repeatCount="indefinite"/>
      <ellipse cx="26" cy="56" rx="13" ry="8" transform="rotate(-25 26 56)" fill="#23272D" stroke="#111317" stroke-width="1.8"/>
    </g>
    <!-- Right Arm (holds bamboo) -->
    <ellipse cx="94" cy="60" rx="12" ry="8" transform="rotate(20 94 60)" fill="#23272D" stroke="#111317" stroke-width="1.8"/>

    <!-- Head -->
    <g>
      <animateTransform attributeName="transform" type="rotate" values="0 62 34; -4 62 34; 4 62 34; 0 62 34" dur="2.8s" repeatCount="indefinite"/>
      <!-- Round Panda Ears -->
      <circle cx="38" cy="14" r="10.5" fill="#23272D"/>
      <circle cx="86" cy="14" r="10.5" fill="#23272D"/>
      <!-- White Head -->
      <ellipse cx="62" cy="34" rx="28" ry="23" fill="#FFFFFF" stroke="#23272D" stroke-width="2.2"/>
      <!-- Eye Patches -->
      <ellipse cx="49" cy="33" rx="8" ry="9.5" transform="rotate(-14 49 33)" fill="#23272D"/>
      <ellipse cx="75" cy="33" rx="8" ry="9.5" transform="rotate(14 75 33)" fill="#23272D"/>
      <!-- Sparkling Eyes + Blink -->
      <g>
        <animate attributeName="opacity" values="1;1;0;1;1" keyTimes="0;0.82;0.86;0.9;1" dur="4.5s" repeatCount="indefinite"/>
        <circle cx="49" cy="32" r="2.7" fill="#FFFFFF"/>
        <circle cx="75" cy="32" r="2.7" fill="#FFFFFF"/>
        <circle cx="48.2" cy="31" r="0.9" fill="#23272D"/>
        <circle cx="74.2" cy="31" r="0.9" fill="#23272D"/>
      </g>
      <!-- Rosy Cheeks -->
      <ellipse cx="40" cy="43" rx="4.5" ry="2.6" fill="#FFB3B8" opacity="0.75"/>
      <ellipse cx="84" cy="43" rx="4.5" ry="2.6" fill="#FFB3B8" opacity="0.75"/>
      <!-- Cute Nose & Happy Smile -->
      <ellipse cx="62" cy="41" rx="4" ry="2.6" fill="#23272D"/>
      <path d="M62 43.6 Q59 47 56 45.6 M62 43.6 Q65 47 68 45.6" fill="none" stroke="#23272D" stroke-width="1.8" stroke-linecap="round"/>
    </g>
  </g>

  <!-- Name Tags on Stage (crisp vector dots, no bitmap emoji variance) -->
  <g transform="translate(36, 212)" font-family="${FONT_MONO}" font-size="10.5" fill="${t.inkMuted}">
    <circle cx="4" cy="6.5" r="3.5" fill="${t.accent}"/>
    <text x="13" y="10">${catName} (tabby.dev)</text>
    <circle cx="414" cy="6.5" r="3.5" fill="${t.emerald}"/>
    <text x="423" y="10">${pandaName} (bamboo.sh)</text>
  </g>

  <!-- Right Live Telemetry Mini-Panel -->
  <rect x="576" y="58" width="234" height="172" rx="10" fill="${t.cardAlt}" stroke="${t.borderSoft}" stroke-width="1"/>
  <text x="592" y="80" font-family="${FONT_SANS}" font-size="12" font-weight="700" fill="${t.ink}">Live Repo Pulse</text>
  ${tickerRows}
  <g transform="translate(592, 203)">
    <rect width="202" height="18" rx="6" fill="${t.track}"/>
    <text x="101" y="12.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" fill="${t.inkMuted}">${data.publicRepos} repos · ${data.languageCount} languages</text>
  </g>
</svg>`;
}

export function renderStatsSvg(data, config, mode = "dark") {
  const t = getTheme(mode, config);
  const topLangs = data.languages.slice(0, 6);

  // Stacked horizontal language bar (width = 344)
  const barTotalW = 344;
  let barX = 0;
  const barSegments = topLangs
    .map((lang, idx) => {
      const segW = idx === topLangs.length - 1
        ? Math.max(4, barTotalW - barX)
        : Math.max(6, Math.round((lang.percent / 100) * barTotalW));
      const rect = `<rect x="${barX}" y="0" width="${segW}" height="10" fill="${lang.color}"/>`;
      barX += segW;
      return rect;
    })
    .join("");

  const legendItems = topLangs
    .map((lang, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 452 + col * 180;
      const y = 112 + row * 28;
      return `
        <g transform="translate(${x}, ${y})">
          <circle cx="5" cy="7" r="4.5" fill="${lang.color}"/>
          <text x="16" y="11" font-family="${FONT_SANS}" font-size="12" font-weight="600" fill="${t.ink}">${escapeXml(truncate(lang.name, 14))}</text>
          <text x="160" y="11" text-anchor="end" font-family="${FONT_MONO}" font-size="11.5" fill="${t.inkMuted}">${lang.percent.toFixed(1)}%</text>
        </g>`;
    })
    .join("");

  const kpis = [
    {
      label: "PUBLIC REPOS",
      value: String(data.publicRepos),
      sub: `${data.totalForks} forks · ${data.totalStars} stars`,
    },
    {
      label: data.hasGraphQL ? "CONTRIBS (1Y)" : "RECENT PUSHES",
      value: String(data.hasGraphQL ? data.totalContributions : data.recentPushCommits),
      sub: data.hasGraphQL ? `${data.totalCommits} commits · ${data.totalPRs} PRs` : "from live events",
    },
    {
      label: data.hasGraphQL ? "BEST STREAK" : "ACTIVE DAYS",
      value: `${data.hasGraphQL ? data.longestStreak : data.activePushDays}d`,
      sub: data.hasGraphQL ? `${data.currentStreak}d current · ${data.activeDays}d total` : "recent push days",
    },
    {
      label: "CODING RHYTHM",
      value: data.codingWindow.label,
      sub: data.codingWindow.badge,
      smallValue: true,
    },
  ];

  const kpiCards = kpis
    .map((kpi, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 36 + col * 180;
      const y = 64 + row * 68;
      return `
        <g transform="translate(${x}, ${y})">
          <rect width="168" height="58" rx="9" fill="${t.cardAlt}" stroke="${t.borderSoft}" stroke-width="1"/>
          <text x="12" y="18" font-family="${FONT_MONO}" font-size="9.5" font-weight="600" letter-spacing="0.6" fill="${t.inkMuted}">${escapeXml(kpi.label)}</text>
          <text x="12" y="39" font-family="${kpi.smallValue ? FONT_SANS : FONT_MONO}" font-size="${kpi.smallValue ? "14" : "18"}" font-weight="700" fill="${t.ink}">${escapeXml(kpi.value)}</text>
          <text x="12" y="51" font-family="${FONT_SANS}" font-size="10" fill="${t.inkSubtle}">${escapeXml(kpi.sub)}</text>
        </g>`;
    })
    .join("");

  const stackChips = (config.techStack || []).slice(0, 6);
  let chipX = 452;
  const chipSvg = stackChips
    .map((tech) => {
      const w = Math.max(46, tech.length * 6.8 + 16);
      if (chipX + w > 808) return "";
      const out = `
        <g transform="translate(${chipX}, 196)">
          <rect width="${w}" height="22" rx="6" fill="${t.track}"/>
          <text x="${w / 2}" y="14.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" fill="${t.inkMuted}">${escapeXml(tech)}</text>
        </g>`;
      chipX += w + 6;
      return out;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 238" width="840" height="238" role="img" aria-label="GitHub Stats and Language Breakdown">
  <defs>
    <clipPath id="lang-bar-clip-${mode}">
      <rect x="0" y="0" width="${barTotalW}" height="10" rx="5"/>
    </clipPath>
  </defs>

  <!-- Left Panel: Telemetry -->
  <rect x="1" y="1" width="412" height="236" rx="14" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
  <text x="24" y="34" font-family="${FONT_SANS}" font-size="14.5" font-weight="700" fill="${t.ink}">GitHub Telemetry</text>
  <rect x="292" y="18" width="100" height="22" rx="11" fill="${t.accentSoft}" stroke="${t.accentBorder}" stroke-width="1"/>
  <text x="342" y="33" text-anchor="middle" font-family="${FONT_MONO}" font-size="10" font-weight="600" fill="${t.accent}">@${escapeXml(data.username)}</text>
  <line x1="22" y1="50" x2="392" y2="50" stroke="${t.borderSoft}" stroke-width="1"/>
  ${kpiCards}
  <text x="24" y="217" font-family="${FONT_MONO}" font-size="10" fill="${t.inkSubtle}">Member since ${data.createdAt.slice(0, 4)} · ${data.followers} followers · ${data.following} following</text>

  <!-- Right Panel: Language Composition -->
  <rect x="427" y="1" width="412" height="236" rx="14" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>
  <text x="452" y="34" font-family="${FONT_SANS}" font-size="14.5" font-weight="700" fill="${t.ink}">Language Composition</text>
  <text x="814" y="34" text-anchor="end" font-family="${FONT_MONO}" font-size="11" fill="${t.inkMuted}">${data.languageCount} languages</text>
  <line x1="450" y1="50" x2="816" y2="50" stroke="${t.borderSoft}" stroke-width="1"/>

  <text x="452" y="74" font-family="${FONT_SANS}" font-size="11.5" fill="${t.inkMuted}">Weighted by actual code volume across repositories</text>
  <g transform="translate(452, 86)" clip-path="url(#lang-bar-clip-${mode})">
    <rect width="${barTotalW}" height="10" fill="${t.track}"/>
    ${barSegments}
  </g>
  ${legendItems}
  ${chipSvg}
</svg>`;
}

export function renderAchievementsSvg(data, config, mode = "dark") {
  const t = getTheme(mode, config);

  const badgeCards = data.achievements
    .slice(0, 6)
    .map((ach, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const x = 22 + col * 270;
      const y = 60 + row * 82;
      const tierStyle = t.tiers[ach.tier] || t.tiers.STARTER;
      const fillW = Math.max(12, Math.round((ach.pct / 100) * 230));
      const tierW = Math.max(48, ach.tier.length * 6.5 + 14);

      return `
        <g transform="translate(${x}, ${y})">
          <rect width="256" height="72" rx="10" fill="${t.cardAlt}" stroke="${t.borderSoft}" stroke-width="1"/>
          <!-- Medal Icon Box -->
          <rect x="12" y="12" width="36" height="36" rx="9" fill="${tierStyle.bg}" stroke="${tierStyle.border}" stroke-width="1"/>
          ${renderIcon(ach.icon, tierStyle.fg, 20, 20)}

          <!-- Title & Tier Pill -->
          <text x="58" y="25" font-family="${FONT_SANS}" font-size="12.5" font-weight="700" fill="${t.ink}">${escapeXml(truncate(ach.title, 16))}</text>
          <rect x="${244 - tierW}" y="12" width="${tierW}" height="17" rx="8.5" fill="${tierStyle.bg}" stroke="${tierStyle.border}" stroke-width="0.9"/>
          <text x="${244 - tierW / 2}" y="23.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="8.8" font-weight="700" fill="${tierStyle.fg}">${ach.tier}</text>

          <!-- Subtitle & Progress Counter -->
          <text x="58" y="43" font-family="${FONT_SANS}" font-size="11" fill="${t.inkMuted}">${escapeXml(truncate(ach.subtitle, 22))}</text>
          <text x="244" y="43" text-anchor="end" font-family="${FONT_MONO}" font-size="10" fill="${t.inkSubtle}">${escapeXml(ach.progressText)}</text>

          <!-- Slim Progress Track -->
          <rect x="12" y="57" width="232" height="4.5" rx="2.25" fill="${t.track}"/>
          <rect x="12" y="57" width="${fillW}" height="4.5" rx="2.25" fill="${tierStyle.fg}"/>
        </g>`;
    })
    .join("");

  const repoCards = data.featuredRepos
    .slice(0, 4)
    .map((repo, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 22 + col * 404;
      const y = 266 + row * 72;

      return `
        <g transform="translate(${x}, ${y})">
          <rect width="392" height="62" rx="10" fill="${t.cardAlt}" stroke="${t.borderSoft}" stroke-width="1"/>
          <circle cx="18" cy="21" r="4.5" fill="${repo.languageColor}"/>
          <text x="30" y="25" font-family="${FONT_SANS}" font-size="13" font-weight="700" fill="${t.ink}">${escapeXml(truncate(repo.name, 26))}</text>
          <text x="378" y="24" text-anchor="end" font-family="${FONT_MONO}" font-size="10" fill="${t.inkSubtle}">${escapeXml(repo.language)} · ${escapeXml(repo.updatedRelative)}</text>
          <text x="16" y="45" font-family="${FONT_SANS}" font-size="11.5" fill="${t.inkMuted}">${escapeXml(truncate(repo.description, 52))}</text>
        </g>`;
    })
    .join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 422" width="840" height="422" role="img" aria-label="Dynamic Achievements and Recent Repositories">
  <rect x="1" y="1" width="838" height="420" rx="14" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>

  <!-- Achievements Section -->
  <text x="24" y="34" font-family="${FONT_SANS}" font-size="14.5" font-weight="700" fill="${t.ink}">Achievements &amp; Milestones</text>
  <text x="816" y="34" text-anchor="end" font-family="${FONT_MONO}" font-size="10.5" fill="${t.inkMuted}">auto-computed from live GitHub data · updated ${data.generatedAt}</text>
  <line x1="22" y1="48" x2="818" y2="48" stroke="${t.borderSoft}" stroke-width="1"/>
  ${badgeCards}

  <!-- Recent Repositories Section -->
  <text x="24" y="248" font-family="${FONT_SANS}" font-size="14.5" font-weight="700" fill="${t.ink}">Recently Active Repositories</text>
  <text x="816" y="248" text-anchor="end" font-family="${FONT_MONO}" font-size="10.5" fill="${t.inkMuted}">sorted by stars &amp; latest push</text>
  <line x1="22" y1="258" x2="818" y2="258" stroke="${t.borderSoft}" stroke-width="1"/>
  ${repoCards}
</svg>`;
}
