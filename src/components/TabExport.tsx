import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { Episode } from '../types';
import { videoRecorder } from '../services/videoRecorder';
import { audioSynth } from '../services/audioSynth';
import confetti from 'canvas-confetti';
import {
  Download,
  Copy,
  Check,
  Video,
  Image as ImageIcon,
  Film,
  Loader2,
  FileText,
  Tag,
} from 'lucide-react';

interface TabExportProps {
  currentEpisode: Episode | null;
}

export const TabExport: React.FC<TabExportProps> = ({ currentEpisode }) => {
  // Video Recording State
  const [isExportingVideo, setIsExportingVideo] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [videoDownloadUrl, setVideoDownloadUrl] = useState<string | null>(null);
  const [videoExtension, setVideoExtension] = useState('webm');

  // Thumbnail Maker State
  const thumbnailCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedBackgroundSceneIdx, setSelectedBackgroundSceneIdx] = useState<number>(0);
  const [thumbHeadline, setThumbHeadline] = useState('');
  const [thumbBadge, setThumbBadge] = useState('⭐ قصة هادفة');
  const [thumbBadgeColor, setThumbBadgeColor] = useState('#f59e0b');

  // Copy Feedback State
  const [copiedField, setCopiedField] = useState<'title' | 'desc' | 'tags' | null>(null);

  // Initialize headline from episode title
  useEffect(() => {
    if (currentEpisode && !thumbHeadline) {
      setThumbHeadline(currentEpisode.title || 'قصة كرتونية جديدة');
    }
  }, [currentEpisode, thumbHeadline]);

  // Redraw Thumbnail on Canvas
  const drawThumbnail = useCallback(() => {
    const canvas = thumbnailCanvasRef.current;
    if (!canvas || !currentEpisode) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const is16by9 = currentEpisode.aspectRatio === '16:9';
    const w = is16by9 ? 1280 : 720;
    const h = is16by9 ? 720 : 1280;

    canvas.width = w;
    canvas.height = h;

    // 1. Draw Background Image
    const scene = currentEpisode.scenes[selectedBackgroundSceneIdx] || currentEpisode.scenes[0];
    const imgUrl = scene?.imageUrl || currentEpisode.thumbnailUrl;

    const renderOverlayElements = () => {
      // Dark vignette gradient for readability
      const grad = ctx.createLinearGradient(0, h * 0.4, 0, h);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.4)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0.85)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Top Channel Watermark
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(30, 30, w > 800 ? 220 : 180, 50, [14]);
      ctx.fill();
      ctx.stroke();

      ctx.font = `bold ${w > 800 ? 22 : 18}px 'Cairo', sans-serif`;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText('🎬 حكايات تون AI', 30 + (w > 800 ? 110 : 90), 62);
      ctx.restore();

      // Eye-catching Sticker Badge
      if (thumbBadge) {
        ctx.save();
        const badgeW = w > 800 ? 260 : 200;
        const badgeH = 55;
        const badgeX = w - badgeW - 30;
        const badgeY = 30;

        ctx.fillStyle = thumbBadgeColor;
        ctx.beginPath();
        ctx.roundRect(badgeX, badgeY, badgeW, badgeH, [16]);
        ctx.fill();

        ctx.font = `900 ${w > 800 ? 24 : 19}px 'Cairo', sans-serif`;
        ctx.fillStyle = '#0f172a';
        ctx.textAlign = 'center';
        ctx.fillText(thumbBadge, badgeX + badgeW / 2, badgeY + 36);
        ctx.restore();
      }

      // Bold Cartoon Headline with heavy stroke and shadow
      ctx.save();
      const fontSize = Math.round(w * (w > 800 ? 0.065 : 0.08));
      ctx.font = `900 ${fontSize}px 'Cairo', sans-serif`;
      ctx.textAlign = 'center';

      const textY = h * 0.86;

      // Heavy black outline
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 14;
      ctx.lineJoin = 'round';
      ctx.strokeText(thumbHeadline, w / 2, textY);

      // Inner glowing fill
      const textGrad = ctx.createLinearGradient(0, textY - 60, 0, textY + 10);
      textGrad.addColorStop(0, '#fef08a');
      textGrad.addColorStop(0.5, '#fde047');
      textGrad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = textGrad;
      ctx.fillText(thumbHeadline, w / 2, textY);

      ctx.restore();

      // Outer Golden Border Frame
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 12;
      ctx.strokeRect(6, 6, w - 12, h - 12);
    };

    if (imgUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = imgUrl;
      img.onload = () => {
        ctx.drawImage(img, 0, 0, w, h);
        renderOverlayElements();
      };
    } else {
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, 0, w, h);
      renderOverlayElements();
    }
  }, [currentEpisode, selectedBackgroundSceneIdx, thumbHeadline, thumbBadge, thumbBadgeColor]);

  useEffect(() => {
    drawThumbnail();
  }, [drawThumbnail]);

  if (!currentEpisode) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-400">
        يرجى فتح حلقة أولاً للوصول إلى أدوات التصدير واليوتيوب.
      </div>
    );
  }

  // Handle Video Export
  const handleStartExport = async () => {
    // Find the canvas element from document
    const canvas = document.querySelector('canvas') as HTMLCanvasElement;
    if (!canvas) {
      alert('يرجى الانتقال إلى تبويب الأستوديو والتأكد من ظهور الشاشة قبل بدء التسجيل.');
      return;
    }

    setIsExportingVideo(true);
    setExportProgress(10);
    setVideoDownloadUrl(null);

    const audioStream = audioSynth.getExportStream();
    const started = videoRecorder.startRecording(canvas, audioStream, 30);

    if (!started) {
      setIsExportingVideo(false);
      alert('تعذر بدء مسجل الفيديو في المتصفح.');
      return;
    }

    // Play procedural background music during recording
    audioSynth.startBackgroundMusic();

    // Track recording progress
    const totalSecs = currentEpisode.scenes.reduce((acc, s) => acc + (s.durationSeconds || 6), 0) + 11.5;
    const interval = setInterval(() => {
      setExportProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval);
          return 95;
        }
        return prev + 100 / (totalSecs * 5);
      });
    }, 200);

    // Stop after duration
    setTimeout(async () => {
      clearInterval(interval);
      try {
        const result = await videoRecorder.stopRecording();
        audioSynth.stopBackgroundMusic();
        setVideoDownloadUrl(result.url);
        setVideoExtension(result.ext);
        setExportProgress(100);
        setIsExportingVideo(false);

        // Celebration confetti
        confetti({
          particleCount: 120,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {
        console.error('Export recording failed', e);
        setIsExportingVideo(false);
      }
    }, totalSecs * 1000);
  };

  const handleDownloadThumbnail = () => {
    const canvas = thumbnailCanvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `thumbnail_${currentEpisode.title.replace(/\s+/g, '_')}.png`;
    link.href = canvas.toDataURL('image/png', 0.95);
    link.click();
  };

  const handleCopyText = (text: string, field: 'title' | 'desc' | 'tags') => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 3000);
  };

  const seo = currentEpisode.youtubeSEO || {
    title: `${currentEpisode.title} | كرتون أطفال هادف باللغة العربية الفصحى`,
    description: `أهلاً بكم في قصة ${currentEpisode.title}!\n\nالعِبرة المستفادة: ${currentEpisode.moralOfStory}\n\nاشتركوا في قناة حكايات تون AI لمشاهدة المزيد!`,
    tags: ['حكايات تون', 'كرتون اطفال', 'العربية الفصحى', 'قصص اطفال هادفة', 'يوتيوب اطفال'],
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8 flex flex-col gap-8 animate-fade-in">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-red-600/15 text-red-500 border border-red-500/30">
            <svg className="w-7 h-7 fill-current" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black font-cairo text-white">
              أستوديو التصدير ونشر يوتيوب (YouTube Studio Kit)
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              تصدير فيديو الحلقة عالي الدقة، تصميم صورة مصغرة احترافية، ونسخ حزمة الكلمات المفتاحية بضغطة واحدة!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-bold text-amber-400">
            {currentEpisode.aspectRatio === '16:9' ? '16:9 فيديو يوتيوب' : '9:16 يوتيوب شورتس'}
          </span>
        </div>
      </div>

      {/* SECTION 1: Video Export Card */}
      <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-5 sm:p-7 flex flex-col gap-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Video className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-lg text-white font-cairo">
              1. تصدير فيديو الحلقة كاملاً (Direct Video Export)
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            Full HD 1080p • 30 FPS • Synchronized Audio
          </span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col gap-1 text-center sm:text-right">
            <span className="text-sm font-bold text-slate-200">
              رندرة الفيديو مع دمج الترجمة المشكولة، المؤثرات الصوتية والموسيقى
            </span>
            <span className="text-xs text-slate-400">
              يتم تسجيل المشاهد وحركات الكاميرا السينمائية مع طبقات الصوت وتوليد ملف {videoExtension.toUpperCase()} جاهز للرفع على يوتيوب مباشرة.
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {videoDownloadUrl ? (
              <a
                href={videoDownloadUrl}
                download={`hikayattoon_${currentEpisode.title.replace(/\s+/g, '_')}.${videoExtension}`}
                className="px-6 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all active:scale-95"
              >
                <Download className="w-5 h-5" />
                <span>تحميل الفيديو جاهزاً ({videoExtension.toUpperCase()})</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={handleStartExport}
                disabled={isExportingVideo}
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-red-600/25 transition-all disabled:opacity-50 active:scale-95"
              >
                {isExportingVideo ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>جاري رندرة وتصدير الفيديو...</span>
                  </>
                ) : (
                  <>
                    <Film className="w-5 h-5" />
                    <span>بدء رندرة وتصدير الفيديو</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Progress Bar during export */}
        {isExportingVideo && (
          <div className="flex flex-col gap-1.5 animate-fade-in">
            <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
              <div
                className="bg-gradient-to-r from-amber-500 via-rose-500 to-red-500 h-full transition-all duration-300"
                style={{ width: `${Math.round(exportProgress)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-400 font-mono">
              <span>جاري تسجيل إطارات الكانفاس والصوت المتزامن...</span>
              <span>{Math.round(exportProgress)}%</span>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 2: YouTube Thumbnail Creator */}
      <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-5 sm:p-7 flex flex-col gap-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ImageIcon className="w-5 h-5 text-purple-400" />
            <h3 className="font-bold text-lg text-white font-cairo">
              2. صانع الصورة المصغرة الاحترافية (YouTube Thumbnail Maker)
            </h3>
          </div>
          <button
            type="button"
            onClick={handleDownloadThumbnail}
            className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-md transition-all active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span>تحميل الصورة المصغرة (1280x720)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Canvas Live Preview */}
          <div className="lg:col-span-7 flex flex-col gap-2">
            <div className="w-full aspect-video rounded-2xl overflow-hidden border-2 border-slate-700 bg-black shadow-2xl flex items-center justify-center">
              <canvas
                ref={thumbnailCanvasRef}
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-[11px] text-slate-400 text-center">
              معاينة فورية للصورة المصغرة كما ستظهر في نتائج بحث وتوصيات يوتيوب.
            </span>
          </div>

          {/* Controls & Customization */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Background Scene Picker */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-300">
                اختر خلفية الصورة المصغرة من مشاهد الحلقة:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {currentEpisode.scenes.map((scene, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedBackgroundSceneIdx(idx)}
                    className={`h-14 rounded-xl border overflow-hidden relative transition-all ${
                      selectedBackgroundSceneIdx === idx
                        ? 'border-amber-500 ring-2 ring-amber-500/50'
                        : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {scene.imageUrl ? (
                      <img
                        src={scene.imageUrl}
                        alt={`Scene ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-slate-950 flex items-center justify-center text-[10px] text-slate-500">
                        مشهد {idx + 1}
                      </div>
                    )}
                    <span className="absolute bottom-1 right-1 px-1 rounded bg-black/80 text-[9px] font-bold text-white">
                      #{idx + 1}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Headline Text */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-300">
                العنوان الكرتوني الجذاب فوق الصورة:
              </label>
              <input
                type="text"
                value={thumbHeadline}
                onChange={(e) => setThumbHeadline(e.target.value)}
                placeholder="عنوان جذاب للأطفال..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white focus:border-amber-500"
              />
            </div>

            {/* Sticker Badge Selector */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-300">
                شريط الملصق المميز (Sticker Badge):
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { text: '⭐ قصة هادفة', color: '#f59e0b' },
                  { text: '🔥 جديد وحصري', color: '#ef4444' },
                  { text: '🦁 مغامرة مشوقة', color: '#10b981' },
                  { text: '🌙 قبل النوم', color: '#8b5cf6' },
                  { text: '💡 حكمة وذكاء', color: '#06b6d4' },
                ].map((b, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setThumbBadge(b.text);
                      setThumbBadgeColor(b.color);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all border ${
                      thumbBadge === b.text
                        ? 'border-white text-white shadow-md'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                    }`}
                    style={{ backgroundColor: thumbBadge === b.text ? b.color : undefined }}
                  >
                    {b.text}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: YouTube SEO Metadata Kit */}
      <div className="bg-slate-900/90 rounded-3xl border border-slate-800 p-5 sm:p-7 flex flex-col gap-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-cyan-400" />
            <h3 className="font-bold text-lg text-white font-cairo">
              3. حزمة الكلمات المفتاحية والوصف ليوتيوب (SEO Metadata Pack)
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-medium">جاهز للنسخ المباشر</span>
        </div>

        {/* 1. Catchy YouTube Title */}
        <div className="flex flex-col gap-2 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
              <span>عنوان الفيديو ليوتيوب (Title):</span>
            </span>
            <button
              type="button"
              onClick={() => handleCopyText(seo.title, 'title')}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-all"
            >
              {copiedField === 'title' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">تم النسخ!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>نسخ العنوان</span>
                </>
              )}
            </button>
          </div>
          <p className="text-sm text-white font-bold font-cairo leading-relaxed select-all">
            {seo.title}
          </p>
        </div>

        {/* 2. YouTube Description */}
        <div className="flex flex-col gap-2 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
              <span>صندوق الوصف المنسق (Description):</span>
            </span>
            <button
              type="button"
              onClick={() => handleCopyText(seo.description, 'desc')}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-all"
            >
              {copiedField === 'desc' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">تم النسخ!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>نسخ الوصف</span>
                </>
              )}
            </button>
          </div>
          <pre className="text-xs text-slate-300 font-cairo whitespace-pre-wrap leading-relaxed select-all max-h-48 overflow-y-auto">
            {seo.description}
          </pre>
        </div>

        {/* 3. YouTube Tags */}
        <div className="flex flex-col gap-2 bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-400 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5" />
              <span>الكلمات المفتاحية والوسوم (Tags):</span>
            </span>
            <button
              type="button"
              onClick={() => handleCopyText(seo.tags.join(', '), 'tags')}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 flex items-center gap-1.5 transition-all"
            >
              {copiedField === 'tags' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">تم النسخ!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>نسخ جميع الكلمات</span>
                </>
              )}
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {seo.tags.map((tag, i) => (
              <span
                key={i}
                className="px-2.5 py-1 rounded-lg bg-slate-900 text-slate-300 text-xs font-medium border border-slate-800"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
