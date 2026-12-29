import React, { useRef, useEffect, useState, useCallback } from 'react';
import type { Episode, Scene } from '../types';
import { audioSynth } from '../services/audioSynth';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Maximize2 } from 'lucide-react';


interface CanvasPlayerProps {
  episode: Episode;
  isRecording?: boolean;
  onRecordingComplete?: () => void;
  onTimeUpdate?: (currentTime: number, totalDuration: number, currentSceneIndex: number) => void;
}

export const CanvasPlayer: React.FC<CanvasPlayerProps> = ({
  episode,
  isRecording = false,
  onRecordingComplete,
  onTimeUpdate,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Loaded images cache
  const imagesCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());

  // Animation frame and timing refs
  const animFrameRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number | null>(null);
  const isPlayingRef = useRef(false);
  const currentTimeRef = useRef(0);
  const lastTriggeredSceneIndexRef = useRef<number>(-1);
  const isMutedRef = useRef(false);

  // Durations
  const INTRO_DURATION = 3.5;
  const MORAL_DURATION = 4.5;
  const OUTRO_DURATION = 3.5;

  // Calculate total timeline
  const getSceneDurations = useCallback(() => {
    return episode.scenes.map((s) => Math.max(4, s.durationSeconds || 6));
  }, [episode.scenes]);

  const getTotalDuration = useCallback(() => {
    const sceneDurs = getSceneDurations();
    const scenesTotal = sceneDurs.reduce((acc, d) => acc + d, 0);
    return INTRO_DURATION + scenesTotal + MORAL_DURATION + OUTRO_DURATION;
  }, [getSceneDurations]);

  const totalDuration = getTotalDuration();

  // Sync refs with state
  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  // Preload all scene images into memory cache
  useEffect(() => {
    episode.scenes.forEach((scene) => {
      if (scene.imageUrl && !imagesCacheRef.current.has(scene.imageUrl)) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = scene.imageUrl;
        img.onload = () => {
          imagesCacheRef.current.set(scene.imageUrl!, img);
        };
      }
    });
  }, [episode.scenes]);

  // Map current time to timeline segment
  const getTimelineSegment = useCallback(
    (time: number) => {
      if (time < INTRO_DURATION) {
        return { type: 'intro' as const, progress: time / INTRO_DURATION, sceneIndex: -1 };
      }

      let elapsed = INTRO_DURATION;
      const sceneDurs = getSceneDurations();

      for (let i = 0; i < episode.scenes.length; i++) {
        const dur = sceneDurs[i];
        if (time < elapsed + dur) {
          const sceneProgress = (time - elapsed) / dur;
          return {
            type: 'scene' as const,
            sceneIndex: i,
            scene: episode.scenes[i],
            progress: sceneProgress,
            sceneElapsed: time - elapsed,
            duration: dur,
          };
        }
        elapsed += dur;
      }

      if (time < elapsed + MORAL_DURATION) {
        return {
          type: 'moral' as const,
          progress: (time - elapsed) / MORAL_DURATION,
          sceneIndex: episode.scenes.length,
        };
      }

      return {
        type: 'outro' as const,
        progress: Math.min(1, (time - elapsed - MORAL_DURATION) / OUTRO_DURATION),
        sceneIndex: episode.scenes.length + 1,
      };
    },
    [episode.scenes, getSceneDurations]
  );

  // Render a frame on the canvas
  const renderFrame = useCallback(
    (time: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const is16by9 = episode.aspectRatio === '16:9';
      const width = is16by9 ? 1280 : 720;
      const height = is16by9 ? 720 : 1280;

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      ctx.clearRect(0, 0, width, height);

      const segment = getTimelineSegment(time);

      // --- INTRO CARD ---
      if (segment.type === 'intro') {
        renderIntroCard(ctx, width, height, segment.progress, episode.title);
      }
      // --- REGULAR SCENE ---
      else if (segment.type === 'scene') {
        const { scene, progress, sceneIndex, sceneElapsed } = segment;

        // Check if we entered a new scene to play SFX and trigger speech
        if (lastTriggeredSceneIndexRef.current !== sceneIndex) {
          lastTriggeredSceneIndexRef.current = sceneIndex;
          if (isPlayingRef.current && !isMutedRef.current) {
            audioSynth.playSFX(scene.sfx);
            // Trigger voice lines if available
            triggerSceneVoiceLines(scene);
          }
        }

        renderSceneImage(ctx, width, height, scene, progress);
        renderSubtitles(ctx, width, height, scene, sceneElapsed);
      }
      // --- MORAL CARD ---
      else if (segment.type === 'moral') {
        if (lastTriggeredSceneIndexRef.current !== 999) {
          lastTriggeredSceneIndexRef.current = 999;
          if (isPlayingRef.current && !isMutedRef.current) {
            audioSynth.playSFX('sparkle');
          }
        }
        renderMoralCard(ctx, width, height, segment.progress, episode.moralOfStory);
      }
      // --- OUTRO CARD ---
      else if (segment.type === 'outro') {
        if (lastTriggeredSceneIndexRef.current !== 1000) {
          lastTriggeredSceneIndexRef.current = 1000;
          if (isPlayingRef.current && !isMutedRef.current) {
            audioSynth.playSFX('fanfare');
          }
        }
        renderOutroCard(ctx, width, height, segment.progress);
      }
    },
    [episode, getTimelineSegment]
  );

  // Trigger voice lines for a scene
  const triggerSceneVoiceLines = (scene: Scene) => {
    if (!scene.narrationLines || scene.narrationLines.length === 0) return;
    // Play voiceover lines sequentially
    let delay = 0;
    scene.narrationLines.forEach((line) => {
      setTimeout(() => {
        if (!isPlayingRef.current || isMutedRef.current) return;
        if (line.audioDataUrl) {
          audioSynth.playVoiceAudio(line.audioDataUrl).catch(() => {});
        } else {
          audioSynth.speakArabicWebSpeech(line.vocalizedFushaText || line.arabicDisplayText).catch(() => {});
        }
      }, delay);
      delay += line.audioDurationMs || 3500;
    });
  };

  // Intro Card Drawing
  const renderIntroCard = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    progress: number,
    title: string
  ) => {
    // Rich gradient background
    const grad = ctx.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, w * 0.7);
    grad.addColorStop(0, '#312e81');
    grad.addColorStop(0.7, '#0f172a');
    grad.addColorStop(1, '#020617');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Floating golden stars/sparkles
    const starCount = 20;
    ctx.save();
    for (let i = 0; i < starCount; i++) {
      const angle = (i / starCount) * Math.PI * 2 + progress * 0.5;
      const rad = (w * 0.35) * (0.6 + Math.sin(i * 1.7) * 0.3);
      const sx = w / 2 + Math.cos(angle) * rad;
      const sy = h / 2 + Math.sin(angle) * (rad * 0.6);
      const starAlpha = 0.4 + Math.sin(progress * 10 + i) * 0.4;
      ctx.fillStyle = `rgba(253, 224, 71, ${starAlpha})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 3 + (i % 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Studio Badge
    ctx.save();
    const badgeY = h * 0.32;
    ctx.fillStyle = '#f59e0b';
    ctx.font = `bold ${Math.round(w * 0.024)}px 'Cairo', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('🎬 حكايات تون AI • استوديو الكرتون', w / 2, badgeY);

    // Episode Title with 3D drop shadow and pop entrance
    const titleScale = 0.85 + Math.min(1, progress * 1.5) * 0.15;
    const titleY = h * 0.48;
    const fontSize = Math.round(w * (w > 800 ? 0.045 : 0.065));

    ctx.save();
    ctx.translate(w / 2, titleY);
    ctx.scale(titleScale, titleScale);
    ctx.translate(-w / 2, -titleY);

    ctx.font = `900 ${fontSize}px 'Cairo', sans-serif`;
    ctx.textAlign = 'center';

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillText(title, w / 2 + 3, titleY + 4);

    // Golden gradient fill
    const textGrad = ctx.createLinearGradient(w / 2 - 200, titleY - 30, w / 2 + 200, titleY + 10);
    textGrad.addColorStop(0, '#fef08a');
    textGrad.addColorStop(0.5, '#fde047');
    textGrad.addColorStop(1, '#f59e0b');
    ctx.fillStyle = textGrad;
    ctx.fillText(title, w / 2, titleY);

    // Subtitle
    ctx.fillStyle = '#94a3b8';
    ctx.font = `600 ${Math.round(fontSize * 0.4)}px 'Tajawal', sans-serif`;
    ctx.fillText('قِصَّةٌ كَرْتُونِيَّةٌ هَادِفَةٌ وَمُمْتِعَةٌ', w / 2, titleY + fontSize * 0.7);

    ctx.restore();
  };

  // Scene Image Rendering with Smooth Camera Motion (Ken Burns)
  const renderSceneImage = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    scene: Scene,
    progress: number
  ) => {
    const img = scene.imageUrl ? imagesCacheRef.current.get(scene.imageUrl) : null;

    if (!img) {
      // Solid fallback if image is loading
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#38bdf8';
      ctx.font = "24px 'Cairo', sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText('جاري تحميل المشهد...', w / 2, h / 2);
      return;
    }

    ctx.save();

    // Camera Motion Calculations
    let scale = 1.0;
    let dx = 0;
    let dy = 0;

    switch (scene.cameraMotion) {
      case 'zoomIn':
        scale = 1.0 + progress * 0.15;
        break;
      case 'zoomOut':
        scale = 1.15 - progress * 0.15;
        break;
      case 'panLeft':
        scale = 1.12;
        dx = (1 - progress) * (w * 0.08) - (w * 0.04);
        break;
      case 'panRight':
        scale = 1.12;
        dx = progress * (w * 0.08) - (w * 0.04);
        break;
      case 'panUp':
        scale = 1.12;
        dy = (1 - progress) * (h * 0.06) - (h * 0.03);
        break;
      default:
        scale = 1.0;
    }

    // Apply scale and translation from center
    ctx.translate(w / 2 + dx, h / 2 + dy);
    ctx.scale(scale, scale);
    ctx.translate(-w / 2, -h / 2);

    // Draw image maintaining aspect ratio
    ctx.drawImage(img, 0, 0, w, h);

    ctx.restore();

    // Vignette overlay for cinematic depth
    const vignette = ctx.createRadialGradient(w / 2, h / 2, w * 0.35, w / 2, h / 2, w * 0.7);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.4)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
  };

  // Subtitles Rendering with High Readability Diacritics
  const renderSubtitles = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    scene: Scene,
    sceneElapsed: number
  ) => {
    if (!scene.narrationLines || scene.narrationLines.length === 0) return;

    // Find which narration line is active
    let accumulatedTime = 0;
    let activeLine = scene.narrationLines[0];

    for (const line of scene.narrationLines) {
      const lineDur = (line.audioDurationMs || 3500) / 1000;
      if (sceneElapsed >= accumulatedTime && sceneElapsed < accumulatedTime + lineDur) {
        activeLine = line;
        break;
      }
      accumulatedTime += lineDur;
    }

    if (!activeLine) return;

    const textToDisplay = activeLine.vocalizedFushaText || activeLine.arabicDisplayText;
    const speaker = activeLine.speakerName || 'الراوي';

    ctx.save();

    const isNarrator = activeLine.speakerId === 'narrator';
    const badgeColor = isNarrator ? '#f59e0b' : '#38bdf8';

    const fontSize = Math.max(18, Math.round(w * (w > 800 ? 0.026 : 0.036)));
    const badgeFontSize = Math.max(14, Math.round(fontSize * 0.7));

    ctx.font = `bold ${fontSize}px 'Cairo', sans-serif`;
    const textMetrics = ctx.measureText(textToDisplay);
    const boxWidth = Math.min(w * 0.92, textMetrics.width + 60);
    const boxHeight = fontSize * 2.5;

    // Subtitle box position: bottom safe-zone
    const boxX = (w - boxWidth) / 2;
    const boxY = h * 0.82;

    // Rounded pill background
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = badgeColor;
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxWidth, boxHeight, [16]);
    ctx.fill();
    ctx.stroke();

    // Speaker pill badge
    const badgeText = `● ${speaker}`;
    ctx.font = `bold ${badgeFontSize}px 'Cairo', sans-serif`;
    ctx.fillStyle = badgeColor;
    ctx.textAlign = 'right';
    ctx.fillText(badgeText, boxX + boxWidth - 20, boxY + badgeFontSize + 10);

    // Vocalized Arabic Text
    ctx.font = `700 ${fontSize}px 'Cairo', sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(textToDisplay, w / 2, boxY + boxHeight - 16);

    ctx.restore();
  };

  // Moral Card Drawing
  const renderMoralCard = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    progress: number,
    moral: string
  ) => {
    // Royal Indigo & Gold backdrop
    const grad = ctx.createRadialGradient(w / 2, h / 2, 80, w / 2, h / 2, w * 0.7);
    grad.addColorStop(0, '#4c1d95');
    grad.addColorStop(0.6, '#1e1b4b');
    grad.addColorStop(1, '#020617');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    // Glowing golden star emblem
    const starY = h * 0.3;
    ctx.translate(w / 2, starY);
    ctx.rotate(progress * 0.2);

    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    const spikes = 5;
    const outerRadius = w * 0.045;
    const innerRadius = outerRadius * 0.45;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerRadius : innerRadius;
      const angle = (i * Math.PI) / spikes;
      if (i === 0) ctx.moveTo(Math.cos(angle) * r, Math.sin(angle) * r);
      else ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Moral Banner
    ctx.save();
    ctx.font = `bold ${Math.round(w * 0.03)}px 'Cairo', sans-serif`;
    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'center';
    ctx.fillText('🌟 العِبرَةُ المُسْتَفَادَةُ مِنَ القِصَّةِ 🌟', w / 2, h * 0.45);

    // Moral Text
    const moralFontSize = Math.round(w * (w > 800 ? 0.034 : 0.046));
    ctx.font = `800 ${moralFontSize}px 'Cairo', sans-serif`;
    ctx.fillStyle = '#ffffff';

    // Wrap moral text if long
    const maxWidth = w * 0.85;
    const words = moral.split(' ');
    let line = '';
    let y = h * 0.58;
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      if (metrics.width > maxWidth && n > 0) {
        ctx.fillText(line, w / 2, y);
        line = words[n] + ' ';
        y += moralFontSize * 1.4;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, w / 2, y);

    ctx.restore();
  };

  // Outro Card Drawing
  const renderOutroCard = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    _progress: number
  ) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(0.5, '#1e293b');
    grad.addColorStop(1, '#020617');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    // Channel Logo
    ctx.font = `bold ${Math.round(w * 0.05)}px 'Cairo', sans-serif`;
    ctx.fillStyle = '#f59e0b';
    ctx.textAlign = 'center';
    ctx.fillText('🎬 حكايات تون AI', w / 2, h * 0.38);

    ctx.font = `700 ${Math.round(w * 0.03)}px 'Cairo', sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText('هل أعجبتكم القصة يا أصدقائي؟', w / 2, h * 0.48);

    // Red Subscribe Button
    const btnW = w * 0.38;
    const btnH = h * 0.1;
    const btnX = (w - btnW) / 2;
    const btnY = h * 0.58;

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, btnW, btnH, [16]);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.round(btnH * 0.45)}px 'Cairo', sans-serif`;
    ctx.fillText('🔔 اشترك في القناة للمزيد', w / 2, btnY + btnH * 0.65);

    ctx.restore();
  };

  // Main Animation Tick Loop
  useEffect(() => {
    let active = true;

    const tick = (timestamp: number) => {
      if (!active) return;

      if (!lastTimestampRef.current) {
        lastTimestampRef.current = timestamp;
      }

      const delta = (timestamp - lastTimestampRef.current) / 1000;
      lastTimestampRef.current = timestamp;

      if (isPlayingRef.current) {
        const nextTime = currentTimeRef.current + delta;
        if (nextTime >= totalDuration) {
          // Reached end of episode
          currentTimeRef.current = totalDuration;
          setCurrentTime(totalDuration);
          setIsPlaying(false);
          audioSynth.stopBackgroundMusic();
          if (onRecordingComplete) onRecordingComplete();
        } else {
          currentTimeRef.current = nextTime;
          setCurrentTime(nextTime);
        }
      }

      renderFrame(currentTimeRef.current);

      if (onTimeUpdate) {
        const seg = getTimelineSegment(currentTimeRef.current);
        onTimeUpdate(currentTimeRef.current, totalDuration, seg.sceneIndex);
      }

      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      active = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [totalDuration, renderFrame, onTimeUpdate, onRecordingComplete, getTimelineSegment]);

  // Initial draw when episode changes
  useEffect(() => {
    currentTimeRef.current = 0;
    setCurrentTime(0);
    lastTriggeredSceneIndexRef.current = -1;
    renderFrame(0);
  }, [episode, renderFrame]);

  // Handle Play/Pause
  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      audioSynth.stopBackgroundMusic();
    } else {
      if (currentTime >= totalDuration - 0.2) {
        currentTimeRef.current = 0;
        setCurrentTime(0);
        lastTriggeredSceneIndexRef.current = -1;
      }
      setIsPlaying(true);
      if (!isMuted) {
        audioSynth.startBackgroundMusic();
      }
    }
  };

  const handleRestart = () => {
    currentTimeRef.current = 0;
    setCurrentTime(0);
    lastTriggeredSceneIndexRef.current = -1;
    renderFrame(0);
    if (!isPlaying) {
      setIsPlaying(true);
      if (!isMuted) audioSynth.startBackgroundMusic();
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    currentTimeRef.current = val;
    setCurrentTime(val);
    lastTriggeredSceneIndexRef.current = -1;
    renderFrame(val);
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (next) {
      audioSynth.stopBackgroundMusic();
    } else if (isPlaying) {
      audioSynth.startBackgroundMusic();
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const is16by9 = episode.aspectRatio === '16:9';

  return (
    <div
      ref={containerRef}
      className={`relative flex flex-col items-center justify-center bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 shadow-2xl transition-all ${
        isFullscreen ? 'w-screen h-screen' : 'w-full'
      }`}
    >
      {/* Canvas Viewport */}
      <div
        className={`relative flex items-center justify-center w-full bg-black ${
          is16by9 ? 'aspect-video' : 'max-h-[640px] aspect-[9/16]'
        }`}
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full object-contain cursor-pointer"
          onClick={togglePlay}
        />

        {/* Big Center Play Overlay when paused */}
        {!isPlaying && (
          <button
            onClick={togglePlay}
            className="absolute z-10 flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-500/90 text-white shadow-xl hover:bg-amber-400 hover:scale-110 active:scale-95 transition-all backdrop-blur-sm"
            aria-label="تشغيل"
          >
            <Play className="w-8 h-8 sm:w-10 sm:h-10 ml-1 fill-white" />
          </button>
        )}

        {/* Recording Indicator Badge */}
        {isRecording && (
          <div className="absolute top-4 right-4 z-20 flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-600/90 text-white text-xs font-bold shadow-lg animate-studio-pulse">
            <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
            جاري تسجيل وتصدير الفيديو...
          </div>
        )}

        {/* Aspect Ratio Badge */}
        <div className="absolute top-4 left-4 z-10 px-2.5 py-1 rounded-md bg-slate-900/80 backdrop-blur-md text-xs font-medium text-slate-300 border border-slate-700/50">
          {is16by9 ? '16:9 حلقة يوتيوب' : '9:16 يوتيوب شورتس'}
        </div>
      </div>

      {/* Control Bar */}
      <div className="w-full p-3 sm:p-4 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 flex flex-col gap-2">
        {/* Timeline Slider */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-slate-400 w-10 text-right">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={totalDuration || 1}
            step={0.1}
            value={currentTime}
            onChange={handleSeek}
            className="flex-1 h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
          <span className="text-xs font-mono text-slate-400 w-10 text-left">
            {formatTime(totalDuration)}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              className="p-2 sm:px-4 sm:py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold flex items-center gap-2 transition-all active:scale-95 shadow-md"
              title={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
              <span className="hidden sm:inline">{isPlaying ? 'إيقاف' : 'تشغيل'}</span>
            </button>

            <button
              onClick={handleRestart}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
              title="إعادة التشغيل من البداية"
            >
              <RotateCcw className="w-5 h-5" />
            </button>

            <button
              onClick={toggleMute}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
              title={isMuted ? 'تشغيل الصوت' : 'كتم الصوت'}
            >
              {isMuted ? <VolumeX className="w-5 h-5 text-rose-400" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>

          {/* Scene Jump Pills */}
          <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400">
            <span>المشاهد:</span>
            {episode.scenes.map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  const durs = getSceneDurations();
                  const targetTime = INTRO_DURATION + durs.slice(0, idx).reduce((a, b) => a + b, 0);
                  currentTimeRef.current = targetTime;
                  setCurrentTime(targetTime);
                  lastTriggeredSceneIndexRef.current = -1;
                  renderFrame(targetTime);
                }}
                className={`w-7 h-7 rounded-lg font-bold flex items-center justify-center transition-all ${
                  getTimelineSegment(currentTime).sceneIndex === idx
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
              title="شاشة كاملة"
            >
              <Maximize2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
