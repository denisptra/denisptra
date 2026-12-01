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

const FONT_SANS = "'Segoe UI', -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif";
const FONT_MONO = "'Consolas', 'SFMono-Regular', Menlo, Monaco, monospace";

// Crisp 5x7 pixel bitmap font for retro-modern display title
const PIXEL_FONT = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "10010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  " ": ["000", "000", "000", "000", "000", "000", "000"],
  ".": ["0", "0", "0", "0", "0", "0", "1"],
  "-": ["000", "000", "000", "111", "000", "000", "000"],
};

function renderPixelText(text, x, y, px, color, shadowColor = null) {
  const upper = String(text || "").toUpperCase();
  let curX = x;
  let out = "";
  for (const ch of upper) {
    const glyph = PIXEL_FONT[ch] || PIXEL_FONT[" "];
    const w = glyph[0].length;
    for (let r = 0; r < glyph.length; r += 1) {
      for (let c = 0; c < w; c += 1) {
        if (glyph[r][c] === "1") {
          const rx = curX + c * px;
          const ry = y + r * px;
          if (shadowColor) {
            out += `<rect x="${rx}" y="${ry + px}" width="${px}" height="${px}" fill="${shadowColor}" shape-rendering="crispEdges"/>`;
          }
          out += `<rect x="${rx}" y="${ry}" width="${px}" height="${px}" fill="${color}" shape-rendering="crispEdges"/>`;
        }
      }
    }
    curX += (w + 1) * px;
  }
  return out;
}

function renderSpriteGrid(grid, palette, ox, oy, px) {
  let rects = "";
  for (let r = 0; r < grid.length; r += 1) {
    const row = grid[r];
    for (let c = 0; c < row.length; c += 1) {
      const ch = row[c];
      if (ch === "." || !palette[ch]) continue;
      rects += `<rect x="${ox + c * px}" y="${oy + r * px}" width="${px}" height="${px}" fill="${palette[ch]}" shape-rendering="crispEdges"/>`;
    }
  }
  return rects;
}

// Hand-crafted 16x13 Mochi the Orange Tabby Pixel Cat
const CAT_SPRITE = [
  "..KK........KK..",
  ".KOPK......KPOK.",
  ".KOOOKKKKKKOOOK.",
  ".KOOODDOODDOOOK.",
  "KOOOOOOOOOOOOOOK",
  "KOOEWOOCOOOWEOOK",
  "KOOROOOPPOOROOOK",
  ".KOOOOOOOOOOOOK.",
  "..KKOOCCCCOOKK..",
  "..KOOCCCCCCOOOK.",
  "..KOOCCCCCCOOOK.",
  "...KKOO..OOKK...",
  "...KKK....KKK...",
];

// Hand-crafted 17x13 Boba the Cute Pixel Panda
const PANDA_SPRITE = [
  "..KKK.......KKK..",
  ".KBBBK.....KBBBK.",
  ".KBBBKKKKKKKBBBK.",
  ".KWWWWWWWWWWWWWK.",
  "KWWBBWWWWWWWBBWWK",
  "KWWBEWWWWWWWEBWWK",
  "KWRBWWWWKWWWWBRWK",
  ".KWWWWWWWWWWWWWK.",
  "..KKBBBBBBBBBKK..",
  "..KBBWWWWWWWBBK..",
  "..KBBWWWWWWWBBK..",
  "...KKBB...BBKK...",
  "...KKK.....KKK...",
];

// 11x11 Pixel Trophy Sprites for Achievements
const TROPHY_SPRITES = {
  layers: [
    "...YYYYY...",
    ".YYYYYYYYY.",
    "YY.YYYYY.YY",
    "YY.YYYYY.YY",
    ".YYYYYYYYY.",
    "...YYYYY...",
    "....YYY....",
    "....YYY....",
    "...YYYYY...",
    "..YYYYYYY..",
  ],
  code: [
    "...........",
    "..CC...CC..",
    ".CC.....CC.",
    "CC..WWW..CC",
    "CC...W...CC",
    ".CC.WWW.CC.",
    "..CC...CC..",
    "...........",
    ".CCCCCCCCC.",
    "...........",
  ],
  flame: [
    ".....Y.....",
    "....YYO....",
    "...YYOOO...",
    "..YYOOOOO..",
    "..YOOYYOO..",
    ".YOOYYYYOO.",
    ".YOOYYYYOO.",
    "..OOYYYYO..",
    "...OOOOO...",
    "....OOO....",
  ],
  bolt: [
    ".....YYYY..",
    "....YYYY...",
    "...YYYY....",
    "..YYYYYY...",
    ".YYYYYYYY..",
    "....YYYY...",
    "...YYYY....",
    "..YYY......",
    ".YY........",
    ".Y.........",
  ],
  shield: [
    ".SSSSSSSSS.",
    "SSWWWWWWWSS",
    "SSWSSSSSWSS",
    "SSWSSWSSWSS",
    "SSWSWWWSWSS",
    "SSWSSSSSWSS",
    ".SSWWWWWS..",
    "..SSSSSS...",
    "...SSSS....",
    "....SS.....",
  ],
  sun: [
    ".....Y.....",
    ".Y..YYY..Y.",
    "..YYYYYYY..",
    ".YYYYWYYYY.",
    "YYYYWWWYYYY",
    ".YYYYWYYYY.",
    "..YYYYYYY..",
    ".Y..YYY..Y.",
    ".....Y.....",
    "...........",
  ],
  moon: [
    "....CCCCC..",
    "..CCCCCC...",
    ".CCCCC.....",
    "CCCCC......",
    "CCCCC......",
    "CCCCC......",
    ".CCCCC.....",
    "..CCCCCC...",
    "....CCCCC..",
    "...........",
  ],
  spark: [
    ".....Y.....",
    "....YYY....",
    "...YYWYY...",
    ".YYYYWYYYY.",
    "YYWWWWWWWYY",
    ".YYYYWYYYY.",
    "...YYWYY...",
    "....YYY....",
    ".....Y.....",
    "...........",
  ],
};

function getTheme(mode, config) {
  const isDark = mode === "dark";
  const accent = isDark
    ? config.accentColor?.dark || "#FF8C42"
    : config.accentColor?.light || "#E06324";

  return isDark
    ? {
        mode: "dark",
        skyTop: "#13172B",
        skyMid: "#2A1F3D",
        skyLow: "#6D3438",
        skyGlow: "#E87A3E",
        hillBack: "#18192C",
        hillFront: "#101220",
        groundTop: "#24342D",
        groundBase: "#141B22",
        card: "#161B22",
        cardAlt: "#1C2128",
        border: "#30363D",
        borderSoft: "#262C36",
        ink: "#F0F6FC",
        inkMuted: "#9CA3AF",
        accent,
        emerald: "#3FB950",
        track: "#21262D",
        moonFill: "#FFE5A3",
        starFill: "#FFF5D6",
        titleColor: "#FFF5E4",
        titleShadow: "#431D2D",
        tiers: {
          MYTHIC: { fg: "#3FB950", bg: "rgba(63,185,80,0.14)", border: "rgba(63,185,80,0.45)", main: "#3FB950", light: "#A7F3D0" },
          GOLD: { fg: "#FBBF24", bg: "rgba(251,191,36,0.14)", border: "rgba(251,191,36,0.45)", main: "#F59E0B", light: "#FEF08A" },
          SILVER: { fg: "#CBD5E1", bg: "rgba(148,163,184,0.14)", border: "rgba(203,213,225,0.4)", main: "#94A3B8", light: "#F1F5F9" },
          BRONZE: { fg: "#FF9D5C", bg: "rgba(255,140,66,0.14)", border: "rgba(255,157,92,0.45)", main: "#EA7837", light: "#FED7AA" },
          STARTER: { fg: "#8B949E", bg: "rgba(139,148,158,0.12)", border: "rgba(139,148,158,0.3)", main: "#6E7681", light: "#C9D1D9" },
        },
      }
    : {
        mode: "light",
        skyTop: "#DCEEFF",
        skyMid: "#FBE6D4",
        skyLow: "#FFC599",
        skyGlow: "#FF9248",
        hillBack: "#94A8BE",
        hillFront: "#6E859C",
        groundTop: "#57A773",
        groundBase: "#3A7D54",
        card: "#F6F8FA",
        cardAlt: "#FFFFFF",
        border: "#D0D7DE",
        borderSoft: "#E5E9F0",
        ink: "#1F2328",
        inkMuted: "#59636E",
        accent,
        emerald: "#1A7F37",
        track: "#EAECEF",
        moonFill: "#FFD166",
        starFill: "#FFFFFF",
        titleColor: "#1F2328",
        titleShadow: "#F5C29B",
        tiers: {
          MYTHIC: { fg: "#1A7F37", bg: "rgba(26,127,55,0.10)", border: "rgba(26,127,55,0.38)", main: "#2DA44E", light: "#ACEEBB" },
          GOLD: { fg: "#9A6700", bg: "rgba(191,135,0,0.11)", border: "rgba(191,135,0,0.38)", main: "#E5A000", light: "#FFF0A6" },
          SILVER: { fg: "#475569", bg: "rgba(100,116,139,0.10)", border: "rgba(100,116,139,0.34)", main: "#64748B", light: "#E2E8F0" },
          BRONZE: { fg: "#C24E15", bg: "rgba(224,99,36,0.11)", border: "rgba(224,99,36,0.36)", main: "#E06324", light: "#FFD8BD" },
          STARTER: { fg: "#59636E", bg: "rgba(130,140,150,0.10)", border: "rgba(130,140,150,0.28)", main: "#8B949E", light: "#DCE2E8" },
        },
      };
}

export function renderBannerSvg(data, config, mode = "dark") {
  const t = getTheme(mode, config);
  const catName = escapeXml(config.companions?.catName || "Mochi");
  const pandaName = escapeXml(config.companions?.pandaName || "Boba");

  // Pixel sky bands (layered retro-sunset gradient)
  const skyBands = [t.skyTop, t.skyTop, t.skyMid, t.skyMid, t.skyLow, t.skyGlow];
  const bandH = Math.ceil(196 / skyBands.length);
  const skyRects = skyBands
    .map((c, i) => `<rect x="0" y="${i * bandH}" width="840" height="${bandH + 2}" fill="${c}"/>`)
    .join("");

  // Twinkling pixel stars (dark) or fluffy pixel clouds (light)
  const stars = [
    [54, 24, 4, "0s"], [126, 42, 3, "0.6s"], [224, 20, 4, "1.1s"],
    [340, 34, 3, "0.4s"], [448, 22, 4, "1.4s"], [560, 46, 3, "0.8s"],
    [664, 26, 4, "0.2s"], [786, 62, 3, "1.2s"],
  ];
  const skyDetails =
    mode === "dark"
      ? stars
          .map(
            ([sx, sy, sz, del]) => `
        <rect x="${sx}" y="${sy}" width="${sz}" height="${sz}" fill="${t.starFill}" shape-rendering="crispEdges">
          <animate attributeName="opacity" values="0.25;1;0.25" dur="2.6s" begin="${del}" repeatCount="indefinite"/>
        </rect>`
          )
          .join("")
      : `
        <g opacity="0.88">
          <animateTransform attributeName="transform" type="translate" values="0,0; 24,0; 0,0" dur="14s" repeatCount="indefinite"/>
          <rect x="86" y="34" width="44" height="10" fill="#FFFFFF" shape-rendering="crispEdges"/>
          <rect x="96" y="26" width="24" height="8" fill="#FFFFFF" shape-rendering="crispEdges"/>
          <rect x="470" y="28" width="52" height="12" fill="#FFFFFF" shape-rendering="crispEdges"/>
          <rect x="482" y="20" width="28" height="8" fill="#FFFFFF" shape-rendering="crispEdges"/>
        </g>`;

  // Pixel skyline buildings along horizon
  const buildings = [
    [16, 138, 36, 58, [1, 0, 1]],
    [58, 122, 42, 74, [0, 1, 1]],
    [106, 146, 32, 50, [1, 1]],
    [144, 132, 44, 64, [1, 0, 1]],
    [654, 130, 40, 66, [1, 1, 0]],
    [700, 118, 46, 78, [0, 1, 1]],
    [752, 138, 38, 58, [1, 0, 1]],
    [796, 148, 30, 48, [1, 1]],
  ];
  const skyline = buildings
    .map(([bx, by, bw, bh, wins]) => {
      const winSvg = wins
        .map((on, wi) =>
          on
            ? `<rect x="${bx + 8 + wi * 10}" y="${by + 10}" width="5" height="6" fill="${mode === "dark" ? "#FFD166" : "#FFF3C4"}" opacity="0.75" shape-rendering="crispEdges"/>`
            : ""
        )
        .join("");
      return `<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" fill="${t.hillBack}" shape-rendering="crispEdges"/>${winSvg}`;
    })
    .join("");

  // Mochi & Boba pixel palettes
  const catPalette = {
    K: "#4A2511",
    O: "#FF9B54",
    D: "#D66828",
    C: "#FFF1E0",
    W: "#FFFFFF",
    E: "#1B1B1E",
    P: "#FF7B89",
    R: "#FF9EAA",
  };
  const pandaPalette = {
    K: "#1A1D24",
    B: "#252A34",
    W: "#FFFFFF",
    E: "#252A34",
    R: "#FFA6B8",
  };

  const catSvg = renderSpriteGrid(CAT_SPRITE, catPalette, 0, 0, 4);
  const pandaSvg = renderSpriteGrid(PANDA_SPRITE, pandaPalette, 0, 0, 4);

  // Pixel Title
  const pixelName = renderPixelText(data.displayName, 36, 26, 4, t.titleColor, t.titleShadow);
  const activeRaw = truncate(`> hacking on ${data.latestRepoShort} (${data.latestPushRelative}) · ${data.publicRepos} repos`, 56);
  const activeText = escapeXml(activeRaw);
  const activePillW = Math.max(260, Math.round(activeRaw.length * 7.1 + 36));
  const roleText = escapeXml(`${data.role} · ${data.location}`);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 264" width="840" height="264" role="img" aria-label="${escapeXml(data.displayName)} Pixel Studio Banner">
  <defs>
    <clipPath id="banner-clip-${mode}">
      <rect x="1" y="1" width="838" height="262" rx="14"/>
    </clipPath>
  </defs>

  <g clip-path="url(#banner-clip-${mode})">
    <!-- Layered Pixel Sky -->
    ${skyRects}
    ${skyDetails}

    <!-- Pixel Sun / Crescent Moon -->
    <g transform="translate(722, 26)">
      <rect x="12" y="0" width="28" height="52" fill="${t.moonFill}" opacity="0.22" shape-rendering="crispEdges"/>
      <rect x="0" y="12" width="52" height="28" fill="${t.moonFill}" opacity="0.22" shape-rendering="crispEdges"/>
      <rect x="8" y="8" width="36" height="36" fill="${t.moonFill}" shape-rendering="crispEdges"/>
      ${mode === "dark" ? `<rect x="24" y="12" width="20" height="24" fill="${t.skyTop}" shape-rendering="crispEdges"/>` : ""}
    </g>

    <!-- Skyline Silhouette -->
    ${skyline}

    <!-- Pixel Grass & Cozy Stage -->
    <rect x="0" y="190" width="840" height="8" fill="${t.groundTop}" shape-rendering="crispEdges"/>
    <rect x="0" y="198" width="840" height="66" fill="${t.groundBase}" shape-rendering="crispEdges"/>
    <!-- Decorative pixel grass tufts -->
    <rect x="196" y="186" width="8" height="4" fill="${t.groundTop}" shape-rendering="crispEdges"/>
    <rect x="330" y="186" width="12" height="4" fill="${t.groundTop}" shape-rendering="crispEdges"/>
    <rect x="524" y="186" width="8" height="4" fill="${t.groundTop}" shape-rendering="crispEdges"/>

    <!-- Typography Block -->
    ${pixelName}
    <text x="38" y="74" font-family="${FONT_MONO}" font-size="13.5" font-weight="700" fill="${mode === "dark" ? "#FFB07A" : "#9A3412"}">${roleText}</text>

    <!-- Live Status Terminal Strip -->
    <g transform="translate(36, 88)">
      <rect width="${activePillW}" height="26" rx="6" fill="${mode === "dark" ? "rgba(13,17,23,0.72)" : "rgba(255,255,255,0.84)"}" stroke="${mode === "dark" ? "rgba(255,140,66,0.4)" : "rgba(224,99,36,0.35)"}" stroke-width="1"/>
      <rect x="10" y="10" width="6" height="6" fill="${t.emerald}" shape-rendering="crispEdges">
        <animate attributeName="opacity" values="1;0.3;1" dur="1.6s" repeatCount="indefinite"/>
      </rect>
      <text x="24" y="17" font-family="${FONT_MONO}" font-size="11.5" font-weight="600" fill="${t.ink}">${activeText}</text>
    </g>

    <!-- ==================== MOCHI THE PIXEL CAT (Left, playing & trotting!) ==================== -->
    <g transform="translate(226, 142)">
      <animateTransform attributeName="transform" type="translate"
        values="218,142; 252,138; 278,142; 252,140; 218,142"
        keyTimes="0; 0.35; 0.5; 0.8; 1" dur="4.8s" repeatCount="indefinite"/>

      <!-- Shadow -->
      <rect x="8" y="50" width="48" height="4" fill="#000000" opacity="0.24" shape-rendering="crispEdges"/>

      <!-- Animated Pixel Tail -->
      <g>
        <animateTransform attributeName="transform" type="rotate" values="0 10 38; -18 10 38; 8 10 38; 0 10 38" dur="1.1s" repeatCount="indefinite"/>
        <rect x="-4" y="28" width="8" height="4" fill="#4A2511" shape-rendering="crispEdges"/>
        <rect x="-8" y="24" width="8" height="4" fill="#FF9B54" shape-rendering="crispEdges"/>
        <rect x="-8" y="20" width="6" height="4" fill="#D66828" shape-rendering="crispEdges"/>
      </g>

      ${catSvg}

      <!-- Blinking Eye Overlay -->
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.86;0.9;0.94;1" dur="3.8s" repeatCount="indefinite"/>
        <rect x="12" y="20" width="8" height="4" fill="#FF9B54" shape-rendering="crispEdges"/>
        <rect x="44" y="20" width="8" height="4" fill="#FF9B54" shape-rendering="crispEdges"/>
      </g>

      <!-- Floating Pixel Heart -->
      <g transform="translate(24, -14)">
        <animateTransform attributeName="transform" type="translate" values="24,-10; 24,-20; 24,-10" dur="2.6s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0;1;0" dur="2.6s" repeatCount="indefinite"/>
        <rect x="0" y="2" width="4" height="4" fill="#FF5C8A" shape-rendering="crispEdges"/>
        <rect x="8" y="2" width="4" height="4" fill="#FF5C8A" shape-rendering="crispEdges"/>
        <rect x="2" y="6" width="8" height="4" fill="#FF5C8A" shape-rendering="crispEdges"/>
        <rect x="4" y="10" width="4" height="3" fill="#FF5C8A" shape-rendering="crispEdges"/>
      </g>
    </g>

    <!-- ==================== COZY PIXEL CAMPFIRE + YARN TOSS IN THE MIDDLE ==================== -->
    <g transform="translate(402, 166)">
      <!-- Campfire Logs -->
      <rect x="4" y="22" width="24" height="6" fill="#6B3F1D" shape-rendering="crispEdges"/>
      <rect x="0" y="25" width="32" height="5" fill="#4A2511" shape-rendering="crispEdges"/>
      <!-- Flickering Pixel Flame -->
      <g>
        <animate attributeName="opacity" values="1;0.75;1" dur="0.45s" repeatCount="indefinite"/>
        <rect x="8" y="10" width="16" height="12" fill="#FF6B35" shape-rendering="crispEdges"/>
        <rect x="12" y="4" width="8" height="16" fill="#FFBE0B" shape-rendering="crispEdges"/>
        <rect x="14" y="10" width="4" height="8" fill="#FFF3B0" shape-rendering="crispEdges"/>
      </g>
    </g>

    <!-- Bouncing Pixel Yarn Ball passed between Mochi & Boba! -->
    <g>
      <animateTransform attributeName="transform" type="translate"
        values="322,178; 414,126; 502,178; 414,132; 322,178"
        keyTimes="0; 0.25; 0.5; 0.75; 1" dur="4.8s" repeatCount="indefinite"/>
      <rect x="2" y="0" width="10" height="14" fill="#FF8C42" shape-rendering="crispEdges"/>
      <rect x="0" y="2" width="14" height="10" fill="#FF8C42" shape-rendering="crispEdges"/>
      <rect x="3" y="3" width="4" height="4" fill="#FFD8B8" shape-rendering="crispEdges"/>
      <rect x="7" y="8" width="4" height="3" fill="#C85314" shape-rendering="crispEdges"/>
    </g>

    <!-- ==================== BOBA THE PIXEL PANDA (Right, waving & munching bamboo!) ==================== -->
    <g transform="translate(534, 142)">
      <animateTransform attributeName="transform" type="translate"
        values="534,142; 534,138; 528,136; 534,142"
        keyTimes="0; 0.35; 0.54; 1" dur="4.8s" repeatCount="indefinite"/>

      <!-- Shadow -->
      <rect x="8" y="50" width="52" height="4" fill="#000000" opacity="0.24" shape-rendering="crispEdges"/>

      <!-- Pixel Bamboo Stalk -->
      <rect x="70" y="12" width="6" height="40" fill="#2DA44E" shape-rendering="crispEdges"/>
      <rect x="70" y="24" width="6" height="2" fill="#185C2B" shape-rendering="crispEdges"/>
      <rect x="70" y="38" width="6" height="2" fill="#185C2B" shape-rendering="crispEdges"/>
      <rect x="76" y="16" width="10" height="4" fill="#3FB950" shape-rendering="crispEdges"/>
      <rect x="62" y="28" width="8" height="4" fill="#3FB950" shape-rendering="crispEdges"/>

      ${pandaSvg}

      <!-- Blinking Eye Overlay -->
      <g opacity="0">
        <animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;0.84;0.88;0.92;1" dur="4.4s" repeatCount="indefinite"/>
        <rect x="16" y="20" width="4" height="4" fill="#252A34" shape-rendering="crispEdges"/>
        <rect x="48" y="20" width="4" height="4" fill="#252A34" shape-rendering="crispEdges"/>
      </g>
    </g>

    <!-- Crisp Bottom Status Footer Bar -->
    <rect x="0" y="232" width="840" height="32" fill="${mode === "dark" ? "rgba(13,17,23,0.78)" : "rgba(255,255,255,0.86)"}"/>
    <text x="20" y="252" font-family="${FONT_MONO}" font-size="11" fill="${t.inkMuted}">
      <tspan fill="${t.accent}">●</tspan> ${catName} &amp; ${pandaName} · streak: <tspan fill="${t.ink}">${data.hasGraphQL ? `${data.longestStreak}d best` : `${data.activePushDays}d active`}</tspan> · rhythm: <tspan fill="${t.ink}">${escapeXml(data.codingWindow.label)}</tspan>
    </text>
    <text x="820" y="252" text-anchor="end" font-family="${FONT_MONO}" font-size="11" fill="${t.inkMuted}">@${escapeXml(data.username)} · ${data.generatedAt}</text>
  </g>

  <!-- Crisp Outer Border -->
  <rect x="1" y="1" width="838" height="262" rx="14" fill="none" stroke="${t.border}" stroke-width="1.2"/>
</svg>`;
}

export function renderTrophiesSvg(data, config, mode = "dark") {
  const t = getTheme(mode, config);
  const achievements = data.achievements.slice(0, 6);

  const cards = achievements
    .map((ach, idx) => {
      const x = 18 + idx * 135;
      const y = 56;
      const tier = t.tiers[ach.tier] || t.tiers.STARTER;
      const spriteGrid = TROPHY_SPRITES[ach.icon] || TROPHY_SPRITES.spark;
      const spritePalette = {
        Y: tier.main,
        O: "#FF6B35",
        C: tier.fg,
        S: tier.main,
        W: tier.light,
      };
      const trophyArt = renderSpriteGrid(spriteGrid, spritePalette, 44, 14, 3.2);
      const fillW = Math.max(8, Math.round((ach.pct / 100) * 102));

      return `
        <g transform="translate(${x}, ${y})">
          <rect width="126" height="142" rx="10" fill="${t.cardAlt}" stroke="${tier.border}" stroke-width="1.1"/>
          <!-- Tier Ribbon Top -->
          <rect x="28" y="0" width="70" height="4" rx="2" fill="${tier.fg}"/>
          <!-- Pixel Trophy Sprite -->
          ${trophyArt}
          <!-- Sparkle for Gold/Mythic -->
          ${
            ach.level >= 3
              ? `<rect x="86" y="16" width="4" height="4" fill="${tier.light}" shape-rendering="crispEdges">
                   <animate attributeName="opacity" values="0.2;1;0.2" dur="1.8s" begin="${idx * 0.3}s" repeatCount="indefinite"/>
                 </rect>`
              : ""
          }
          <!-- Tier Pill -->
          <rect x="33" y="56" width="60" height="17" rx="8.5" fill="${tier.bg}" stroke="${tier.border}" stroke-width="0.9"/>
          <text x="63" y="67.5" text-anchor="middle" font-family="${FONT_MONO}" font-size="9" font-weight="700" fill="${tier.fg}">${ach.tier}</text>

          <!-- Achievement Name & Stat -->
          <text x="63" y="88" text-anchor="middle" font-family="${FONT_SANS}" font-size="11.5" font-weight="700" fill="${t.ink}">${escapeXml(truncate(ach.title, 15))}</text>
          <text x="63" y="104" text-anchor="middle" font-family="${FONT_SANS}" font-size="10" fill="${t.inkMuted}">${escapeXml(truncate(ach.subtitle, 18))}</text>

          <!-- Progress Track -->
          <rect x="12" y="116" width="102" height="4.5" rx="2.25" fill="${t.track}"/>
          <rect x="12" y="116" width="${fillW}" height="4.5" rx="2.25" fill="${tier.fg}"/>
          <text x="63" y="133" text-anchor="middle" font-family="${FONT_MONO}" font-size="9.5" fill="${t.inkMuted}">${escapeXml(ach.progressText)}</text>
        </g>`;
    })
    .join("");

  const topLangLine = data.languages
    .slice(0, 4)
    .map((l) => `${l.name} ${l.percent.toFixed(0)}%`)
    .join(" · ");

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 242" width="840" height="242" role="img" aria-label="Developer Achievements and Trophies">
  <rect x="1" y="1" width="838" height="240" rx="14" fill="${t.card}" stroke="${t.border}" stroke-width="1.2"/>

  <!-- Header -->
  <text x="20" y="32" font-family="${FONT_SANS}" font-size="14" font-weight="700" fill="${t.ink}">Achievements &amp; Milestones</text>
  <text x="820" y="32" text-anchor="end" font-family="${FONT_MONO}" font-size="10.5" fill="${t.inkMuted}">auto-unlocked from live GitHub activity</text>
  <line x1="18" y1="44" x2="822" y2="44" stroke="${t.borderSoft}" stroke-width="1"/>

  ${cards}

  <!-- Compact Summary Strip -->
  <text x="20" y="224" font-family="${FONT_MONO}" font-size="10.5" fill="${t.inkMuted}">
    <tspan fill="${t.accent}">★</tspan> ${data.publicRepos} repos · ${data.hasGraphQL ? `${data.totalContributions} contribs (1y)` : `${data.recentPushCommits} recent pushes`} · ${escapeXml(topLangLine)}
  </text>
</svg>`;
}
