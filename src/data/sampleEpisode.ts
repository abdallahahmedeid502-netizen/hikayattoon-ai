import type { Episode } from '../types';

export function createStorybookSceneSvg(sceneType: 'attic_chest' | 'forest_path' | 'ancient_door' | 'treasure_library' | 'happy_moral'): string {
  let content = '';

  if (sceneType === 'attic_chest') {
    // Cozy sunlit attic with wooden beams, dust motes, and a glowing chest
    content = `
      <defs>
        <linearGradient id="atticWall" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#3b2d54"/>
          <stop offset="100%" stop-color="#1e152a"/>
        </linearGradient>
        <linearGradient id="sunBeam" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#fef08a" stop-opacity="0.6"/>
          <stop offset="100%" stop-color="#ca8a04" stop-opacity="0.0"/>
        </linearGradient>
        <linearGradient id="chestWood" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#78350f"/>
          <stop offset="50%" stop-color="#b45309"/>
          <stop offset="100%" stop-color="#451a03"/>
        </linearGradient>
      </defs>
      <rect width="960" height="540" fill="url(#atticWall)"/>
      <!-- Wooden roof beams -->
      <polygon points="0,0 960,0 960,60 0,140" fill="#2d1e18"/>
      <polygon points="120,0 200,0 80,260 0,260" fill="#3e2723"/>
      <polygon points="520,0 600,0 750,300 680,300" fill="#3e2723"/>
      <!-- Window with warm golden sun rays -->
      <polygon points="780,40 920,80 920,240 780,200" fill="#fef9c3" opacity="0.85"/>
      <polygon points="780,40 920,80 400,540 100,540" fill="url(#sunBeam)"/>
      <!-- Floor planks -->
      <polygon points="0,380 960,380 960,540 0,540" fill="#451a03"/>
      <line x1="0" y1="430" x2="960" y2="430" stroke="#270e02" stroke-width="3"/>
      <line x1="0" y1="485" x2="960" y2="485" stroke="#270e02" stroke-width="3"/>
      <!-- Floating golden dust motes -->
      <circle cx="450" cy="220" r="3" fill="#fef08a" opacity="0.8"/>
      <circle cx="520" cy="180" r="4" fill="#fef08a" opacity="0.9"/>
      <circle cx="620" cy="280" r="2.5" fill="#fef08a" opacity="0.7"/>
      <circle cx="380" cy="310" r="3" fill="#fef08a" opacity="0.8"/>
      <!-- The mysterious chest -->
      <rect x="360" y="320" width="240" height="130" rx="16" fill="url(#chestWood)"/>
      <path d="M 350 320 Q 480 270 610 320 Z" fill="#92400e" stroke="#f59e0b" stroke-width="4"/>
      <!-- Golden bands & glowing lock -->
      <rect x="410" y="320" width="16" height="130" fill="#f59e0b"/>
      <rect x="534" y="320" width="16" height="130" fill="#f59e0b"/>
      <circle cx="480" cy="360" r="22" fill="#fbbf24"/>
      <circle cx="480" cy="360" r="35" fill="#fef08a" opacity="0.35"/>
      <path d="M 475 350 L 485 350 L 487 368 L 473 368 Z" fill="#78350f"/>
      <circle cx="480" cy="372" r="4" fill="#78350f"/>
      <!-- Zaid watching curiously from side -->
      <g transform="translate(140, 240)">
        <ellipse cx="60" cy="140" rx="35" ry="40" fill="#10b981"/>
        <ellipse cx="60" cy="60" rx="28" ry="30" fill="#fed7aa"/>
        <path d="M 35 50 C 35 25, 85 25, 85 50 Z" fill="#451a03"/>
        <circle cx="70" cy="58" r="4" fill="#451a03"/>
      </g>
    `;
  } else if (sceneType === 'forest_path') {
    // Enchanted vibrant fairy tale forest with glowing mushrooms
    content = `
      <defs>
        <linearGradient id="forestSky" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#064e3b"/>
          <stop offset="60%" stop-color="#047857"/>
          <stop offset="100%" stop-color="#34d399"/>
        </linearGradient>
      </defs>
      <rect width="960" height="540" fill="url(#forestSky)"/>
      <!-- Distant rolling hills -->
      <path d="M 0 350 Q 240 280 480 340 T 960 310 L 960 540 L 0 540 Z" fill="#065f46" opacity="0.7"/>
      <!-- Fairy tale trees -->
      <rect x="120" y="140" width="45" height="300" rx="10" fill="#451a03"/>
      <ellipse cx="140" cy="140" rx="90" ry="80" fill="#047857"/>
      <ellipse cx="140" cy="100" rx="65" ry="55" fill="#10b981"/>
      <rect x="780" y="160" width="55" height="280" rx="10" fill="#451a03"/>
      <ellipse cx="805" cy="150" rx="95" ry="85" fill="#047857"/>
      <ellipse cx="805" cy="110" rx="70" ry="60" fill="#10b981"/>
      <!-- Winding cobblestone path -->
      <path d="M 380 540 Q 460 440 480 390 Q 500 360 520 330 L 560 330 Q 530 380 500 440 L 580 540 Z" fill="#fde68a" opacity="0.9"/>
      <!-- Glowing magical mushrooms -->
      <ellipse cx="260" cy="460" rx="18" ry="12" fill="#f43f5e"/>
      <rect x="256" y="460" width="8" height="20" rx="4" fill="#f8fafc"/>
      <circle cx="260" cy="455" r="3" fill="#ffffff"/>
      <circle cx="260" cy="460" r="30" fill="#f43f5e" opacity="0.3"/>
      <!-- Salma & Zaid walking together -->
      <g transform="translate(420, 310)">
        <ellipse cx="30" cy="90" rx="18" ry="25" fill="#10b981"/>
        <circle cx="30" cy="50" r="15" fill="#fed7aa"/>
        <ellipse cx="75" cy="95" rx="16" ry="22" fill="#06b6d4"/>
        <circle cx="75" cy="55" r="14" fill="#ffedd5"/>
      </g>
    `;
  } else if (sceneType === 'ancient_door') {
    // Ancient stone carved door covered in vines and carved runes
    content = `
      <defs>
        <radialGradient id="caveGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#6366f1" stop-opacity="0.4"/>
          <stop offset="100%" stop-color="#0f172a" stop-opacity="0.95"/>
        </radialGradient>
      </defs>
      <rect width="960" height="540" fill="#090d16"/>
      <rect width="960" height="540" fill="url(#caveGlow)"/>
      <!-- Rock cliff face -->
      <path d="M 0 0 L 260 0 L 220 540 L 0 540 Z" fill="#1e293b"/>
      <path d="M 700 0 L 960 0 L 960 540 L 740 540 Z" fill="#1e293b"/>
      <!-- Grand stone archway -->
      <path d="M 280 540 L 280 240 Q 480 120 680 240 L 680 540 Z" fill="#334155" stroke="#475569" stroke-width="8"/>
      <!-- Carved wooden door -->
      <path d="M 305 540 L 305 255 Q 480 150 655 255 L 655 540 Z" fill="#451a03"/>
      <!-- Golden Keyhole glowing brightly -->
      <circle cx="480" cy="340" r="32" fill="#f59e0b"/>
      <circle cx="480" cy="340" r="70" fill="#fef08a" opacity="0.35"/>
      <polygon points="475,325 485,325 490,355 470,355" fill="#78350f"/>
      <circle cx="480" cy="360" r="6" fill="#78350f"/>
      <!-- Magic Sparkles radiating -->
      <circle cx="420" cy="300" r="5" fill="#fde047"/>
      <circle cx="540" cy="290" r="4" fill="#67e8f9"/>
      <circle cx="490" cy="260" r="6" fill="#fde047"/>
      <circle cx="450" cy="400" r="3.5" fill="#a855f7"/>
      <!-- Grandpa Hakim with lantern -->
      <g transform="translate(680, 260)">
        <ellipse cx="60" cy="140" rx="26" ry="45" fill="#fef3c7"/>
        <circle cx="60" cy="65" r="22" fill="#fde68a"/>
        <!-- Lantern -->
        <rect x="10" y="110" width="20" height="30" rx="4" fill="#d97706"/>
        <circle cx="20" cy="125" r="18" fill="#fef08a" opacity="0.6"/>
      </g>
    `;
  } else if (sceneType === 'treasure_library') {
    // Wonderous glowing library filled with ancient scrolls and friendly animals
    content = `
      <defs>
        <radialGradient id="libGlow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="#1e1b4b" stop-opacity="0.9"/>
        </radialGradient>
      </defs>
      <rect width="960" height="540" fill="url(#libGlow)"/>
      <!-- Bookshelves all around -->
      <rect x="60" y="60" width="180" height="420" fill="#451a03" stroke="#78350f" stroke-width="4"/>
      <rect x="720" y="60" width="180" height="420" fill="#451a03" stroke="#78350f" stroke-width="4"/>
      <!-- Colorful book rows -->
      <rect x="80" y="90" width="140" height="25" fill="#ef4444"/>
      <rect x="80" y="125" width="140" height="25" fill="#3b82f6"/>
      <rect x="80" y="160" width="140" height="25" fill="#10b981"/>
      <rect x="740" y="90" width="140" height="25" fill="#8b5cf6"/>
      <rect x="740" y="125" width="140" height="25" fill="#f59e0b"/>
      <rect x="740" y="160" width="140" height="25" fill="#06b6d4"/>
      <!-- Center magical pedestal with glowing book -->
      <polygon points="400,540 560,540 530,340 430,340" fill="#64748b"/>
      <ellipse cx="480" cy="340" rx="60" ry="18" fill="#94a3b8"/>
      <!-- Open glowing book -->
      <polygon points="440,320 480,325 480,285 440,280" fill="#fef08a"/>
      <polygon points="520,320 480,325 480,285 520,280" fill="#fef08a"/>
      <!-- Light burst from book -->
      <polygon points="480,285 360,100 600,100" fill="#fef08a" opacity="0.3"/>
      <!-- Farfour rabbit happily reading -->
      <g transform="translate(320, 360)">
        <ellipse cx="40" cy="70" rx="22" ry="25" fill="#f8fafc"/>
        <circle cx="40" cy="30" r="18" fill="#f8fafc"/>
        <ellipse cx="32" cy="5" rx="5" ry="18" fill="#f8fafc"/>
        <ellipse cx="48" cy="5" rx="5" ry="18" fill="#f8fafc"/>
      </g>
    `;
  } else {
    // Happy ending celebration with glowing stars
    content = `
      <defs>
        <radialGradient id="endGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#a855f7" stop-opacity="0.3"/>
          <stop offset="100%" stop-color="#090d16" stop-opacity="0.95"/>
        </radialGradient>
      </defs>
      <rect width="960" height="540" fill="url(#endGlow)"/>
      <!-- Big Golden Star in center -->
      <g transform="translate(480, 180) scale(1.4)">
        <polygon points="0,-40 12,-12 42,-12 18,6 26,35 0,18 -26,35 -18,6 -42,-12 -12,-12" fill="#fbbf24"/>
        <circle cx="0" cy="0" r="55" fill="#fef08a" opacity="0.2"/>
      </g>
      <!-- All characters gathered happily -->
      <text x="480" y="300" fill="#fef08a" font-family="'Cairo', sans-serif" font-weight="800" font-size="34" text-anchor="middle">العِلمُ هُوَ الكَنزُ الأَعظَم</text>
      <text x="480" y="350" fill="#94a3b8" font-family="'Tajawal', sans-serif" font-weight="500" font-size="20" text-anchor="middle">وهكذا تعلّم زيد وسَلمى أنّ المعرفة مفتاحُ كلّ الأبواب</text>
    `;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 540" width="960" height="540">${content}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SAMPLE_EPISODE: Episode = {
  id: 'episode_golden_key',
  title: 'سِرُّ المِفْتَاحِ الذَّهَبِيِّ',
  storyIdea: 'زيد وسلمى يعثران على مفتاح ذهبي قديم في علّية الجد حكيم، ويخوضان مغامرة شيقة في الغابة العجيبة ليكتشفا أن أعظم كنز في العالم ليس الذهب، بل العلم والمعرفة.',
  storySummary: 'في يوم مشمس، كان زيد وسلمى يستكشفان علّية منزل الجد حكيم، حتى وجدا صندوقاً خشبياً قديماً يلمع فيه مفتاح ذهبي غامض...',
  moralOfStory: 'العِلمُ وَالمَعرِفَةُ هُمَا أَعظَمُ كَنزٍ فِي الحَيَاةِ، وَبِالتَّعَاوُنِ نَصِلُ إِلى الحَقِيقَةِ.',
  aspectRatio: '16:9',
  targetSceneCount: 5,
  activeCharacterIds: ['char_zaid', 'char_salma', 'char_hakim', 'char_farfour'],
  createdAt: 1700000000000,
  updatedAt: 1700000000000,
  thumbnailUrl: createStorybookSceneSvg('treasure_library'),
  youtubeSEO: {
    title: 'قصة سر المفتاح الذهبي 🗝️ | حكايات كرتونية ممتعة وهادفة للأطفال | حكايات تون AI',
    description: `🌟 أهلاً بكم يا أصدقائي في حلقة جديدة ومشوقة من "حكايات تون AI"!
في مغامرة اليوم، يعثر زيد وسلمى على مفتاح ذهبي عجيب في علية الجد حكيم! 
إلى أين يقود هذا المفتاح؟ وما هو الكنز الخفي الذي ينتظرهما في نهاية الطريق؟

💡 العِبرة المستفادة من القصة:
"العِلمُ وَالمَعرِفَةُ هُمَا أَعظَمُ كَنزٍ فِي الحَيَاةِ، وَبِالتَّعَاوُنِ نَصِلُ إِلى الحَقِيقَةِ."

✨ مناسب لجميع أفراد العائلة والأطفال لتعزيز حب القراءة والفضول الإيجابي باللغة العربية الفصحى.
🔔 لا تنسوا الاشتراك في القناة وتفعيل زر الجرس لمتابعة مغامراتنا القادمة!

#قصص_اطفال #كرتون_عربي #حكايات_تون #حكايات_اطفال #العربية_الفصحى`,
    tags: [
      'حكايات تون',
      'قصص اطفال كرتون',
      'قصص باللغة العربية الفصحى',
      'سر المفتاح الذهبي',
      'كرتون اطفال هادف',
      'حكايات قبل النوم',
      'مغامرات زيد وسلمى',
      'رسوم متحركة عربية',
      'قصص تعليمية للاطفال'
    ]
  },
  scenes: [
    {
      id: 'scene_1',
      sceneNumber: 1,
      titleAr: 'المفتاح العجيب في العلية',
      activeCharacterIds: ['char_zaid'],
      imagePromptEn: 'Pixar 3D storybook animation style, cozy sunlit attic with warm golden sun rays streaming through an arched window, 8-year-old Arab boy Zaid with emerald green hoodie looking with astonishment at a glowing wooden antique chest with a shiny golden key sitting on top. Magical floating dust particles, cinematic lighting, cute expressive faces.',
      imageUrl: createStorybookSceneSvg('attic_chest'),
      cameraMotion: 'zoomIn',
      transition: 'crossfade',
      sfx: 'sparkle',
      durationSeconds: 6,
      status: 'ready',
      narrationLines: [
        {
          id: 'line_1_1',
          speakerId: 'narrator',
          speakerName: 'الراوي',
          arabicDisplayText: 'في يومٍ دافئٍ ومُشمس، صَعِدَ زيدٌ وسَلمى إلى عِلِّيَةِ الجَدِّ حَكيم.',
          vocalizedFushaText: 'فِي يَوْمٍ دَافِئٍ وَمُشْمِسٍ، صَعِدَ زَيْدٌ وَسَلْمَى إِلَى عِلِّيَةِ الجَدِّ حَكِيمٍ لِيَكْتَشِفَا أَسْرَارَهَا.',
          audioDurationMs: 4500,
        },
        {
          id: 'line_1_2',
          speakerId: 'char_zaid',
          speakerName: 'زيد',
          arabicDisplayText: 'انظري يا سلمى! مفتاحٌ ذهبيٌّ برّاق يلمعُ فوق الصندوق القديم!',
          vocalizedFushaText: 'اُنْظُرِي يَا سَلْمَى! مِفْتَاحٌ ذَهَبِيٌّ بَرَّاقٌ يَلْمَعُ فَوْقَ الصُّنْدُوقِ القَدِيمِ!',
          audioDurationMs: 4000,
        }
      ]
    },
    {
      id: 'scene_2',
      sceneNumber: 2,
      titleAr: 'الطريق عبر الغابة العجيبة',
      activeCharacterIds: ['char_zaid', 'char_salma'],
      imagePromptEn: 'Pixar 3D storybook style, lush vibrant fairy tale forest with glowing colorful flora, tall friendly trees, Zaid in green hoodie and Salma in turquoise sweater with yellow daisy clip following a winding golden stone path together, holding an old parchment map. Whimsical atmosphere, depth of field.',
      imageUrl: createStorybookSceneSvg('forest_path'),
      cameraMotion: 'panRight',
      transition: 'crossfade',
      sfx: 'gentle_breeze',
      durationSeconds: 6,
      status: 'ready',
      narrationLines: [
        {
          id: 'line_2_1',
          speakerId: 'narrator',
          speakerName: 'الراوي',
          arabicDisplayText: 'قادَهُمَا المِفتاحُ إِلى طريقٍ مليءٍ بالأشجارِ العاليةِ في الغابةِ العجيبة.',
          vocalizedFushaText: 'قَادَهُمَا المِفْتَاحُ إِلَى طَرِيقٍ مَلِيءٍ بِالأَشْجَارِ العَالِيَةِ فِي الغَابَةِ العَجِيبَةِ.',
          audioDurationMs: 4500,
        },
        {
          id: 'line_2_2',
          speakerId: 'char_salma',
          speakerName: 'سلمى',
          arabicDisplayText: 'يا لهُ من مكانٍ ساحر! كلُّ شجرةٍ تبدو وكأنّها تهمسُ بلغزٍ جديد.',
          vocalizedFushaText: 'يَا لَهُ مِنْ مَكَانٍ سَاحِرٍ! كُلُّ شَجَرَةٍ تَبْدُو وَكَأَنَّهَا تَهْمِسُ بِلُغْزٍ جَدِيدٍ.',
          audioDurationMs: 4200,
        }
      ]
    },
    {
      id: 'scene_3',
      sceneNumber: 3,
      titleAr: 'الباب الحجري الموصد',
      activeCharacterIds: ['char_zaid', 'char_salma', 'char_hakim'],
      imagePromptEn: 'Pixar 3D animation, grand ancient carved stone doorway embedded inside a mountain cliff with glowing runes, Grandpa Hakim with white beard and spectacles smiling gently as Zaid puts the golden key inside the glowing lock. Warm magical aura radiating from the keyhole, cinematic lighting.',
      imageUrl: createStorybookSceneSvg('ancient_door'),
      cameraMotion: 'zoomIn',
      transition: 'crossfade',
      sfx: 'chime',
      durationSeconds: 6,
      status: 'ready',
      narrationLines: [
        {
          id: 'line_3_1',
          speakerId: 'narrator',
          speakerName: 'الراوي',
          arabicDisplayText: 'وَصَلَ الأصدقاءُ إلى بابٍ صخريٍّ قديم، وكانَ الجدُّ حكيم بانتظارهم بابتسامةٍ حنونة.',
          vocalizedFushaText: 'وَصَلَ الأَصْدِقَاءُ إِلَى بَابٍ صَخْرِيٍّ قَدِيمٍ، وَكَانَ الجَدُّ حَكِيمٌ بِانْتِظَارِهِمْ بِابْتِسَامَةٍ حَنُونَةٍ.',
          audioDurationMs: 5000,
        },
        {
          id: 'line_3_2',
          speakerId: 'char_hakim',
          speakerName: 'الجد حكيم',
          arabicDisplayText: 'أحسنتما يا بنيّ! المفتاحُ الذهبيّ لا يفتح إلا لمن يمتلك الصبر والشجاعة.',
          vocalizedFushaText: 'أَحْسَنْتُمَا يَا بُنَيَّ! المِفْتَاحُ الذَّهَبِيُّ لَا يَفْتَحُ إِلَّا لِمَنْ يَمْتَلِكُ الصَّبْرَ وَالشَّجَاعَةَ.',
          audioDurationMs: 4800,
        }
      ]
    },
    {
      id: 'scene_4',
      sceneNumber: 4,
      titleAr: 'مكتبة العجائب والكنز الحقيقي',
      activeCharacterIds: ['char_zaid', 'char_salma', 'char_farfour'],
      imagePromptEn: 'Pixar 3D animation, breathtaking luminous library dome filled with thousands of glowing floating books, scrolls, and friendly animal companions, Farfour the fluffy white rabbit with blue bow tie joyfully turning pages on a pedestal, golden sparkles filling the air. Magical Disney Pixar atmosphere.',
      imageUrl: createStorybookSceneSvg('treasure_library'),
      cameraMotion: 'panLeft',
      transition: 'crossfade',
      sfx: 'fanfare',
      durationSeconds: 7,
      status: 'ready',
      narrationLines: [
        {
          id: 'line_4_1',
          speakerId: 'narrator',
          speakerName: 'الراوي',
          arabicDisplayText: 'فُتِحَ الباب، ولم يجدوا ذهباً ولا فضة، بل وجدوا أروع مكتبةٍ مليئةٍ بالكتبِ والمعارفِ النافعة!',
          vocalizedFushaText: 'فُتِحَ البَابُ، وَلَمْ يَجِدُوا ذَهَبَاً وَلَا فِضَّةً، بَلْ وَجَدُوا أَرْوَعَ مَكْتَبَةٍ مَلِيئَةٍ بِالكُتُبِ وَالمَعَارِفِ النَّافِعَةِ!',
          audioDurationMs: 5500,
        },
        {
          id: 'line_4_2',
          speakerId: 'char_farfour',
          speakerName: 'الأرنب فرفور',
          arabicDisplayText: 'مرحى! هنا توجد حكايات الكون كله! هذا هو الكنز الحقيقي الذي لا ينفد أبداً!',
          vocalizedFushaText: 'مَرْحَى! هُنَا تُوجَدُ حِكَايَاتُ الكَوْنِ كُلِّهِ! هَذَا هُوَ الكَنْزُ الحَقِيقِيُّ الَّذِي لَا يَنْفَدُ أَبَدَاً!',
          audioDurationMs: 5000,
        }
      ]
    },
    {
      id: 'scene_5',
      sceneNumber: 5,
      titleAr: 'العبرة والختام السعيد',
      activeCharacterIds: ['char_zaid', 'char_salma', 'char_hakim', 'char_farfour'],
      imagePromptEn: 'Pixar 3D animation, happy celebratory cartoon scene with big golden glowing star badge, Zaid, Salma, Grandpa Hakim, and Farfour gathered together laughing warmly, confetti and warm sparkles, educational moral card aesthetic.',
      imageUrl: createStorybookSceneSvg('happy_moral'),
      cameraMotion: 'zoomOut',
      transition: 'fadeToBlack',
      sfx: 'sparkle',
      durationSeconds: 6,
      status: 'ready',
      narrationLines: [
        {
          id: 'line_5_1',
          speakerId: 'narrator',
          speakerName: 'الراوي',
          arabicDisplayText: 'وهكذا تعلّم الصغار أنّ القراءة والعلم هما النور الذي يُنير دروبنا في كلّ زمان.',
          vocalizedFushaText: 'وَهَكَذَا تَعَلَّمَ الصِّغَارُ أَنَّ القِرَاءَةَ وَالعِلْمَ هُمَا النُّورُ الَّذِي يُنِيرُ دُرُوبَنَا فِي كُلِّ زَمَانٍ.',
          audioDurationMs: 5000,
        }
      ]
    }
  ]
};
