import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { Episode, Character, AppSettings, AspectRatio, ProductionProgress } from './types';
import { dbService } from './services/db';
import { geminiService } from './services/gemini';
import { audioSynth } from './services/audioSynth';
import { INITIAL_CHARACTERS } from './data/defaultCharacters';
import { SAMPLE_EPISODE } from './data/sampleEpisode';

import { Navbar } from './components/Navbar';
import { TabStory } from './components/TabStory';
import { TabStudio } from './components/TabStudio';
import { TabExport } from './components/TabExport';
import { SettingsModal } from './components/SettingsModal';
import { CharacterBibleModal } from './components/CharacterBibleModal';

import confetti from 'canvas-confetti';
import { BookOpen, Clapperboard, Film } from 'lucide-react';


export const App: React.FC = () => {
  // Navigation & Modals
  const [activeTab, setActiveTab] = useState<'story' | 'studio' | 'export'>('story');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCharacterBibleOpen, setIsCharacterBibleOpen] = useState(false);

  // App Data State
  const [settings, setSettings] = useState<AppSettings>(() => dbService.getSettings());
  const [characters, setCharacters] = useState<Character[]>([]);
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(null);

  // Story Creation State
  const [storyPrompt, setStoryPrompt] = useState('زيد وسلمى يعثران على بوصلة قديمة في حديقة الجد حكيم، لا تشير إلى الشمال بل تدلهما على أماكن مساعدة الحيوانات المحتاجة في الغابة، فيتعلمان معنى المروءة والعمل الخيري.');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [targetSceneCount, setTargetSceneCount] = useState<number>(5);
  const [selectedCharacterIds, setSelectedCharacterIds] = useState<string[]>(['char_zaid', 'char_salma', 'char_hakim']);

  // Production Queue State
  const [isProducing, setIsProducing] = useState(false);
  const [productionProgress, setProductionProgress] = useState<ProductionProgress | null>(null);
  const isPausedRef = useRef(false);

  // Load Initial Data from IndexedDB
  const loadDatabaseData = useCallback(async () => {
    try {
      // 1. Load Characters
      let chars = await dbService.getAllCharacters();
      if (!chars || chars.length === 0) {
        // Seed default characters on first run
        for (const char of INITIAL_CHARACTERS) {
          await dbService.saveCharacter(char);
        }
        chars = INITIAL_CHARACTERS;
      }
      setCharacters(chars);

      // 2. Load Episodes
      let episodes = await dbService.getAllEpisodes();
      if (!episodes || episodes.length === 0) {
        // Seed sample episode on first run
        await dbService.saveEpisode(SAMPLE_EPISODE);
        episodes = [SAMPLE_EPISODE];
      }
      setCurrentEpisode(episodes[0] || SAMPLE_EPISODE);
    } catch (e) {
      console.error('Failed to load database data:', e);
      setCharacters(INITIAL_CHARACTERS);
      setCurrentEpisode(SAMPLE_EPISODE);
    }
  }, []);

  useEffect(() => {
    loadDatabaseData();
  }, [loadDatabaseData]);

  // Sync settings volume with audioSynth
  useEffect(() => {
    audioSynth.setVolumes(settings.bgMusicVolume, settings.sfxVolume, settings.voiceVolume);
  }, [settings]);

  // Handle Language Direction
  const handleToggleLanguage = () => {
    const nextLang: 'ar' | 'en' = settings.language === 'ar' ? 'en' : 'ar';
    const nextSettings: AppSettings = { ...settings, language: nextLang };
    setSettings(nextSettings);
    dbService.saveSettings(nextSettings);

    document.documentElement.dir = nextLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = nextLang;
  };

  const handleSaveSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    dbService.saveSettings(newSettings);
  };

  // Character Bible Handlers
  const handleSaveCharacter = async (char: Character) => {
    await dbService.saveCharacter(char);
    const updated = await dbService.getAllCharacters();
    setCharacters(updated);
  };

  const handleDeleteCharacter = async (id: string) => {
    await dbService.deleteCharacter(id);
    const updated = await dbService.getAllCharacters();
    setCharacters(updated);
    setSelectedCharacterIds((prev) => prev.filter((cid) => cid !== id));
  };

  const handleToggleCharacter = (id: string) => {
    setSelectedCharacterIds((prev) =>
      prev.includes(id) ? prev.filter((cid) => cid !== id) : [...prev, id]
    );
  };

  // Load Sample Demo Episode
  const handleLoadSampleEpisode = async () => {
    await dbService.saveEpisode(SAMPLE_EPISODE);
    setCurrentEpisode(SAMPLE_EPISODE);
    setActiveTab('studio');
  };

  // --- ONE-CLICK AUTOMATED PRODUCTION QUEUE ---
  const handleStartProduction = async () => {
    if (!storyPrompt.trim() || isProducing) return;

    setIsProducing(true);
    isPausedRef.current = false;

    // Filter active cast
    const activeChars = characters.filter((c) => selectedCharacterIds.includes(c.id));
    const castToUse = activeChars.length > 0 ? activeChars : characters.slice(0, 2);

    try {
      // ----------------------------------------------------
      // STAGE 1: AI STORY DIRECTOR
      // ----------------------------------------------------
      setProductionProgress({
        stage: 'director',
        percent: 10,
        currentStepDescription: 'المرحلة 1: مخرج القصة الذكي يكتب السيناريو المشكول ويوزع المشاهد...',
        currentSceneIndex: 0,
        totalScenes: targetSceneCount,
      });

      const directorResult = await geminiService.directStory({
        prompt: storyPrompt,
        aspectRatio,
        targetSceneCount,
        characters: castToUse,
        settings,
      });

      // Construct Draft Episode
      const episodeId = `ep_${Date.now()}`;
      const draftEpisode: Episode = {
        id: episodeId,
        title: directorResult.title,
        storyIdea: storyPrompt,
        storySummary: directorResult.storySummary,
        moralOfStory: directorResult.moralOfStory,
        aspectRatio,
        targetSceneCount,
        activeCharacterIds: castToUse.map((c) => c.id),
        youtubeSEO: directorResult.youtubeSEO,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        scenes: directorResult.scenes.map((s, idx) => ({
          id: `scene_${idx + 1}_${Date.now()}`,
          sceneNumber: s.sceneNumber,
          titleAr: s.titleAr,
          activeCharacterIds: s.activeCharacterIds,
          imagePromptEn: s.imagePromptEn,
          cameraMotion: s.cameraMotion,
          transition: s.transition,
          sfx: s.sfx,
          durationSeconds: s.durationSeconds || 6,
          status: 'pending',
          narrationLines: s.narrationLines.map((line, lIdx) => ({
            id: `line_${idx + 1}_${lIdx + 1}`,
            speakerId: line.speakerId,
            speakerName: line.speakerName,
            arabicDisplayText: line.arabicDisplayText,
            vocalizedFushaText: line.vocalizedFushaText,
          })),
        })),
      };

      setCurrentEpisode(draftEpisode);
      await dbService.saveEpisode(draftEpisode);
      // Auto-switch to Studio tab so user sees the creation live!
      setActiveTab('studio');

      // ----------------------------------------------------
      // STAGE 2: CHARACTER CONSISTENCY CHECK & LOCK
      // ----------------------------------------------------
      setProductionProgress({
        stage: 'characters',
        percent: 25,
        currentStepDescription: 'المرحلة 2: محرك الثبات البصري يتحقق من المراجع المقفلة للشخصيات...',
        currentSceneIndex: 0,
        totalScenes: draftEpisode.scenes.length,
      });

      // Ensure all active characters have a master reference
      for (const char of castToUse) {
        if (!char.masterReferenceImage) {
          const portraitUrl = await geminiService.generateCharacterMasterReference({
            character: char,
            settings,
          });
          char.masterReferenceImage = portraitUrl;
          await dbService.saveCharacter(char);
        }
      }

      // ----------------------------------------------------
      // STAGE 3: CONSISTENT SCENE ARTWORK QUEUE
      // ----------------------------------------------------
      const totalScenes = draftEpisode.scenes.length;
      for (let i = 0; i < totalScenes; i++) {
        // Check for pause
        while (isPausedRef.current) {
          await new Promise((r) => setTimeout(r, 600));
        }

        const scene = draftEpisode.scenes[i];
        const progressPercent = 30 + Math.round((i / totalScenes) * 35);

        setProductionProgress({
          stage: 'images',
          percent: progressPercent,
          currentStepDescription: `المرحلة 3: رسم المشهد ${i + 1} من ${totalScenes} مع الحفاظ على ملامح الشخصيات...`,
          currentSceneIndex: i,
          totalScenes,
        });

        const artworkUrl = await geminiService.generateSceneArtwork({
          scene: {
            imagePromptEn: scene.imagePromptEn,
            activeCharacterIds: scene.activeCharacterIds,
          },
          allCharacters: characters,
          aspectRatio,
          settings,
        });

        scene.imageUrl = artworkUrl;
        scene.status = 'ready';

        if (i === 0) {
          draftEpisode.thumbnailUrl = artworkUrl;
        }

        // Save progress to IndexedDB
        draftEpisode.updatedAt = Date.now();
        await dbService.saveEpisode(draftEpisode);
        setCurrentEpisode({ ...draftEpisode });

        // Cooldown between requests to respect free-tier rate limits
        if (i < totalScenes - 1 && settings.apiKey.trim()) {
          await new Promise((r) => setTimeout(r, settings.cooldownMs));
        }
      }

      // ----------------------------------------------------
      // STAGE 4: FUSHA MULTI-VOICE AUDIO QUEUE
      // ----------------------------------------------------
      for (let i = 0; i < totalScenes; i++) {
        while (isPausedRef.current) {
          await new Promise((r) => setTimeout(r, 600));
        }

        const scene = draftEpisode.scenes[i];
        const progressPercent = 65 + Math.round((i / totalScenes) * 30);

        setProductionProgress({
          stage: 'audio',
          percent: progressPercent,
          currentStepDescription: `المرحلة 4: تسجيل التعليق الصوتي الفصيح للمشهد ${i + 1} من ${totalScenes}...`,
          currentSceneIndex: i,
          totalScenes,
        });

        for (const line of scene.narrationLines) {
          // Find character voice
          const char = characters.find((c) => c.id === line.speakerId);
          const voiceName = char ? char.voiceName : settings.ttsVoiceNarrator;

          const voiceRes = await geminiService.synthesizeFushaVoice({
            line,
            voiceName,
            settings,
          });

          line.audioDataUrl = voiceRes.audioDataUrl;
          line.audioDurationMs = voiceRes.durationMs;
        }

        draftEpisode.updatedAt = Date.now();
        await dbService.saveEpisode(draftEpisode);
        setCurrentEpisode({ ...draftEpisode });
      }

      // ----------------------------------------------------
      // STAGE 5: COMPLETED
      // ----------------------------------------------------
      setProductionProgress({
        stage: 'completed',
        percent: 100,
        currentStepDescription: 'تم إنتاج الحلقة الكرتونية بالكامل بنجاح!',
        currentSceneIndex: totalScenes - 1,
        totalScenes,
      });

      // Joyful fanfare & confetti
      audioSynth.playSFX('fanfare');
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.5 },
      });

      setTimeout(() => {
        setIsProducing(false);
        setProductionProgress(null);
      }, 3500);
    } catch (err: unknown) {
      const e = err as Error;
      console.error('Production error:', e);
      setProductionProgress({
        stage: 'error',
        percent: 100,
        currentStepDescription: `حدث خطأ: ${e.message || 'فشل الإنتاج'}`,
        currentSceneIndex: 0,
        totalScenes: targetSceneCount,
        error: e.message,
      });
      setIsProducing(false);
    }
  };

  const handlePauseResumeProduction = () => {
    isPausedRef.current = !isPausedRef.current;
    if (productionProgress) {
      setProductionProgress({
        ...productionProgress,
        stage: isPausedRef.current ? 'paused' : 'images',
        currentStepDescription: isPausedRef.current ? 'تم إيقاف الإنتاج مؤقتاً' : 'جاري استئناف الإنتاج...',
      });
    }
  };

  // Single Scene Artwork Regeneration
  const handleRegenerateSingleSceneArtwork = async (sceneIndex: number) => {
    if (!currentEpisode) return;
    const scene = currentEpisode.scenes[sceneIndex];
    if (!scene) return;

    const newUrl = await geminiService.generateSceneArtwork({
      scene: {
        imagePromptEn: scene.imagePromptEn,
        activeCharacterIds: scene.activeCharacterIds,
      },
      allCharacters: characters,
      aspectRatio: currentEpisode.aspectRatio,
      settings,
    });

    scene.imageUrl = newUrl;
    currentEpisode.updatedAt = Date.now();
    await dbService.saveEpisode(currentEpisode);
    setCurrentEpisode({ ...currentEpisode });
  };

  // Upload custom scene replacement
  const handleUploadSceneImage = async (sceneIndex: number, file: File) => {
    if (!currentEpisode) return;
    const scene = currentEpisode.scenes[sceneIndex];
    if (!scene) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      scene.imageUrl = dataUrl;
      currentEpisode.updatedAt = Date.now();
      await dbService.saveEpisode(currentEpisode);
      setCurrentEpisode({ ...currentEpisode });
    };
    reader.readAsDataURL(file);
  };

  // Update scene text / vocalization
  const handleUpdateSceneText = async (
    sceneIndex: number,
    lineIndex: number,
    displayText: string,
    vocalizedText: string
  ) => {
    if (!currentEpisode) return;
    const scene = currentEpisode.scenes[sceneIndex];
    if (!scene) return;
    const line = scene.narrationLines[lineIndex];
    if (!line) return;

    line.arabicDisplayText = displayText;
    line.vocalizedFushaText = vocalizedText;

    currentEpisode.updatedAt = Date.now();
    await dbService.saveEpisode(currentEpisode);
    setCurrentEpisode({ ...currentEpisode });
  };

  // Regenerate single scene audio
  const handleRegenerateSceneAudio = async (sceneIndex: number) => {
    if (!currentEpisode) return;
    const scene = currentEpisode.scenes[sceneIndex];
    if (!scene) return;

    for (const line of scene.narrationLines) {
      const char = characters.find((c) => c.id === line.speakerId);
      const voiceName = char ? char.voiceName : settings.ttsVoiceNarrator;

      const voiceRes = await geminiService.synthesizeFushaVoice({
        line,
        voiceName,
        settings,
      });

      line.audioDataUrl = voiceRes.audioDataUrl;
      line.audioDurationMs = voiceRes.durationMs;
    }

    currentEpisode.updatedAt = Date.now();
    await dbService.saveEpisode(currentEpisode);
    setCurrentEpisode({ ...currentEpisode });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-cairo">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        settings={settings}
        characters={characters}
        currentEpisode={currentEpisode}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenCharacterBible={() => setIsCharacterBibleOpen(true)}
        onToggleLanguage={handleToggleLanguage}
      />

      {/* Main Tab Content */}
      <main className="flex-1 pb-20 md:pb-8">
        {activeTab === 'story' && (
          <TabStory
            characters={characters}
            selectedCharacterIds={selectedCharacterIds}
            onToggleCharacter={handleToggleCharacter}
            aspectRatio={aspectRatio}
            setAspectRatio={setAspectRatio}
            targetSceneCount={targetSceneCount}
            setTargetSceneCount={setTargetSceneCount}
            storyPrompt={storyPrompt}
            setStoryPrompt={setStoryPrompt}
            onStartProduction={handleStartProduction}
            onLoadSampleEpisode={handleLoadSampleEpisode}
            onOpenCharacterBible={() => setIsCharacterBibleOpen(true)}
            isProducing={isProducing}
          />
        )}

        {activeTab === 'studio' && (
          <TabStudio
            currentEpisode={currentEpisode}
            characters={characters}
            settings={settings}
            productionProgress={productionProgress}
            isProducing={isProducing}
            onPauseResumeProduction={handlePauseResumeProduction}
            onRegenerateSingleSceneArtwork={handleRegenerateSingleSceneArtwork}
            onUploadSceneImage={handleUploadSceneImage}
            onUpdateSceneText={handleUpdateSceneText}
            onRegenerateSceneAudio={handleRegenerateSceneAudio}
          />
        )}

        {activeTab === 'export' && (
          <TabExport currentEpisode={currentEpisode} />
        )}
      </main>

      {/* Mobile Sticky Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-xl border-t border-slate-800 flex items-center justify-around py-2 px-3 shadow-2xl">
        <button
          onClick={() => setActiveTab('story')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
            activeTab === 'story' ? 'text-amber-400 font-bold' : 'text-slate-400'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span className="text-[10px]">القصة</span>
        </button>

        <button
          onClick={() => setActiveTab('studio')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
            activeTab === 'studio' ? 'text-amber-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Clapperboard className="w-5 h-5" />
          <span className="text-[10px]">الأستوديو</span>
        </button>

        <button
          onClick={() => setActiveTab('export')}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
            activeTab === 'export' ? 'text-amber-400 font-bold' : 'text-slate-400'
          }`}
        >
          <Film className="w-5 h-5" />
          <span className="text-[10px]">التصدير</span>
        </button>
      </nav>

      {/* Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSaveSettings={handleSaveSettings}
        onDataRestored={loadDatabaseData}
      />

      <CharacterBibleModal
        isOpen={isCharacterBibleOpen}
        onClose={() => setIsCharacterBibleOpen(false)}
        characters={characters}
        settings={settings}
        onSaveCharacter={handleSaveCharacter}
        onDeleteCharacter={handleDeleteCharacter}
      />
    </div>
  );
};

export default App;
