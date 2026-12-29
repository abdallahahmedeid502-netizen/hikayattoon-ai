import type { Character } from '../types';

export function createCharacterSvgDataUrl(
  type: 'zaid' | 'salma' | 'hakim' | 'farfour' | 'generic',
  name: string,
  primaryColor: string,
  secondaryColor: string
): string {
  let innerArt = '';

  if (type === 'zaid') {
    // Boy with emerald green hoodie, brown curls, hazel eyes
    innerArt = `
      <defs>
        <radialGradient id="bgGlow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#34d399" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="#064e3b" stop-opacity="0.8"/>
        </radialGradient>
        <linearGradient id="hoodieGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#10b981"/>
          <stop offset="100%" stop-color="#047857"/>
        </linearGradient>
        <linearGradient id="skinGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#fed7aa"/>
          <stop offset="100%" stop-color="#fba867"/>
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#bgGlow)" rx="32"/>
      <!-- Background magical particles -->
      <circle cx="80" cy="90" r="4" fill="#6ee7b7" opacity="0.6"/>
      <circle cx="320" cy="110" r="6" fill="#fde047" opacity="0.5"/>
      <circle cx="70" cy="310" r="5" fill="#fde047" opacity="0.4"/>
      <!-- Hoodie Shoulders -->
      <path d="M 90 400 C 100 290, 160 270, 200 270 C 240 270, 300 290, 310 400 Z" fill="url(#hoodieGrad)"/>
      <path d="M 170 270 L 200 320 L 230 270 Z" fill="#065f46"/>
      <!-- Neck -->
      <rect x="180" y="230" width="40" height="45" rx="10" fill="url(#skinGrad)"/>
      <!-- Ears -->
      <circle cx="130" cy="190" r="16" fill="url(#skinGrad)"/>
      <circle cx="270" cy="190" r="16" fill="url(#skinGrad)"/>
      <!-- Head Base -->
      <ellipse cx="200" cy="185" rx="65" ry="70" fill="url(#skinGrad)"/>
      <!-- Hair curls -->
      <path d="M 130 160 C 130 110, 170 100, 200 100 C 240 100, 275 110, 275 160 C 265 140, 250 135, 230 140 C 210 130, 180 135, 170 145 C 150 140, 135 150, 130 160 Z" fill="#451a03"/>
      <circle cx="150" cy="120" r="18" fill="#451a03"/>
      <circle cx="180" cy="105" r="20" fill="#451a03"/>
      <circle cx="215" cy="105" r="20" fill="#451a03"/>
      <circle cx="245" cy="115" r="19" fill="#451a03"/>
      <!-- Eyes & Brows -->
      <ellipse cx="175" cy="180" rx="12" ry="14" fill="#ffffff"/>
      <ellipse cx="225" cy="180" rx="12" ry="14" fill="#ffffff"/>
      <circle cx="177" cy="180" r="8" fill="#78350f"/>
      <circle cx="223" cy="180" r="8" fill="#78350f"/>
      <circle cx="175" cy="177" r="3" fill="#ffffff"/>
      <circle cx="221" cy="177" r="3" fill="#ffffff"/>
      <path d="M 160 160 Q 175 152 190 160" stroke="#451a03" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M 210 160 Q 225 152 240 160" stroke="#451a03" stroke-width="4" stroke-linecap="round" fill="none"/>
      <!-- Cute Nose & Cheeks -->
      <circle cx="150" cy="195" r="10" fill="#f87171" opacity="0.4"/>
      <circle cx="250" cy="195" r="10" fill="#f87171" opacity="0.4"/>
      <path d="M 197 190 Q 200 196 203 190" stroke="#c2410c" stroke-width="3" stroke-linecap="round" fill="none"/>
      <!-- Cheerful Smile -->
      <path d="M 185 210 Q 200 228 215 210" stroke="#991b1b" stroke-width="4" stroke-linecap="round" fill="#be123c"/>
      <!-- Label Banner -->
      <rect x="50" y="340" width="300" height="42" rx="21" fill="rgba(15, 23, 42, 0.85)" stroke="#10b981" stroke-width="2"/>
      <text x="200" y="367" fill="#ffffff" font-family="'Cairo', sans-serif" font-weight="bold" font-size="20" text-anchor="middle">زيد (البطل المستكشف)</text>
    `;
  } else if (type === 'salma') {
    // Girl with yellow daisy hair clip, twin braids, turquoise sweater
    innerArt = `
      <defs>
        <radialGradient id="salmaBg" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#f472b6" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="#831843" stop-opacity="0.8"/>
        </radialGradient>
        <linearGradient id="salmaSweater" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#06b6d4"/>
          <stop offset="100%" stop-color="#0e7490"/>
        </linearGradient>
        <linearGradient id="salmaSkin" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffedd5"/>
          <stop offset="100%" stop-color="#fed7aa"/>
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill="url(#salmaBg)" rx="32"/>
      <circle cx="70" cy="80" r="5" fill="#f472b6" opacity="0.6"/>
      <circle cx="330" cy="120" r="7" fill="#fde047" opacity="0.7"/>
      <!-- Braids behind -->
      <ellipse cx="120" cy="240" rx="16" ry="50" fill="#292524" transform="rotate(10 120 240)"/>
      <ellipse cx="280" cy="240" rx="16" ry="50" fill="#292524" transform="rotate(-10 280 240)"/>
      <!-- Sweater Shoulders -->
      <path d="M 90 400 C 100 290, 160 270, 200 270 C 240 270, 300 290, 310 400 Z" fill="url(#salmaSweater)"/>
      <!-- Collar -->
      <circle cx="200" cy="270" r="22" fill="#ffffff"/>
      <!-- Neck -->
      <rect x="183" y="230" width="34" height="40" rx="8" fill="url(#salmaSkin)"/>
      <!-- Head -->
      <ellipse cx="200" cy="180" rx="62" ry="68" fill="url(#salmaSkin)"/>
      <!-- Hair Top & Bangs -->
      <path d="M 130 160 C 130 95, 270 95, 270 160 C 250 130, 220 120, 200 130 C 180 120, 150 130, 130 160 Z" fill="#292524"/>
      <!-- Daisy Hair Clip -->
      <g transform="translate(145, 120)">
        <circle cx="0" cy="0" r="8" fill="#facc15"/>
        <circle cx="-10" cy="0" r="6" fill="#ffffff"/>
        <circle cx="10" cy="0" r="6" fill="#ffffff"/>
        <circle cx="0" cy="-10" r="6" fill="#ffffff"/>
        <circle cx="0" cy="10" r="6" fill="#ffffff"/>
      </g>
      <!-- Big Sparkly Eyes -->
      <ellipse cx="175" cy="178" rx="13" ry="15" fill="#ffffff"/>
      <ellipse cx="225" cy="178" rx="13" ry="15" fill="#ffffff"/>
      <circle cx="177" cy="178" r="8" fill="#0284c7"/>
      <circle cx="223" cy="178" r="8" fill="#0284c7"/>
      <circle cx="174" cy="174" r="4" fill="#ffffff"/>
      <circle cx="220" cy="174" r="4" fill="#ffffff"/>
      <!-- Eyelashes -->
      <path d="M 162 165 L 157 160" stroke="#292524" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M 238 165 L 243 160" stroke="#292524" stroke-width="2.5" stroke-linecap="round"/>
      <!-- Rosy Cheeks -->
      <circle cx="150" cy="192" r="12" fill="#fb7185" opacity="0.5"/>
      <circle cx="250" cy="192" r="12" fill="#fb7185" opacity="0.5"/>
      <!-- Smile -->
      <path d="M 188 208 Q 200 222 212 208" stroke="#be123c" stroke-width="3.5" stroke-linecap="round" fill="#e11d48"/>
      <!-- Label -->
      <rect x="60" y="340" width="280" height="42" rx="21" fill="rgba(15, 23, 42, 0.85)" stroke="#06b6d4" stroke-width="2"/>
      <text x="200" y="367" fill="#ffffff" font-family="'Cairo', sans-serif" font-weight="bold" font-size="20" text-anchor="middle">سلمى (الفتاة الذكية)</text>
    `;
  } else if (type === 'hakim') {
    // Grandpa with white beard, spectacles, cream thobe & embroidered vest
    innerArt = `
      <defs>
        <radialGradient id="hakimBg" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="#451a03" stop-opacity="0.9"/>
        </radialGradient>
      </defs>
      <rect width="400" height="400" fill="url(#hakimBg)" rx="32"/>
      <!-- Vest & Thobe -->
      <path d="M 80 400 C 90 280, 160 260, 200 260 C 240 260, 310 280, 320 400 Z" fill="#fef3c7"/>
      <path d="M 110 400 C 120 300, 160 280, 185 280 L 175 400 Z" fill="#78350f"/>
      <path d="M 290 400 C 280 300, 240 280, 215 280 L 225 400 Z" fill="#78350f"/>
      <!-- Head -->
      <ellipse cx="200" cy="170" rx="60" ry="65" fill="#fde68a"/>
      <!-- White Hair & Silver Beard -->
      <path d="M 140 140 C 140 85, 260 85, 260 140 C 265 180, 255 260, 200 260 C 145 260, 135 180, 140 140 Z" fill="#f1f5f9"/>
      <!-- Face opening in beard -->
      <ellipse cx="200" cy="165" rx="46" ry="48" fill="#fde68a"/>
      <!-- Kind Eyes -->
      <path d="M 170 162 Q 180 155 190 162" stroke="#451a03" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M 210 162 Q 220 155 230 162" stroke="#451a03" stroke-width="4" stroke-linecap="round" fill="none"/>
      <!-- Spectacles -->
      <circle cx="180" cy="165" r="16" fill="rgba(255, 255, 255, 0.4)" stroke="#b45309" stroke-width="3"/>
      <circle cx="220" cy="165" r="16" fill="rgba(255, 255, 255, 0.4)" stroke="#b45309" stroke-width="3"/>
      <line x1="196" y1="165" x2="204" y2="165" stroke="#b45309" stroke-width="3"/>
      <!-- Big Moustache -->
      <path d="M 170 190 Q 200 178 200 195 Q 200 178 230 190 Q 200 215 170 190 Z" fill="#e2e8f0"/>
      <!-- Label -->
      <rect x="60" y="340" width="280" height="42" rx="21" fill="rgba(15, 23, 42, 0.85)" stroke="#f59e0b" stroke-width="2"/>
      <text x="200" y="367" fill="#ffffff" font-family="'Cairo', sans-serif" font-weight="bold" font-size="20" text-anchor="middle">الجد حكيم (الحكيم الطيب)</text>
    `;
  } else if (type === 'farfour') {
    // Cartoon Rabbit with floppy ears and blue bow tie
    innerArt = `
      <defs>
        <radialGradient id="farfourBg" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="#0369a1" stop-opacity="0.8"/>
        </radialGradient>
      </defs>
      <rect width="400" height="400" fill="url(#farfourBg)" rx="32"/>
      <!-- Big Rabbit Ears -->
      <g transform="translate(150, 40) rotate(-12)">
        <ellipse cx="0" cy="50" rx="18" ry="60" fill="#f8fafc"/>
        <ellipse cx="0" cy="55" rx="10" ry="45" fill="#f472b6"/>
      </g>
      <g transform="translate(250, 40) rotate(12)">
        <ellipse cx="0" cy="50" rx="18" ry="60" fill="#f8fafc"/>
        <ellipse cx="0" cy="55" rx="10" ry="45" fill="#f472b6"/>
      </g>
      <!-- Body -->
      <ellipse cx="200" cy="330" rx="75" ry="60" fill="#f8fafc"/>
      <!-- Blue Bow Tie -->
      <polygon points="175,255 195,265 175,275" fill="#3b82f6"/>
      <polygon points="225,255 205,265 225,275" fill="#3b82f6"/>
      <circle cx="200" cy="265" r="7" fill="#1d4ed8"/>
      <!-- Head -->
      <circle cx="200" cy="185" r="68" fill="#f8fafc"/>
      <!-- Cheeks -->
      <circle cx="160" cy="205" r="14" fill="#fda4af" opacity="0.6"/>
      <circle cx="240" cy="205" r="14" fill="#fda4af" opacity="0.6"/>
      <!-- Big cartoon eyes -->
      <ellipse cx="175" cy="175" rx="12" ry="16" fill="#1e293b"/>
      <ellipse cx="225" cy="175" rx="12" ry="16" fill="#1e293b"/>
      <circle cx="178" cy="170" r="5" fill="#ffffff"/>
      <circle cx="228" cy="170" r="5" fill="#ffffff"/>
      <!-- Pink Nose -->
      <polygon points="193,195 207,195 200,203" fill="#fb7185"/>
      <!-- Mouth & Tooth -->
      <path d="M 193 205 Q 200 215 207 205" stroke="#475569" stroke-width="3" fill="none"/>
      <rect x="196" y="210" width="8" height="8" rx="2" fill="#ffffff" stroke="#cbd5e1" stroke-width="1"/>
      <!-- Label -->
      <rect x="60" y="340" width="280" height="42" rx="21" fill="rgba(15, 23, 42, 0.85)" stroke="#38bdf8" stroke-width="2"/>
      <text x="200" y="367" fill="#ffffff" font-family="'Cairo', sans-serif" font-weight="bold" font-size="20" text-anchor="middle">الأرنب فرفور (المرح الذكي)</text>
    `;
  } else {
    innerArt = `
      <rect width="400" height="400" fill="#1e1b4b" rx="32"/>
      <circle cx="200" cy="170" r="70" fill="${primaryColor}"/>
      <path d="M 100 370 C 110 270, 160 250, 200 250 C 240 250, 290 270, 300 370 Z" fill="${secondaryColor}"/>
      <rect x="60" y="340" width="280" height="42" rx="21" fill="rgba(15, 23, 42, 0.85)" stroke="${primaryColor}" stroke-width="2"/>
      <text x="200" y="367" fill="#ffffff" font-family="'Cairo', sans-serif" font-weight="bold" font-size="20" text-anchor="middle">${name}</text>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">${innerArt}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const INITIAL_CHARACTERS: Character[] = [
  {
    id: 'char_zaid',
    name: 'زيد',
    role: 'المستكشف الصغير الشجاع',
    voiceName: 'Puck', // Energetic, youthful voice
    visualDNA: 'Pixar 3D storybook animation style, 8-year-old Arab boy explorer named Zaid, cheerful expression with warm hazel eyes, messy dark brown curls, wearing an emerald green hooded sweater, beige cargo shorts, carrying a small brown leather explorer satchel across his chest. Clean cinematic studio lighting, highly detailed 3D render.',
    masterReferenceImage: createCharacterSvgDataUrl('zaid', 'زيد', '#10b981', '#065f46'),
    createdAt: 1700000000000,
  },
  {
    id: 'char_salma',
    name: 'سلمى',
    role: 'الفتاة الذكية المحبة للعلوم',
    voiceName: 'Kore', // Sweet, curious young girl voice
    visualDNA: 'Pixar 3D storybook animation style, 7-year-old Arab girl named Salma, sparkling large blue eyes, two neat dark braids tied with ribbon, a bright yellow daisy hair flower clip above her right ear, wearing a turquoise knit sweater with white collar and dark blue denim skirt. Friendly and inquisitive expression, clean cinematic storybook 3D render.',
    masterReferenceImage: createCharacterSvgDataUrl('salma', 'سلمى', '#06b6d4', '#0e7490'),
    createdAt: 1700000001000,
  },
  {
    id: 'char_hakim',
    name: 'الجد حكيم',
    role: 'الجد الحكيم صاحب القصص العجيبة',
    voiceName: 'Fenrir', // Deep, warm, comforting grandfather voice
    visualDNA: 'Pixar 3D storybook animation style, kindly 68-year-old Arab grandfather named Grandpa Hakim, gentle smiling eyes with crinkles, neat full silver-white beard and mustache, small round bronze spectacles resting on his nose, wearing a rich caramel-brown embroidered vest over a crisp cream thobe. Warm grandfatherly posture, 3D character design.',
    masterReferenceImage: createCharacterSvgDataUrl('hakim', 'الجد حكيم', '#f59e0b', '#78350f'),
    createdAt: 1700000002000,
  },
  {
    id: 'char_farfour',
    name: 'الأرنب فرفور',
    role: 'الأرنب المرح رفيق المغامرات',
    voiceName: 'Zephyr', // High-pitched, playful anthropomorphic voice
    visualDNA: 'Pixar 3D animated cute anthropomorphic white rabbit named Farfour, tall floppy ears with pink inner lining, big expressive cartoon brown eyes, bright royal-blue bow tie around his neck, tiny orange carrot backpack, standing on two paws in a curious pose, joyful cartoon expression.',
    masterReferenceImage: createCharacterSvgDataUrl('farfour', 'الأرنب فرفور', '#38bdf8', '#0369a1'),
    createdAt: 1700000003000,
  },
];
