import React from 'react';
import type { AppSettings, Character, Episode } from '../types';
import { Clapperboard, Settings as SettingsIcon, Users, Key, CheckCircle2, AlertCircle } from 'lucide-react';

interface NavbarProps {
  activeTab: 'story' | 'studio' | 'export';
  setActiveTab: (tab: 'story' | 'studio' | 'export') => void;
  settings: AppSettings;
  characters: Character[];
  currentEpisode: Episode | null;
  onOpenSettings: () => void;
  onOpenCharacterBible: () => void;
  onToggleLanguage: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  settings,
  characters,
  currentEpisode,
  onOpenSettings,
  onOpenCharacterBible,
  onToggleLanguage,
}) => {
  const isArabic = settings.language === 'ar';
  const hasApiKey = Boolean(settings.apiKey?.trim());

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 transition-all">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-2.5 sm:gap-3 cursor-pointer" onClick={() => setActiveTab('story')}>
          <div className="relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 shadow-lg shadow-amber-500/20 text-white font-black text-xl">
            <Clapperboard className="w-5 h-5 sm:w-6 sm:h-6" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
            </span>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-base sm:text-xl font-black tracking-tight text-white font-cairo">
                {isArabic ? 'حكايات تون' : 'HikayatToon'}
              </span>
              <span className="px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-400 text-[10px] sm:text-xs font-bold border border-amber-500/30">
                AI
              </span>
            </div>
            <span className="text-[10px] sm:text-xs text-slate-400 hidden xs:inline">
              {isArabic ? 'استوديو كرتون يوتيوب للأطفال' : 'YouTube Kids Cartoon Studio'}
            </span>
          </div>
        </div>

        {/* 3-Tab Studio Navigation */}
        <nav className="flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-800 shadow-inner">
          <button
            onClick={() => setActiveTab('story')}
            className={`px-2.5 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'story'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span>1.</span>
            <span>{isArabic ? 'القصة والشخصيات' : 'Story & Cast'}</span>
          </button>

          <button
            onClick={() => setActiveTab('studio')}
            className={`px-2.5 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'studio'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span>2.</span>
            <span>{isArabic ? 'الأستوديو والمعاينة' : 'Studio Preview'}</span>
          </button>

          <button
            onClick={() => setActiveTab('export')}
            className={`px-2.5 sm:px-4 py-1.5 rounded-lg text-xs sm:text-sm font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'export'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <span>3.</span>
            <span>{isArabic ? 'التصدير ليوتيوب' : 'YouTube Export'}</span>
          </button>
        </nav>

        {/* Actions & Status Bar */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Character Bible Button */}
          <button
            onClick={onOpenCharacterBible}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-amber-400 text-xs sm:text-sm font-semibold transition-all"
            title="مكتبة الشخصيات الثابتة"
          >
            <Users className="w-4 h-4 text-purple-400" />
            <span className="hidden sm:inline">{isArabic ? 'مكتبة الشخصيات' : 'Character Bible'}</span>
            <span className="px-1.5 py-0.2 rounded-full bg-purple-500/20 text-purple-300 text-[10px] font-bold">
              {characters.length}
            </span>
          </button>

          {/* Gemini API Key Status Badge */}
          <button
            onClick={onOpenSettings}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all ${
              hasApiKey
                ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/60 hover:bg-emerald-900/40'
                : 'bg-amber-950/30 text-amber-400 border-amber-800/50 hover:bg-amber-900/30'
            }`}
            title={hasApiKey ? 'Gemini API متصل' : 'انقر لإدخال مفتاح Gemini API'}
          >
            {hasApiKey ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-400" />
            )}
            <span className="hidden md:inline">
              {hasApiKey ? 'Gemini متصل' : 'وضع تجريبي (بدون مفتاح)'}
            </span>
            <Key className="w-3.5 h-3.5 md:hidden" />
          </button>

          {/* Settings Modal Toggle */}
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all"
            title={isArabic ? 'الإعدادات والمفاتيح' : 'Settings'}
            aria-label="Settings"
          >
            <SettingsIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* Language Toggle */}
          <button
            onClick={onToggleLanguage}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all text-xs font-bold"
            title={isArabic ? 'Switch to English' : 'التحويل للعربية'}
          >
            <span className="font-mono">{isArabic ? 'EN' : 'عربي'}</span>
          </button>
        </div>
      </div>

      {/* Active episode breadcrumb indicator on mobile / small screens */}
      {currentEpisode && (
        <div className="bg-slate-900/50 border-t border-slate-800/40 px-4 py-1 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2 truncate">
            <span className="text-amber-400">الحلقة الحالية:</span>
            <span className="text-slate-200 font-semibold truncate">{currentEpisode.title}</span>
          </div>
          <span className="text-[11px] bg-slate-800 px-2 py-0.5 rounded text-slate-300 shrink-0">
            {currentEpisode.scenes.length} مشاهد • {currentEpisode.aspectRatio}
          </span>
        </div>
      )}
    </header>
  );
};
