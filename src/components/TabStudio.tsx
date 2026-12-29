import React, { useState } from 'react';
import type { Episode, Scene, Character, ProductionProgress, AppSettings } from '../types';
import { CanvasPlayer } from './CanvasPlayer';
import { audioSynth } from '../services/audioSynth';
import {
  Play,
  RotateCcw,
  Sparkles,
  Camera,
  Volume2,
  Upload,
  Layers,
  Edit3,
  Check,
  PauseCircle,
  PlayCircle,
  Loader2,
} from 'lucide-react';

interface TabStudioProps {
  currentEpisode: Episode | null;
  characters: Character[];
  settings: AppSettings;
  productionProgress: ProductionProgress | null;
  isProducing: boolean;
  onPauseResumeProduction: () => void;
  onRegenerateSingleSceneArtwork: (sceneIndex: number) => Promise<void>;
  onUploadSceneImage: (sceneIndex: number, file: File) => Promise<void>;
  onUpdateSceneText: (sceneIndex: number, lineIndex: number, displayText: string, vocalizedText: string) => void;
  onRegenerateSceneAudio: (sceneIndex: number) => Promise<void>;
}

export const TabStudio: React.FC<TabStudioProps> = ({
  currentEpisode,
  characters,
  settings: _settings,
  productionProgress,
  isProducing,
  onPauseResumeProduction,
  onRegenerateSingleSceneArtwork,
  onUploadSceneImage,
  onUpdateSceneText,
  onRegenerateSceneAudio,
}) => {
  const [selectedSceneIndex, setSelectedSceneIndex] = useState<number>(0);
  const [editingLineKey, setEditingLineKey] = useState<string | null>(null);
  const [editTextVal, setEditTextVal] = useState('');
  const [editVocalizedVal, setEditVocalizedVal] = useState('');
  const [busySceneIndex, setBusySceneIndex] = useState<number | null>(null);

  if (!currentEpisode) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center flex flex-col items-center gap-4">
        <div className="p-4 rounded-3xl bg-slate-900 border border-slate-800 text-amber-400">
          <Layers className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-bold font-cairo text-white">لا توجد حلقة محددة حالياً</h2>
        <p className="text-sm text-slate-400 max-w-md">
          توجه إلى التبويب الأول (القصة والشخصيات) لكتابة قصة جديدة أو افتح الحلقة التجريبية الجاهزة لمعاينتها فوراً.
        </p>
      </div>
    );
  }

  const selectedScene: Scene | undefined = currentEpisode.scenes[selectedSceneIndex];

  const handleStartEditing = (sceneIdx: number, lineIdx: number) => {
    const line = currentEpisode.scenes[sceneIdx]?.narrationLines[lineIdx];
    if (!line) return;
    setEditingLineKey(`${sceneIdx}_${lineIdx}`);
    setEditTextVal(line.arabicDisplayText);
    setEditVocalizedVal(line.vocalizedFushaText);
  };

  const handleSaveEditing = (sceneIdx: number, lineIdx: number) => {
    onUpdateSceneText(sceneIdx, lineIdx, editTextVal, editVocalizedVal);
    setEditingLineKey(null);
  };

  const handleSingleSceneRegenerate = async (idx: number) => {
    setBusySceneIndex(idx);
    try {
      await onRegenerateSingleSceneArtwork(idx);
    } finally {
      setBusySceneIndex(null);
    }
  };

  const handleSingleSceneAudioRegen = async (idx: number) => {
    setBusySceneIndex(idx);
    try {
      await onRegenerateSceneAudio(idx);
    } finally {
      setBusySceneIndex(null);
    }
  };

  const handleTestAudioLine = (vocalized: string, speakerId: string) => {
    const role = speakerId === 'char_hakim' ? 'elder' : speakerId === 'narrator' ? 'narrator' : 'child';
    audioSynth.speakArabicWebSpeech(vocalized, role);
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 flex flex-col gap-6 animate-fade-in">
      {/* Production Queue Monitor Card */}
      {isProducing && productionProgress && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-950/40 via-purple-950/40 to-slate-900 border border-amber-500/40 shadow-xl flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Loader2 className="w-5 h-5 text-amber-400 animate-spin" />
              <div className="flex flex-col">
                <span className="font-bold text-sm text-white font-cairo">
                  طابور الإنتاج الآلي (Sequential Production Queue)
                </span>
                <span className="text-xs text-amber-300 font-medium">
                  {productionProgress.currentStepDescription}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onPauseResumeProduction}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-all"
            >
              {productionProgress.stage === 'paused' ? (
                <>
                  <PlayCircle className="w-4 h-4 text-emerald-400" />
                  <span>استئناف</span>
                </>
              ) : (
                <>
                  <PauseCircle className="w-4 h-4 text-amber-400" />
                  <span>إيقاف مؤقت</span>
                </>
              )}
            </button>
          </div>

          {/* Progress Bar */}
          <div className="flex flex-col gap-1">
            <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-slate-800">
              <div
                className="bg-gradient-to-r from-amber-500 via-rose-500 to-purple-500 h-full transition-all duration-300"
                style={{ width: `${Math.max(5, productionProgress.percent)}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-400 font-mono">
              <span>المشهد: {productionProgress.currentSceneIndex + 1} من {productionProgress.totalScenes}</span>
              <span>{Math.round(productionProgress.percent)}%</span>
            </div>
          </div>

          {/* Pipeline Stage Indicators */}
          <div className="grid grid-cols-4 gap-2 text-center text-[10px] sm:text-xs">
            <div className={`p-1.5 rounded-lg border ${
              productionProgress.stage === 'director' ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-bold' : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}>
              1. مخرج القصة
            </div>
            <div className={`p-1.5 rounded-lg border ${
              productionProgress.stage === 'characters' ? 'bg-purple-500/20 border-purple-500 text-purple-300 font-bold' : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}>
              2. ثبات الشخصيات
            </div>
            <div className={`p-1.5 rounded-lg border ${
              productionProgress.stage === 'images' ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300 font-bold' : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}>
              3. رسوم المشاهد
            </div>
            <div className={`p-1.5 rounded-lg border ${
              productionProgress.stage === 'audio' ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 font-bold' : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}>
              4. الأصوات الفصيحة
            </div>
          </div>
        </div>
      )}

      {/* Main Studio Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left / Center Area: Canvas Player (7 Columns) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
                <Play className="w-4 h-4 fill-current" />
              </div>
              <h3 className="font-bold text-base sm:text-lg text-white font-cairo">
                معاينة الحلقة المباشرة (Live Cartoon Player)
              </h3>
            </div>

            <span className="text-xs text-slate-400">
              {currentEpisode.scenes.length} مشاهد • {currentEpisode.aspectRatio}
            </span>
          </div>

          {/* Canvas Animation Engine */}
          <CanvasPlayer episode={currentEpisode} />

          {/* Story Summary & Moral Box */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col gap-2">
            <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>العِبرة المستفادة من القصة:</span>
            </span>
            <p className="text-sm text-slate-200 font-bold leading-relaxed">
              "{currentEpisode.moralOfStory}"
            </p>
          </div>
        </div>

        {/* Right Area: Scene List & Quick Editor (5 Columns) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-white font-cairo flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" />
              <span>مشاهد الحلقة وسيناريو التشكيل</span>
            </h3>
            <span className="text-xs text-slate-400">
              المشهد {selectedSceneIndex + 1} من {currentEpisode.scenes.length}
            </span>
          </div>

          {/* Horizontal Scene Selector Strip */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            {currentEpisode.scenes.map((scene, idx) => {
              const isSelected = selectedSceneIndex === idx;
              return (
                <button
                  key={scene.id || idx}
                  type="button"
                  onClick={() => setSelectedSceneIndex(idx)}
                  className={`shrink-0 w-24 rounded-xl border overflow-hidden flex flex-col text-right transition-all ${
                    isSelected
                      ? 'border-amber-500 bg-amber-500/15 shadow-md shadow-amber-500/10'
                      : 'border-slate-800 bg-slate-900/70 hover:bg-slate-800'
                  }`}
                >
                  <div className="w-full h-14 bg-black relative">
                    {scene.imageUrl ? (
                      <img
                        src={scene.imageUrl}
                        alt={`Scene ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                        مشهد {idx + 1}
                      </div>
                    )}
                    <span className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-slate-950/80 text-[10px] font-bold text-white">
                      #{idx + 1}
                    </span>
                  </div>
                  <span className="p-1 text-[11px] font-semibold text-slate-200 truncate">
                    {scene.titleAr || `مشهد ${idx + 1}`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Detailed Inspector for Selected Scene */}
          {selectedScene && (
            <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-4 sm:p-5 flex flex-col gap-4 shadow-xl">
              {/* Scene Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs">
                    المشهد {selectedSceneIndex + 1}
                  </span>
                  <h4 className="font-bold text-sm text-white font-cairo">
                    {selectedScene.titleAr || `المشهد ${selectedSceneIndex + 1}`}
                  </h4>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <Camera className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="font-mono">{selectedScene.cameraMotion}</span>
                </div>
              </div>

              {/* Scene Artwork & Actions */}
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <div className="w-full sm:w-44 aspect-video sm:aspect-square rounded-xl overflow-hidden border border-slate-700 bg-black relative shrink-0">
                  {selectedScene.imageUrl ? (
                    <img
                      src={selectedScene.imageUrl}
                      alt="Scene Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                      قيد الإنشاء...
                    </div>
                  )}

                  {busySceneIndex === selectedSceneIndex && (
                    <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center gap-1 text-xs text-amber-300">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span>جاري التوليد...</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 flex flex-col gap-2 w-full">
                  <span className="text-[11px] font-bold text-slate-300">إجراءات مشهد الذكاء الاصطناعي:</span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleSingleSceneRegenerate(selectedSceneIndex)}
                      disabled={busySceneIndex !== null}
                      className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md transition-all disabled:opacity-50"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>إعادة توليد الرسمة بـ Gemini</span>
                    </button>

                    <label className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer">
                      <Upload className="w-3.5 h-3.5 text-cyan-400" />
                      <span>رفع صورة بديلة</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) onUploadSceneImage(selectedSceneIndex, f);
                        }}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => handleSingleSceneAudioRegen(selectedSceneIndex)}
                      disabled={busySceneIndex !== null}
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-all disabled:opacity-50"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>تحديث الصوت الفصيح</span>
                    </button>
                  </div>

                  {/* Active Characters in this scene */}
                  <div className="flex items-center gap-1.5 mt-2">
                    <span className="text-[11px] text-slate-400">الشخصيات المشاركة:</span>
                    <div className="flex items-center gap-1">
                      {selectedScene.activeCharacterIds.map((cid) => {
                        const char = characters.find((c) => c.id === cid);
                        return char ? (
                          <span
                            key={cid}
                            className="px-2 py-0.5 rounded-md bg-slate-800 text-purple-300 text-[10px] font-bold border border-slate-700"
                          >
                            {char.name}
                          </span>
                        ) : null;
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tashkeel Dialogue Lines Editor */}
              <div className="flex flex-col gap-2.5 pt-2 border-t border-slate-800">
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>سطور الحوار والتشكيل الفصيح (Tashkeel Subtitles):</span>
                </span>

                <div className="flex flex-col gap-3">
                  {selectedScene.narrationLines.map((line, lineIdx) => {
                    const isEditing = editingLineKey === `${selectedSceneIndex}_${lineIdx}`;
                    const isNarrator = line.speakerId === 'narrator';

                    return (
                      <div
                        key={line.id || lineIdx}
                        className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col gap-2"
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              isNarrator
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                            }`}
                          >
                            {line.speakerName || 'الراوي'}
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleTestAudioLine(line.vocalizedFushaText || line.arabicDisplayText, line.speakerId)}
                              className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                              title="استمع لنطق هذا السطر"
                            >
                              <Volume2 className="w-3 h-3" />
                              <span>استماع</span>
                            </button>

                            {!isEditing && (
                              <button
                                type="button"
                                onClick={() => handleStartEditing(selectedSceneIndex, lineIdx)}
                                className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>تعديل التشكيل</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {isEditing ? (
                          <div className="flex flex-col gap-2 mt-1">
                            <div>
                              <label className="text-[10px] text-slate-400 block mb-0.5">
                                النص بالتشكيل الكامل (للنطق الصوتي):
                              </label>
                              <input
                                type="text"
                                value={editVocalizedVal}
                                onChange={(e) => setEditVocalizedVal(e.target.value)}
                                className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-semibold text-white focus:border-amber-500"
                              />
                            </div>

                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingLineKey(null)}
                                className="px-3 py-1 rounded-lg bg-slate-800 text-slate-300 text-xs font-medium"
                              >
                                إلغاء
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveEditing(selectedSceneIndex, lineIdx)}
                                className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold flex items-center gap-1"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>حفظ التعديل</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col">
                            <p className="text-xs sm:text-sm text-slate-100 font-bold font-cairo tashkeel-text leading-relaxed">
                              {line.vocalizedFushaText || line.arabicDisplayText}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
