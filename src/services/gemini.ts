import type { AppSettings, Character, AspectRatio, NarrationLine } from '../types';
import { pcmToWavBlob, audioSynth } from './audioSynth';
import { createStorybookSceneSvg } from '../data/sampleEpisode';
import { createCharacterSvgDataUrl } from '../data/defaultCharacters';

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';

interface DirectorJsonResponse {
  title: string;
  storySummary: string;
  moralOfStory: string;
  youtubeSEO: {
    title: string;
    description: string;
    tags: string[];
  };
  scenes: Array<{
    sceneNumber: number;
    titleAr: string;
    activeCharacterIds: string[];
    imagePromptEn: string;
    cameraMotion: 'zoomIn' | 'zoomOut' | 'panLeft' | 'panRight' | 'panUp' | 'static';
    transition: 'crossfade' | 'fadeToBlack' | 'slideLeft' | 'zoom';
    sfx: 'sparkle' | 'chime' | 'whoosh' | 'pop' | 'fanfare' | 'gentle_breeze' | 'none';
    durationSeconds: number;
    narrationLines: Array<{
      speakerId: string;
      speakerName: string;
      arabicDisplayText: string;
      vocalizedFushaText: string;
    }>;
  }>;
}

class GeminiService {
  // --- Test API Key ---
  async testApiKey(apiKey: string, model = 'gemini-2.5-flash'): Promise<{ ok: boolean; message: string }> {
    if (!apiKey.trim()) {
      return { ok: false, message: 'يرجى إدخال مفتاح Gemini API أولاً.' };
    }

    try {
      const response = await fetch(`${GEMINI_API_BASE}/models/${model}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: 'قل جملة ترحيبية قصيرة جداً ومشجعة للأطفال باللغة العربية الفصحى.' }] }],
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        const errorMsg = data?.error?.message || `خطأ ${response.status}: فشل الاتصال بالمفتاح`;
        return { ok: false, message: errorMsg };
      }

      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return { ok: true, message: `تم الاتصال بنجاح! رد الموديل: "${text.trim().slice(0, 80)}..."` };
    } catch (e: unknown) {
      const err = e as Error;
      return { ok: false, message: `تعذر الاتصال بـ Gemini API: ${err.message || 'خطأ في الشبكة'}` };
    }
  }

  // --- Stage 1: AI Story Director (Structured JSON) ---
  async directStory(params: {
    prompt: string;
    aspectRatio: AspectRatio;
    targetSceneCount: number;
    characters: Character[];
    settings: AppSettings;
  }): Promise<DirectorJsonResponse> {
    const { prompt, aspectRatio, targetSceneCount, characters, settings } = params;

    // Character profiles context
    const charBios = characters.map(c => `ID: "${c.id}", الاسم: "${c.name}", الدور: "${c.role}", الوصف البصري: "${c.visualDNA}", الصوت: "${c.voiceName}"`).join('\n');

    const systemPrompt = `أنت مخرج سينمائي ومؤلف قصص أطفال محترف متخصص في مسلسلات الكرتون الهادفة ثلاثية الأبعاد (بأسلوب ديزني وبيكسار ثلاثي الأبعاد) باللغة العربية الفصحى الجميلة المتقنة مع التشكيل الكامل الدقيق لكافة الكلمات.
أنت تصنع حلقة كرتونية لقناة YouTube باسم "حكايات تون AI".

المعطيات:
- قصة الحلقة أو فكرتها: "${prompt}"
- نوع العرض: ${aspectRatio === '16:9' ? 'حلقة أفقية 16:9 لليوتيوب' : 'فيديو شورتس رأسي 9:16 لليوتيوب'}
- عدد المشاهد المطلوب بدقة: ${targetSceneCount} مشاهد.
- شخصيات مكتبة الشخصيات المتاحة:
${charBios}

المطلوب:
إخراج وتوزيع القصة إلى ${targetSceneCount} مشهد متسلسل ومشوق للأطفال، حيث كل مشهد يحتوي على:
1. titleAr: عنوان المشهد بالعربية
2. activeCharacterIds: مصفوفة معرفات الشخصيات المشاركة في المشهد (استخدم معرفات مثل "char_zaid" أو "char_salma" إلخ).
3. imagePromptEn: وصف إنجليزي فائق الدقة والإبداع للمشهد بأسلوب: "Pixar 3D storybook animation style, [تفاصيل البيئة والإضاءة والشخصيات وتعبيرات وجوههم وملابسهم المميزة]".
4. cameraMotion: اختر واحداً من ('zoomIn', 'zoomOut', 'panLeft', 'panRight', 'panUp', 'static').
5. transition: اختر واحداً من ('crossfade', 'fadeToBlack', 'slideLeft', 'zoom').
6. sfx: اختر صوتاً مناسباً من ('sparkle', 'chime', 'whoosh', 'pop', 'fanfare', 'gentle_breeze').
7. durationSeconds: مدة المشهد بالثواني (ما بين 5 إلى 8 ثواني).
8. narrationLines: سطور الحوار والراوي. لكل سطر:
   - speakerId: إما "narrator" أو معرف الشخصية (مثل "char_zaid").
   - speakerName: اسم المتحدث بالعربية (مثلاً "الراوي" أو "زيد").
   - arabicDisplayText: النص العربي المقروء بدون تشكيل مكثف لسهولة القراءة في الترجمة.
   - vocalizedFushaText: النص العربي الفصيح مع التشكيل الكامل الدقيق جداً (فتحة، ضمة، كسرة، سكون، شدة، تنوين) لضمان النطق الصحيح 100%.

كما يجب إنتاج:
- title: عنوان الحلقة الرئيسي الجذاب بالعربية مع التشكيل.
- storySummary: ملخص لطيف للقصة من 2-3 أسطر.
- moralOfStory: العِبرة المستفادة التربوية الجميلة (مثلاً: الصدق، مساعدة الآخرين، حب القراءة، التعاون).
- youtubeSEO: حزمة تحسين محركات البحث ليوتيوب تحتوي على:
  * title: عنوان يوتيوب جذاب للأطفال والعائلات مع إيموجي (مثل: 🦁 قصة الأسد الصغير وحيلة الأرنب الذكي | كرتون أطفال هادف).
  * description: وصف احترافي غني بالكلمات الدلالية والعبرة وروابط الاشتراك.
  * tags: مصفوفة من 8-12 كلمة مفتاحية شائعة للبحث في يوتيوب أطفال.

يجب إرجاع النتيجة بصيغة JSON فقط متوافقة بدقة مع الحقول المذكورة أعلاه.`;

    if (!settings.apiKey.trim()) {
      // Offline fallback: generate mock structured story
      console.warn('No Gemini API key provided, creating intelligent template story');
      return this.generateOfflineStory(prompt, targetSceneCount, characters);
    }

    try {
      const response = await fetch(`${GEMINI_API_BASE}/models/${settings.textModel}:generateContent?key=${settings.apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: systemPrompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.7,
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error?.message || `فشل توليد القصة (${response.status})`);
      }

      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('لم يرجع الموديل أي نص');

      const parsed: DirectorJsonResponse = JSON.parse(text);
      return parsed;
    } catch (e: unknown) {
      console.error('Gemini Director error:', e);
      throw e;
    }
  }

  // --- Stage 2 & 3: Master Character Reference & Consistent Scene Image Generation ---
  async generateCharacterMasterReference(params: {
    character: Character;
    settings: AppSettings;
  }): Promise<string> {
    const { character, settings } = params;

    if (!settings.apiKey.trim()) {
      // Return high quality vector portrait
      return createCharacterSvgDataUrl('generic', character.name, '#8b5cf6', '#4c1d95');
    }

    const prompt = `Character design sheet portrait, front-facing clean studio portrait, Pixar 3D animated feature film style. ${character.visualDNA}. Soft warm studio lighting, 3D digital art, expressive friendly face, highly detailed, clean neutral background.`;

    try {
      return await this.generateImageWithGemini({
        prompt,
        aspectRatio: '1:1',
        settings,
      });
    } catch (err) {
      console.warn('Character master reference generation failed, falling back to SVG', err);
      return createCharacterSvgDataUrl('generic', character.name, '#8b5cf6', '#4c1d95');
    }
  }

  // Consistent Scene Artwork Generation with Character Reference Images
  async generateSceneArtwork(params: {
    scene: {
      imagePromptEn: string;
      activeCharacterIds: string[];
    };
    allCharacters: Character[];
    aspectRatio: AspectRatio;
    settings: AppSettings;
  }): Promise<string> {
    const { scene, allCharacters, aspectRatio, settings } = params;

    // Filter active characters and their master reference images
    const activeChars = allCharacters.filter(c => scene.activeCharacterIds.includes(c.id));
    const characterContext = activeChars.map(c => `Character "${c.name}": ${c.visualDNA}`).join('. ');

    const fullPrompt = `Pixar 3D storybook animation style, cinematic story scene for children. ${scene.imagePromptEn}. Characters involved: ${characterContext || 'friendly cute characters'}. Warm cinematic lighting, highly detailed 3D digital storybook illustration, expressive faces, vivid kid-friendly colors, beautiful Disney-Pixar film aesthetic.`;

    if (!settings.apiKey.trim()) {
      // Pick suitable thematic storybook illustration
      const sceneTypes: Array<'attic_chest' | 'forest_path' | 'ancient_door' | 'treasure_library' | 'happy_moral'> = [
        'attic_chest', 'forest_path', 'ancient_door', 'treasure_library', 'happy_moral'
      ];
      const randomType = sceneTypes[Math.floor(Math.random() * sceneTypes.length)];
      return createStorybookSceneSvg(randomType);
    }

    try {
      // Collect reference images to send as multimodal inlineData
      const referenceImages: Array<{ mimeType: string; data: string }> = [];
      for (const char of activeChars) {
        if (char.masterReferenceImage && char.masterReferenceImage.startsWith('data:image/')) {
          const match = char.masterReferenceImage.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);
          if (match) {
            referenceImages.push({
              mimeType: match[1],
              data: match[2],
            });
          }
        }
      }

      return await this.generateImageWithGemini({
        prompt: fullPrompt,
        aspectRatio: aspectRatio === '16:9' ? '16:9' : '9:16',
        referenceImages,
        settings,
      });
    } catch (err) {
      console.warn('Scene artwork generation failed, fallback to storybook graphic', err);
      return createStorybookSceneSvg('treasure_library');
    }
  }

  // Low-level Gemini Image generation with Imagen / Gemini 2.5 Flash Image REST
  private async generateImageWithGemini(options: {
    prompt: string;
    aspectRatio: string;
    referenceImages?: Array<{ mimeType: string; data: string }>;
    settings: AppSettings;
  }): Promise<string> {
    const { prompt, referenceImages = [], settings } = options;

    const parts: Array<{ text?: string; inlineData?: { mimeType: string; data: string } }> = [];

    // Attach reference images first for visual conditioning
    for (const ref of referenceImages) {
      parts.push({
        inlineData: {
          mimeType: ref.mimeType,
          data: ref.data,
        },
      });
    }

    let instruction = prompt;
    if (referenceImages.length > 0) {
      instruction = `[CRITICAL: Maintain 100% strict character consistency with the provided reference images. Reproduce the exact same facial features, hairstyle, eye color, and clothing style as shown in the reference portraits.]\n\n${prompt}`;
    }

    parts.push({ text: instruction });

    const response = await fetch(`${GEMINI_API_BASE}/models/${settings.imageModel}:generateContent?key=${settings.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          responseModalities: ['IMAGE'],
        },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data?.error?.message || `فشل توليد الصورة (${response.status})`);
    }

    // Look for image in candidate parts
    const candidateParts = data?.candidates?.[0]?.content?.parts || [];
    for (const part of candidateParts) {
      if (part.inlineData && part.inlineData.data) {
        const mime = part.inlineData.mimeType || 'image/png';
        return `data:${mime};base64,${part.inlineData.data}`;
      }
    }

    throw new Error('لم ترجع استجابة Gemini أي صورة');
  }

  // --- Stage 4: Fusha Multi-Voice Audio Queue ---
  async synthesizeFushaVoice(params: {
    line: NarrationLine;
    voiceName?: string;
    settings: AppSettings;
  }): Promise<{ audioDataUrl?: string; durationMs: number }> {
    const { line, voiceName = 'Aoede', settings } = params;

    const vocalized = line.vocalizedFushaText || line.arabicDisplayText;

    if (!settings.apiKey.trim()) {
      // Use Guaranteed Arabic Web Speech API
      const role = line.speakerId === 'narrator' ? 'narrator' : 'child';
      const result = await audioSynth.speakArabicWebSpeech(vocalized, role);
      return { durationMs: result.durationMs };
    }

    try {
      const response = await fetch(`${GEMINI_API_BASE}/models/${settings.ttsModel}:generateContent?key=${settings.apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: vocalized }] }],
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: voiceName,
                },
              },
            },
          },
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error?.message || `فشل توليد الصوت (${response.status})`);
      }

      const candidateParts = data?.candidates?.[0]?.content?.parts || [];
      for (const part of candidateParts) {
        if (part.inlineData && part.inlineData.data) {
          const rawBase64 = part.inlineData.data;
          const mime = part.inlineData.mimeType || '';

          // If raw PCM, convert to compliant WAV Blob
          if (mime.includes('pcm') || !mime.includes('wav')) {
            const binaryStr = atob(rawBase64);
            const len = binaryStr.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
              bytes[i] = binaryStr.charCodeAt(i);
            }
            const wavBlob = pcmToWavBlob(bytes, 24000, 1);
            const audioUrl = URL.createObjectURL(wavBlob);
            // approximate duration: bytes / (24000 * 2) * 1000
            const approxMs = Math.round((len / 48000) * 1000);
            return { audioDataUrl: audioUrl, durationMs: approxMs || 4000 };
          } else {
            return {
              audioDataUrl: `data:${mime};base64,${rawBase64}`,
              durationMs: 4000,
            };
          }
        }
      }

      // Fallback if no audio part returned
      const fallbackResult = await audioSynth.speakArabicWebSpeech(vocalized);
      return { durationMs: fallbackResult.durationMs };
    } catch (err) {
      console.warn('Gemini TTS failed, falling back to Arabic Web Speech:', err);
      const fallbackResult = await audioSynth.speakArabicWebSpeech(vocalized);
      return { durationMs: fallbackResult.durationMs };
    }
  }

  // --- Offline Mock Story Generator ---
  private generateOfflineStory(prompt: string, targetSceneCount: number, characters: Character[]): DirectorJsonResponse {
    const mainChar = characters[0] || { id: 'char_zaid', name: 'زيد' };
    const friendChar = characters[1] || { id: 'char_salma', name: 'سلمى' };

    const cleanPrompt = prompt.trim() || 'مغامرة استكشافية في وادي النجوم';

    return {
      title: `مُغَامَرَةُ ${mainChar.name}: ${cleanPrompt}`,
      storySummary: `يخوض ${mainChar.name} وصديقه مغامرة مليئة بالتشويق والحكمة في رحلة استكشاف ممتعة، ليتعلما قيمة الصداقة والإصرار على النجاح.`,
      moralOfStory: 'بِالعَزِيمَةِ الصَّادِقَةِ وَالتَّعَاوُنِ المُخْلِصِ، نَتَغَلَّبُ عَلَى جَمِيعِ الصِّعَابِ.',
      youtubeSEO: {
        title: `✨ قصة ${mainChar.name}: ${cleanPrompt} | كرتون أطفال هادف باللغة العربية الفصحى`,
        description: `أهلاً بكم في حلقة جديدة من حكايات تون AI! مغامرة كرتونية ممتعة مع ${mainChar.name} و${friendChar.name}.\n\nالعِبرة المستفادة: بالتعاون والمثابرة نصنع المستحيل!`,
        tags: ['حكايات تون', 'كرتون عربي', 'قصص اطفال هادفة', 'العربية الفصحى', mainChar.name, 'تعليم الاطفال', 'يوتيوب اطفال'],
      },
      scenes: Array.from({ length: targetSceneCount }).map((_, i) => {
        const sceneNum = i + 1;
        const motions: Array<'zoomIn' | 'zoomOut' | 'panLeft' | 'panRight'> = ['zoomIn', 'panRight', 'zoomIn', 'panLeft', 'zoomOut'];
        const sfxs: Array<'sparkle' | 'chime' | 'whoosh' | 'pop' | 'fanfare'> = ['sparkle', 'gentle_breeze' as unknown as 'sparkle', 'chime', 'pop', 'fanfare'];
        return {
          sceneNumber: sceneNum,
          titleAr: `المشهد ${sceneNum}: بداية المغامرة الشائقة`,
          activeCharacterIds: [mainChar.id, friendChar.id],
          imagePromptEn: `Pixar 3D storybook animation style, scene ${sceneNum} for kids story "${cleanPrompt}", cinematic lighting, cute friendly characters, beautiful colors, highly detailed.`,
          cameraMotion: motions[i % motions.length],
          transition: 'crossfade',
          sfx: sfxs[i % sfxs.length],
          durationSeconds: 6,
          narrationLines: [
            {
              speakerId: 'narrator',
              speakerName: 'الراوي',
              arabicDisplayText: `في هذا المشهد الرائع، ينطلق الأبطال بشجاعة لاستكشاف أسرار جديدة.`,
              vocalizedFushaText: `فِي هَذَا المَشْهَدِ الرَّائِعِ، يَنْطَلِقُ الأَبْطَالُ بِشَجَاعَةٍ لِاسْتِكْشَافِ أَسْرَارٍ جَدِيدَةٍ وَنَافِعَةٍ.`,
            },
            {
              speakerId: mainChar.id,
              speakerName: mainChar.name,
              arabicDisplayText: `هيا بنا يا صديقي، لنستمر معاً في هذه المغامرة الجميلة!`,
              vocalizedFushaText: `هَيَّا بِنَا يَا صَدِيقِي، لِنَسْتَمِرَّ مَعَاً فِي هَذِهِ المُغَامَرَةِ الجَمِيلَةِ!`,
            },
          ],
        };
      }),
    };
  }
}

export const geminiService = new GeminiService();
