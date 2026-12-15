// Bespoke atmospheric SVG illustrations encoded as Data URIs so every <img> works
// cleanly out of the box and can be swapped 1-for-1 with your own .jpg/.png files.

function toDataUri(svg) {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export const ARTWORK = {
  moonlitHero: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 720">
      <defs>
        <radialGradient id="sky" cx="72%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#5e1f3a"/>
          <stop offset="40%" stop-color="#260f1b"/>
          <stop offset="100%" stop-color="#0d060a"/>
        </radialGradient>
        <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffe7ef" stop-opacity="1"/>
          <stop offset="35%" stop-color="#f5ceda" stop-opacity="0.72"/>
          <stop offset="70%" stop-color="#e9a6bb" stop-opacity="0.18"/>
          <stop offset="100%" stop-color="#701f36" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1a0b13"/>
          <stop offset="100%" stop-color="#090407"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="720" fill="url(#sky)"/>
      <g fill="#f5ceda" opacity="0.65">
        <circle cx="140" cy="110" r="1.5"/><circle cx="290" cy="70" r="2"/><circle cx="420" cy="150" r="1.2"/>
        <circle cx="530" cy="95" r="1.8"/><circle cx="640" cy="60" r="1.3"/><circle cx="1010" cy="120" r="1.6"/>
        <circle cx="1110" cy="210" r="1.4"/><circle cx="200" cy="240" r="1.4"/><circle cx="480" cy="220" r="1.2"/>
        <circle cx="880" cy="85" r="2"/><circle cx="950" cy="250" r="1.3"/><circle cx="85" cy="290" r="1.7"/>
      </g>
      <circle cx="870" cy="250" r="230" fill="url(#moonGlow)"/>
      <circle cx="870" cy="250" r="96" fill="#fbe8ee" opacity="0.94"/>
      <circle cx="842" cy="232" r="22" fill="#e9a6bb" opacity="0.18"/>
      <circle cx="905" cy="276" r="30" fill="#e9a6bb" opacity="0.14"/>
      <!-- Glowing city bokeh horizon -->
      <g opacity="0.45">
        <rect x="0" y="485" width="1200" height="235" fill="#12070d"/>
        <circle cx="190" cy="510" r="4" fill="#c9a46a"/><circle cx="240" cy="522" r="3" fill="#e9a6bb"/>
        <circle cx="310" cy="505" r="5" fill="#c9a46a"/><circle cx="430" cy="518" r="3.5" fill="#f5ceda"/>
        <circle cx="540" cy="512" r="4" fill="#c9a46a"/><circle cx="620" cy="524" r="3" fill="#e9a6bb"/>
      </g>
      <!-- Foreground hill & couple silhouette -->
      <path d="M0,560 Q360,490 740,540 T1200,510 L1200,720 L0,720 Z" fill="url(#hill)"/>
      <!-- Tree silhouette on left -->
      <path d="M70,560 C65,420 55,270 25,140 C65,200 95,250 115,310 C130,220 175,160 220,125 C175,200 155,270 140,360 C190,300 245,270 300,255 C235,305 170,375 130,460 L125,570 Z" fill="#0d0509"/>
      <!-- Hanging glowing blossoms -->
      <g fill="#e9a6bb" opacity="0.65">
        <circle cx="145" cy="180" r="5"/><circle cx="185" cy="155" r="6"/><circle cx="235" cy="215" r="4"/>
        <circle cx="110" cy="240" r="5"/><circle cx="270" cy="270" r="4.5"/><circle cx="195" cy="295" r="5"/>
      </g>
      <!-- Couple sitting silhouette under moon -->
      <g fill="#0b0408">
        <ellipse cx="835" cy="500" rx="22" ry="26"/>
        <path d="M808,522 C805,465 865,465 864,522 L875,555 L796,555 Z"/>
        <ellipse cx="888" cy="506" rx="20" ry="24"/>
        <path d="M862,525 C860,472 914,474 914,525 L924,555 L852,555 Z"/>
      </g>
      <!-- Warm fairy dust -->
      <g fill="#c9a46a" opacity="0.72">
        <circle cx="770" cy="460" r="2.2"/><circle cx="940" cy="435" r="2.5"/><circle cx="860" cy="395" r="1.8"/>
        <circle cx="700" cy="410" r="1.8"/><circle cx="1020" cy="470" r="2.2"/>
      </g>
    </svg>
  `),

  lanternWalk: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2d1121"/>
          <stop offset="60%" stop-color="#180a12"/>
          <stop offset="100%" stop-color="#0b0508"/>
        </linearGradient>
        <radialGradient id="glow1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffe6b5" stop-opacity="0.95"/>
          <stop offset="40%" stop-color="#c9a46a" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#c9a46a" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="600" height="500" fill="url(#bg)"/>
      <path d="M0,410 Q300,365 600,410 L600,500 L0,500 Z" fill="#12070d"/>
      <path d="M160,500 L275,380 L325,380 L440,500 Z" fill="#220f19" opacity="0.8"/>
      <circle cx="150" cy="145" r="90" fill="url(#glow1)"/>
      <circle cx="450" cy="165" r="85" fill="url(#glow1)"/>
      <circle cx="300" cy="115" r="70" fill="url(#glow1)"/>
      <rect x="142" y="128" width="16" height="28" rx="6" fill="#ffdf9e"/>
      <rect x="442" y="148" width="16" height="28" rx="6" fill="#ffdf9e"/>
      <rect x="293" y="102" width="14" height="24" rx="5" fill="#ffe6b5"/>
      <g fill="#0c0408">
        <circle cx="282" cy="308" r="15"/><path d="M262,324 C262,324 302,324 302,380 L295,435 L268,435 Z"/>
        <circle cx="318" cy="314" r="14"/><path d="M298,329 C298,329 338,329 338,382 L332,435 L306,435 Z"/>
      </g>
      <g fill="#e9a6bb" opacity="0.5">
        <circle cx="110" cy="240" r="3"/><circle cx="220" cy="210" r="2.5"/><circle cx="390" cy="230" r="3.5"/>
        <circle cx="490" cy="270" r="2.5"/><circle cx="250" cy="150" r="2"/>
      </g>
    </svg>
  `),

  heartHands: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500">
      <defs>
        <radialGradient id="sunset" cx="50%" cy="46%" r="65%">
          <stop offset="0%" stop-color="#f5ceda" stop-opacity="0.95"/>
          <stop offset="32%" stop-color="#a13556" stop-opacity="0.8"/>
          <stop offset="70%" stop-color="#351020"/>
          <stop offset="100%" stop-color="#12070d"/>
        </radialGradient>
      </defs>
      <rect width="600" height="500" fill="url(#sunset)"/>
      <path d="M0,375 Q300,340 600,375 L600,500 L0,500 Z" fill="#170910"/>
      <path d="M300,262 C255,212 205,222 195,260 C186,294 235,332 300,368 C365,332 414,294 405,260 C395,222 345,212 300,262 Z" fill="none" stroke="#fff3f6" stroke-width="5" opacity="0.9"/>
      <path d="M120,380 C160,295 205,245 245,235 C270,228 288,242 298,262 L272,272 C245,258 215,278 195,340 L170,395 Z" fill="#12070c"/>
      <path d="M480,380 C440,295 395,245 355,235 C330,228 312,242 302,262 L328,272 C355,258 385,278 405,340 L430,395 Z" fill="#12070c"/>
      <g fill="#f5ceda" opacity="0.65">
        <circle cx="95" cy="95" r="2.2"/><circle cx="510" cy="115" r="2.5"/><circle cx="300" cy="80" r="3"/>
      </g>
    </svg>
  `),

  starryBalcony: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500">
      <defs>
        <radialGradient id="night" cx="50%" cy="25%" r="80%">
          <stop offset="0%" stop-color="#47182d"/>
          <stop offset="55%" stop-color="#190b13"/>
          <stop offset="100%" stop-color="#0b0508"/>
        </radialGradient>
      </defs>
      <rect width="600" height="500" fill="url(#night)"/>
      <circle cx="455" cy="118" r="46" fill="#fbe9ef" opacity="0.92"/>
      <circle cx="436" cy="108" r="42" fill="#2f101f" opacity="0.88"/>
      <g fill="#f5ceda" opacity="0.8">
        <circle cx="110" cy="85" r="2"/><circle cx="185" cy="130" r="1.5"/><circle cx="265" cy="65" r="2.4"/>
        <circle cx="330" cy="145" r="1.5"/><circle cx="145" cy="195" r="1.8"/><circle cx="520" cy="195" r="2"/>
      </g>
      <!-- String lights across top -->
      <path d="M0,45 Q150,95 300,55 T600,45" fill="none" stroke="#c9a46a" stroke-width="1.5" opacity="0.6"/>
      <g fill="#ffe7b8">
        <circle cx="80" cy="68" r="5"/><circle cx="170" cy="76" r="5"/><circle cx="260" cy="61" r="5"/>
        <circle cx="350" cy="66" r="5"/><circle cx="440" cy="75" r="5"/><circle cx="525" cy="58" r="5"/>
      </g>
      <rect x="0" y="385" width="600" height="115" fill="#11060c"/>
      <g stroke="#3d1727" stroke-width="4">
        <line x1="40" y1="385" x2="40" y2="500"/><line x1="120" y1="385" x2="120" y2="500"/>
        <line x1="200" y1="385" x2="200" y2="500"/><line x1="400" y1="385" x2="400" y2="500"/>
        <line x1="480" y1="385" x2="480" y2="500"/><line x1="560" y1="385" x2="560" y2="500"/>
      </g>
      <g fill="#0c0408">
        <circle cx="278" cy="272" r="17"/><path d="M252,292 C252,292 302,292 302,385 L252,385 Z"/>
        <circle cx="322" cy="280" r="16"/><path d="M298,298 C298,298 345,298 345,385 L298,385 Z"/>
      </g>
    </svg>
  `),

  cafeRain: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500">
      <defs>
        <linearGradient id="cafeBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#3a1626"/>
          <stop offset="55%" stop-color="#1b0c14"/>
          <stop offset="100%" stop-color="#0d0609"/>
        </linearGradient>
      </defs>
      <rect width="600" height="500" fill="url(#cafeBg)"/>
      <!-- Warm window bokeh -->
      <circle cx="150" cy="145" r="42" fill="#c9a46a" opacity="0.22"/>
      <circle cx="265" cy="120" r="28" fill="#e9a6bb" opacity="0.24"/>
      <circle cx="445" cy="160" r="48" fill="#c9a46a" opacity="0.18"/>
      <!-- Rain streaks -->
      <g stroke="#f5ceda" stroke-width="1.2" opacity="0.22">
        <line x1="90" y1="40" x2="72" y2="120"/><line x1="190" y1="60" x2="170" y2="160"/>
        <line x1="340" y1="30" x2="322" y2="130"/><line x1="490" y1="75" x2="472" y2="175"/>
      </g>
      <!-- Wooden table -->
      <rect x="0" y="345" width="600" height="155" fill="#1f0e16"/>
      <!-- Two warm coffee cups -->
      <ellipse cx="220" cy="368" rx="46" ry="12" fill="#e8d6c5" opacity="0.85"/>
      <path d="M188,322 L252,322 L244,366 C236,374 204,374 196,366 Z" fill="#f2e4d7"/>
      <ellipse cx="378" cy="374" rx="46" ry="12" fill="#e8d6c5" opacity="0.85"/>
      <path d="M346,328 L410,328 L402,372 C394,380 362,380 354,372 Z" fill="#f2e4d7"/>
      <!-- Steam hearts -->
      <path d="M220,295 C208,270 232,255 220,230" fill="none" stroke="#f5ceda" stroke-width="2.5" opacity="0.55" stroke-linecap="round"/>
      <path d="M378,300 C390,275 366,260 378,235" fill="none" stroke="#f5ceda" stroke-width="2.5" opacity="0.55" stroke-linecap="round"/>
      <!-- Candle -->
      <rect x="290" y="302" width="20" height="45" rx="3" fill="#e8d6c5"/>
      <ellipse cx="300" cy="292" rx="6" ry="11" fill="#ffd98c"/>
      <circle cx="300" cy="292" r="28" fill="#c9a46a" opacity="0.28"/>
    </svg>
  `),

  roseGarden: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500">
      <defs>
        <radialGradient id="rg" cx="50%" cy="40%" r="70%">
          <stop offset="0%" stop-color="#6e1e36"/>
          <stop offset="55%" stop-color="#270c16"/>
          <stop offset="100%" stop-color="#0d0509"/>
        </radialGradient>
      </defs>
      <rect width="600" height="500" fill="url(#rg)"/>
      <g opacity="0.9">
        <circle cx="165" cy="185" r="56" fill="#701f36"/>
        <circle cx="165" cy="185" r="38" fill="#922847"/>
        <circle cx="165" cy="185" r="20" fill="#b83a5e"/>
        <circle cx="425" cy="160" r="64" fill="#631a2f"/>
        <circle cx="425" cy="160" r="42" fill="#882442"/>
        <circle cx="425" cy="160" r="22" fill="#b83a5e"/>
        <circle cx="300" cy="290" r="78" fill="#7a203b"/>
        <circle cx="300" cy="290" r="52" fill="#9c2c4d"/>
        <circle cx="300" cy="290" r="28" fill="#c94b6f"/>
      </g>
      <g fill="#f5ceda" opacity="0.7">
        <circle cx="220" cy="120" r="2.5"/><circle cx="360" cy="95" r="3"/><circle cx="490" cy="270" r="2.5"/>
        <circle cx="110" cy="320" r="3"/><circle cx="290" cy="160" r="2"/>
      </g>
    </svg>
  `),

  goldenEmbrace: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 500">
      <defs>
        <radialGradient id="goldSun" cx="50%" cy="48%" r="65%">
          <stop offset="0%" stop-color="#ffe0ad"/>
          <stop offset="35%" stop-color="#c97e6a"/>
          <stop offset="72%" stop-color="#4e182c"/>
          <stop offset="100%" stop-color="#12070c"/>
        </radialGradient>
      </defs>
      <rect width="600" height="500" fill="url(#goldSun)"/>
      <circle cx="300" cy="240" r="78" fill="#ffebc4" opacity="0.45"/>
      <path d="M0,388 Q300,350 600,388 L600,500 L0,500 Z" fill="#13060c"/>
      <g fill="#0e0409">
        <circle cx="286" cy="248" r="22"/><circle cx="318" cy="256" r="20"/>
        <path d="M248,390 C252,300 278,274 304,274 C332,274 352,302 356,390 Z"/>
      </g>
      <g fill="#ffdca8" opacity="0.7">
        <circle cx="170" cy="190" r="3"/><circle cx="430" cy="180" r="2.5"/><circle cx="225" cy="145" r="2"/>
      </g>
    </svg>
  `),

  albumMidnight: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs>
        <radialGradient id="am" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stop-color="#e9a6bb" stop-opacity="0.75"/>
          <stop offset="45%" stop-color="#6e1e36"/>
          <stop offset="100%" stop-color="#10080c"/>
        </radialGradient>
      </defs>
      <rect width="400" height="400" fill="url(#am)"/>
      <circle cx="200" cy="140" r="46" fill="#fbeaf0" opacity="0.9"/>
      <path d="M0,285 Q200,255 400,285 L400,400 L0,400 Z" fill="#10060a"/>
      <circle cx="185" cy="248" r="14" fill="#090306"/>
      <circle cx="215" cy="252" r="13" fill="#090306"/>
      <path d="M168,288 C170,262 230,262 232,288 Z" fill="#090306"/>
    </svg>
  `),

  albumVelvet: toDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <defs>
        <linearGradient id="av" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#8b2946"/>
          <stop offset="50%" stop-color="#3b1020"/>
          <stop offset="100%" stop-color="#12070c"/>
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#av)"/>
      <circle cx="200" cy="200" r="112" fill="none" stroke="#c9a46a" stroke-width="1.5" opacity="0.65"/>
      <path d="M200,152 C174,122 132,135 132,172 C132,212 200,254 200,254 C200,254 268,212 268,172 C268,135 226,122 200,152 Z" fill="#e9a6bb" opacity="0.85"/>
    </svg>
  `),
};
