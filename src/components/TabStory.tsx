import React, { useState } from 'react';
import type { Character, AspectRatio } from '../types';
import {
  Sparkles,
  Clapperboard,
  Tv,
  Smartphone,
  Users,
  Compass,
  HeartHandshake,
  BookOpen,
  HelpCircle,
  PlayCircle,
  Lightbulb,
} from 'lucide-react';

interface TabStoryProps {
  characters: Character[];
  selectedCharacterIds: string[];
  onToggleCharacter: (id: string) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (ratio: AspectRatio) => void;
  targetSceneCount: number;
  setTargetSceneCount: (count: number) => void;
  storyPrompt: string;
  setStoryPrompt: (prompt: string) => void;
  onStartProduction: () => void;
  onLoadSampleEpisode: () => void;
  onOpenCharacterBible: () => void;
  isProducing: boolean;
}

const SAMPLE_STORY_IDEAS = [
  {
    title: 'سر البوصلة الذهبية',
    genre: 'مغامرة واستكشاف',
    icon: Compass,
    prompt: 'زيد وسلمى يعثران على بوصلة قديمة في حديقة الجد حكيم، لا تشير إلى الشمال بل تدلهما على أماكن مساعدة الحيوانات المحتاجة في الغابة، فيتعلمان معنى المروءة والعمل الخيري.',
  },
  {
    title: 'شجرة الكتب العجيبة',
    genre: 'حب العلم والقراءة',
    icon: BookOpen,
    prompt: 'يكتشف الأرنب فرفور شجرة غريبة في أعماق الغابة تثمر أوراقاً من القصص المصورة النافعة، فيقرر مشاركة ثمار المعرفة مع جميع حيوانات القرية.',
  },
  {
    title: 'فطيرة الصدق اللذيذة',
    genre: 'أخلاق وفضائل',
    icon: HeartHandshake,
    prompt: 'يشارك زيد وسلمى في مسابقة خبز الفطائر في المدينة، وحين يقع خطأ في الوصفة يعترفان بصدق وشجاعة، ليكتشف الجميع أن الصدق أجمل من أي جائزة.',
  },
  {
    title: 'اختراع الأرنب الطائر',
    genre: 'إبداع وابتكار',
    icon: Lightbulb,
    prompt: 'يحلم الأرنب فرفور بزيارة الغيوم، فيصنع بمساعدة الجد حكيم منطاداً كرتونياً مرحاً بألوان قوس قزح، ويتعلم أهمية التخطيط والمثابرة العلمية.',
  },
];

export const TabStory: React.FC<TabStoryProps> = ({
  characters,
  selectedCharacterIds,
  onToggleCharacter,
  aspectRatio,
  setAspectRatio,
  targetSceneCount,
  setTargetSceneCount,
  storyPrompt,
  setStoryPrompt,
  onStartProduction,
  onLoadSampleEpisode,
  onOpenCharacterBible,
  isProducing,
}) => {
  const [selectedIdeaIndex, setSelectedIdeaIndex] = useState<number | null>(null);

  const handlePickIdea = (index: number) => {
    setSelectedIdeaIndex(index);
    setStoryPrompt(SAMPLE_STORY_IDEAS[index].prompt);
  };

  const handleRandomIdea = () => {
    const randomIdx = Math.floor(Math.random() * SAMPLE_STORY_IDEAS.length);
    handlePickIdea(randomIdx);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 sm:py-8 flex flex-col gap-8 animate-fade-in">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-purple-600/15 border border-amber-500/20 p-6 sm:p-8 backdrop-blur-md shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/30 w-fit">
              <Sparkles className="w-3.5 h-3.5" />
              <span>استوديو الكرتون الذكي للأطفال • العربية الفصحى</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black font-cairo text-white tracking-tight leading-snug">
              حوّل أي فكرة إلى <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-rose-400 to-purple-400">حلقة كرتون يوتيوب</span> بضغطة زر واحدة!
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              اختر أبطالك الثابتين من مكتبة الشخصيات، اكتب فكرة قصتك أو اختر من الأفكار المقترحة، ودع الذكاء الاصطناعي يكتب السيناريو المشكول، ويرسم المشاهد بأسلوب بيكسار، وينتج التعليق الصوتي الفصيح والموسيقى تلقائياً!
            </p>
          </div>

          {/* Quick Demo Button */}
          <button
            type="button"
            onClick={onLoadSampleEpisode}
            className="shrink-0 px-4 py-3 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-amber-300 hover:text-amber-200 text-xs sm:text-sm font-bold flex items-center gap-2 shadow-lg transition-all active:scale-95 group"
          >
            <PlayCircle className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
            <div className="flex flex-col items-start">
              <span>مشاهدة حلقة تجريبية جاهزة</span>
              <span className="text-[10px] text-slate-400 font-normal">سر المفتاح الذهبي (بدون انتظار)</span>
            </div>
          </button>
        </div>
      </div>

      {/* Idea Brainstormer Chips */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
            <Lightbulb className="w-4 h-4 text-amber-400" />
            <span>أفكار مقترحة سريعة (أو اضغط "ابتكر قصة"):</span>
          </div>
          <button
            type="button"
            onClick={handleRandomIdea}
            className="text-xs text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1 hover:underline"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>ابتكر قصة عشوائية</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {SAMPLE_STORY_IDEAS.map((idea, idx) => {
            const IconComponent = idea.icon;
            const isSelected = selectedIdeaIndex === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handlePickIdea(idx)}
                className={`p-3.5 rounded-2xl text-right flex flex-col gap-2 transition-all border ${
                  isSelected
                    ? 'bg-amber-500/15 border-amber-500/60 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-900/60 hover:bg-slate-800/80 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-slate-400">{idea.genre}</span>
                  <IconComponent className={`w-4 h-4 ${isSelected ? 'text-amber-400' : 'text-slate-500'}`} />
                </div>
                <h4 className="font-bold text-sm text-white font-cairo">{idea.title}</h4>
                <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{idea.prompt}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Story Textarea Input */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <label className="text-sm font-bold text-slate-200 flex items-center gap-2">
            <span>نص القصة أو الفكرة:</span>
            <span className="text-xs font-normal text-slate-400">
              (اكتب فكرة في سطر واحد أو الصق قصة كاملة باللغة العربية)
            </span>
          </label>
          <span className="text-xs font-mono text-slate-500">
            {storyPrompt.trim().length} حرف
          </span>
        </div>

        <div className="relative">
          <textarea
            rows={5}
            value={storyPrompt}
            onChange={(e) => {
              setStoryPrompt(e.target.value);
              setSelectedIdeaIndex(null);
            }}
            placeholder="مثال: زيد وسلمى يذهبان في رحلة مدرسية إلى متحف الفضاء القديم، ويكتشفان نموذجاً مصغراً لكوكب مجهول يحتوي على رسالة سرية حول حماية البيئة..."
            className="w-full p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-all font-cairo leading-relaxed resize-none shadow-inner"
          />
        </div>
      </div>

      {/* Production Options: Ratio & Scenes Count */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Aspect Ratio Selector */}
        <div className="bg-slate-900/70 p-5 rounded-2xl border border-slate-800 flex flex-col gap-3">
          <label className="text-xs font-bold text-slate-300 block">
            نوع الفيديو ونسبة الأبعاد (Aspect Ratio):
          </label>

          <div className="grid grid-cols-2 gap-3">
            {/* 16:9 YouTube Episode */}
            <button
              type="button"
              onClick={() => setAspectRatio('16:9')}
              className={`p-4 rounded-xl border flex flex-col items-center gap-2 text-center transition-all ${
                aspectRatio === '16:9'
                  ? 'bg-amber-500/15 border-amber-500 text-white shadow-md'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-800/60'
              }`}
            >
              <div className="w-12 h-7 rounded border-2 border-current flex items-center justify-center">
                <Tv className="w-4 h-4" />
              </div>
              <span className="font-bold text-xs sm:text-sm">16:9 حلقة يوتيوب</span>
              <span className="text-[10px] text-slate-400">فيديو أفقي كامل 1080p</span>
            </button>

            {/* 9:16 YouTube Shorts */}
            <button
              type="button"
              onClick={() => setAspectRatio('9:16')}
              className={`p-4 rounded-xl border flex flex-col items-center gap-2 text-center transition-all ${
                aspectRatio === '9:16'
                  ? 'bg-amber-500/15 border-amber-500 text-white shadow-md'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-800/60'
              }`}
            >
              <div className="w-7 h-12 rounded border-2 border-current flex items-center justify-center">
                <Smartphone className="w-4 h-4" />
              </div>
              <span className="font-bold text-xs sm:text-sm">9:16 يوتيوب شورتس</span>
              <span className="text-[10px] text-slate-400">فيديو رأسي تيك توك وشورتس</span>
            </button>
          </div>
        </div>

        {/* Scene Count Slider */}
        <div className="bg-slate-900/70 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-300">
                عدد المشاهد المطلوبة (Scenes Count):
              </label>
              <span className="font-bold text-base text-amber-400 font-mono">
                {targetSceneCount} مشاهد (~{targetSceneCount * 6} ثانية)
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mb-3">
              {aspectRatio === '9:16' ? 'يوصى بـ 4 إلى 6 مشاهد لفيديوهات الشورتس السريعة' : 'يوصى بـ 6 إلى 10 مشاهد للحلقات القصصية الكاملة'}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <input
              type="range"
              min={4}
              max={12}
              step={1}
              value={targetSceneCount}
              onChange={(e) => setTargetSceneCount(parseInt(e.target.value))}
              className="w-full accent-amber-500 h-2 bg-slate-950 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>4 مشاهد (شورتس)</span>
              <span>8 مشاهد (متوسط)</span>
              <span>12 مشهداً (حلقة موسعة)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Cast Selection from Character Bible */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-400" />
            <span className="text-sm font-bold text-slate-200">
              اختر أبطال الحلقة من مكتبة الشخصيات الثابتة ({selectedCharacterIds.length} محدد):
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenCharacterBible}
            className="text-xs text-purple-400 hover:text-purple-300 font-semibold underline flex items-center gap-1"
          >
            <span>إدارة الشخصيات / إضافة بطل</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {characters.map((char) => {
            const isSelected = selectedCharacterIds.includes(char.id);
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => onToggleCharacter(char.id)}
                className={`p-3 rounded-2xl border flex items-center gap-3 text-right transition-all ${
                  isSelected
                    ? 'bg-purple-950/40 border-purple-500 text-white shadow-md shadow-purple-500/10'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-800/60'
                }`}
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-700 shrink-0 bg-slate-950">
                  <img
                    src={char.masterReferenceImage}
                    alt={char.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col min-w-0">
                  <h4 className="font-bold text-sm text-white font-cairo truncate">{char.name}</h4>
                  <span className="text-[10px] text-amber-400 truncate">{char.role}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* PRIMARY CTA: ONE-CLICK GENERATE FULL CARTOON */}
      <div className="flex flex-col items-center gap-3 pt-4 border-t border-slate-800">
        <button
          type="button"
          onClick={onStartProduction}
          disabled={isProducing || !storyPrompt.trim()}
          className="relative group w-full sm:w-auto px-8 sm:px-12 py-4 sm:py-5 rounded-2xl bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 hover:from-amber-400 hover:via-rose-400 hover:to-purple-500 text-white font-black text-lg sm:text-xl font-cairo shadow-2xl shadow-rose-500/25 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
        >
          <Clapperboard className="w-6 h-6 sm:w-7 sm:h-7 animate-bounce" />
          <span>اصنع الحلقة تلقائياً (One-Click Auto Cartoon)</span>
        </button>

        <p className="text-xs text-slate-400 text-center flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
          <span>
            سيتولى الذكاء الاصطناعي كتابة السيناريو المشكول، رسم المشاهد مع ثبات الملامح، وتسجيل الأصوات الفصيحة تلقائياً.
          </span>
        </p>
      </div>
    </div>
  );
};
