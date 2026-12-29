export type AspectRatio = '16:9' | '9:16';

export type CameraMotion = 'zoomIn' | 'zoomOut' | 'panLeft' | 'panRight' | 'panUp' | 'static';

export type TransitionType = 'crossfade' | 'fadeToBlack' | 'slideLeft' | 'zoom';

export type SFXType = 'sparkle' | 'chime' | 'whoosh' | 'pop' | 'fanfare' | 'gentle_breeze' | 'none';

export interface Character {
  id: string;
  name: string; // e.g. "زيد"
  role: string; // e.g. "مستكشف صغير شجاع"
  voiceName: string; // Gemini voice name e.g. "Puck", "Charon", "Aoede", "Fenrir", "Kore"
  visualDNA: string; // Fixed detailed English prompt describing age, features, clothes, colors
  masterReferenceImage: string; // Data URL or URL stored in IndexedDB
  createdAt: number;
}

export interface NarrationLine {
  id: string;
  speakerId: string; // 'narrator' or characterId
  speakerName: string; // e.g. "الراوي" or "زيد"
  arabicDisplayText: string;
  vocalizedFushaText: string; // with full Tashkeel (التشكيل)
  audioDataUrl?: string; // base64 data URL (audio/wav or audio/mp3)
  audioDurationMs?: number;
}

export interface Scene {
  id: string;
  sceneNumber: number;
  titleAr?: string;
  activeCharacterIds: string[];
  imagePromptEn: string;
  imageUrl?: string;
  cameraMotion: CameraMotion;
  transition: TransitionType;
  sfx: SFXType;
  narrationLines: NarrationLine[];
  durationSeconds: number; // default ~5-8s or derived from audio
  status?: 'pending' | 'generating' | 'ready' | 'error';
  errorMessage?: string;
}

export interface YouTubeSEO {
  title: string;
  description: string;
  tags: string[];
}

export interface Episode {
  id: string;
  title: string;
  storyIdea: string;
  storySummary: string;
  moralOfStory: string; // العبرة المستفادة
  aspectRatio: AspectRatio;
  targetSceneCount: number;
  activeCharacterIds: string[];
  scenes: Scene[];
  youtubeSEO: YouTubeSEO;
  thumbnailUrl?: string;
  createdAt: number;
  updatedAt: number;
}

export interface AppSettings {
  apiKey: string;
  textModel: string;
  imageModel: string;
  ttsModel: string;
  ttsVoiceNarrator: string;
  cooldownMs: number; // cooldown between image generation requests to respect free tier rate limits
  bgMusicVolume: number; // 0.0 to 1.0
  sfxVolume: number; // 0.0 to 1.0
  voiceVolume: number; // 0.0 to 1.0
  language: 'ar' | 'en';
}

export type ProductionStage = 
  | 'idle' 
  | 'director' 
  | 'characters' 
  | 'images' 
  | 'audio' 
  | 'completed' 
  | 'error' 
  | 'paused';

export interface ProductionProgress {
  stage: ProductionStage;
  percent: number; // 0 to 100
  currentStepDescription: string;
  currentSceneIndex: number;
  totalScenes: number;
  error?: string;
}
