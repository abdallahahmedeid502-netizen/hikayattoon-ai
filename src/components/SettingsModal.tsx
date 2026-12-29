import React, { useState } from 'react';
import type { AppSettings } from '../types';
import { geminiService } from '../services/gemini';
import { dbService } from '../services/db';
import {
  X,
  Key,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertTriangle,
  Sliders,
  Volume2,
  Download,
  Upload,
  ExternalLink,
  Loader2,
  Sparkles,
} from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSaveSettings: (settings: AppSettings) => void;
  onDataRestored?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  onDataRestored,
}) => {
  const [formData, setFormData] = useState<AppSettings>({ ...settings });
  const [showKey, setShowKey] = useState(false);
  const [isTestingKey, setIsTestingKey] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleTestKey = async () => {
    setIsTestingKey(true);
    setTestResult(null);
    try {
      const res = await geminiService.testApiKey(formData.apiKey, formData.textModel);
      setTestResult(res);
    } catch {
      setTestResult({ ok: false, message: 'حدث خطأ غير متوقع أثناء اختبار المفتاح.' });
    } finally {
      setIsTestingKey(false);
    }
  };

  const handleSave = () => {
    onSaveSettings(formData);
    onClose();
  };

  const handleExportBackup = async () => {
    try {
      const jsonStr = await dbService.exportBackup();
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hikayattoon_backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setBackupMessage('تم تصدير النسخة الاحتياطية بنجاح!');
      setTimeout(() => setBackupMessage(null), 4000);
    } catch (e: unknown) {
      const err = e as Error;
      setBackupMessage(`فشل التصدير: ${err.message}`);
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const res = await dbService.importBackup(text);
      setBackupMessage(`تم استيراد ${res.charactersCount} شخصية و ${res.episodesCount} حلقة بنجاح!`);
      if (onDataRestored) onDataRestored();
      setTimeout(() => setBackupMessage(null), 4000);
    } catch (err: unknown) {
      const e = err as Error;
      setBackupMessage(`فشل الاستيراد: ${e.message}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-5 sm:p-7 text-slate-100 flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Key className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-cairo text-white">إعدادات استوديو حكايات تون</h2>
              <p className="text-xs text-slate-400">إدارة مفتاح Gemini API وموديلات الذكاء الاصطناعي</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
            aria-label="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Gemini API Key Section */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-bold text-amber-400 flex items-center gap-1.5">
              <span>مفتاح Gemini API الخاص بك</span>
              <span className="text-xs text-rose-400">*</span>
            </label>
            <a
              href="https://aistudio.google.com/app/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-amber-400 hover:text-amber-300 hover:underline flex items-center gap-1 font-medium"
            >
              <span>احصل على مفتاح مجاناً من Google AI Studio</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="relative flex items-center">
            <input
              type={showKey ? 'text' : 'password'}
              value={formData.apiKey}
              onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
              placeholder="الصق مفتاحك هنا (مثال: AIzaSy...)"
              className="w-full pl-12 pr-4 py-3 bg-slate-950 border border-slate-700/80 rounded-2xl text-sm font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-all"
              dir="ltr"
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              className="absolute left-3 p-1.5 text-slate-400 hover:text-slate-200 transition-all"
              aria-label={showKey ? 'إخفاء' : 'إظهار'}
            >
              {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {/* Test Key Button */}
          <div className="flex items-center gap-3 mt-1">
            <button
              type="button"
              onClick={handleTestKey}
              disabled={isTestingKey || !formData.apiKey.trim()}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs sm:text-sm font-bold text-slate-200 flex items-center gap-2 border border-slate-700 transition-all"
            >
              {isTestingKey ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                  <span>جاري اختبار الاتصال...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>اختبار المفتاح (Test Connection)</span>
                </>
              )}
            </button>

            <span className="text-[11px] text-slate-500">
              يُحفظ المفتاح محلياً في متصفحك ولا يتم إرساله لأي خادم وسيط.
            </span>
          </div>

          {/* Test Result Alert */}
          {testResult && (
            <div
              className={`p-3 rounded-2xl border text-xs sm:text-sm flex items-start gap-2.5 transition-all ${
                testResult.ok
                  ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
                  : 'bg-rose-950/40 border-rose-800/60 text-rose-300'
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
              )}
              <div className="flex-1 font-medium leading-relaxed">{testResult.message}</div>
            </div>
          )}
        </div>

        {/* Audio Mixing Volumes */}
        <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
            <Volume2 className="w-4 h-4 text-purple-400" />
            <span>مستويات الصوت والمكساج</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>صوت التعليق (Voice):</span>
                <span className="font-mono">{Math.round(formData.voiceVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={formData.voiceVolume}
                onChange={(e) => setFormData({ ...formData, voiceVolume: parseFloat(e.target.value) })}
                className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>الموسيقى الخلفية:</span>
                <span className="font-mono">{Math.round(formData.bgMusicVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={formData.bgMusicVolume}
                onChange={(e) => setFormData({ ...formData, bgMusicVolume: parseFloat(e.target.value) })}
                className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-400 mb-1">
                <span>المؤثرات الصوتية (SFX):</span>
                <span className="font-mono">{Math.round(formData.sfxVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={formData.sfxVolume}
                onChange={(e) => setFormData({ ...formData, sfxVolume: parseFloat(e.target.value) })}
                className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Advanced Models Accordion */}
        <div className="flex flex-col border border-slate-800 rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center justify-between p-3.5 bg-slate-950/60 hover:bg-slate-800/50 text-xs sm:text-sm font-bold text-slate-300 transition-all"
          >
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>الإعدادات المتقدمة للموديلات (Advanced Model Selection)</span>
            </div>
            <span className="text-slate-500 text-xs">{showAdvanced ? 'إخفاء ▲' : 'إظهار ▼'}</span>
          </button>

          {showAdvanced && (
            <div className="p-4 bg-slate-950/40 flex flex-col gap-4 border-t border-slate-800/80 text-xs">
              {/* Text Model */}
              <div>
                <label className="font-semibold text-slate-300 block mb-1">
                  موديل تأليف وإخراج القصة (Story Director):
                </label>
                <input
                  type="text"
                  value={formData.textModel}
                  onChange={(e) => setFormData({ ...formData, textModel: e.target.value })}
                  placeholder="gemini-2.5-flash"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 font-mono text-slate-200"
                  dir="ltr"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  الافتراضي: gemini-2.5-flash (أو gemini-2.5-pro للجودة القصوى)
                </span>
              </div>

              {/* Image Model */}
              <div>
                <label className="font-semibold text-slate-300 block mb-1">
                  موديل توليد الرسوم والمشاهد (Image Generation):
                </label>
                <input
                  type="text"
                  value={formData.imageModel}
                  onChange={(e) => setFormData({ ...formData, imageModel: e.target.value })}
                  placeholder="gemini-2.5-flash-image"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 font-mono text-slate-200"
                  dir="ltr"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  الافتراضي: gemini-2.5-flash-image (أو imagen-3.0-generate-002)
                </span>
              </div>

              {/* TTS Model */}
              <div>
                <label className="font-semibold text-slate-300 block mb-1">
                  موديل الصوت والتعليق الصوتي الفصيح (Gemini TTS):
                </label>
                <input
                  type="text"
                  value={formData.ttsModel}
                  onChange={(e) => setFormData({ ...formData, ttsModel: e.target.value })}
                  placeholder="gemini-2.5-flash-preview-tts"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 font-mono text-slate-200"
                  dir="ltr"
                />
              </div>

              {/* Narrator Voice */}
              <div>
                <label className="font-semibold text-slate-300 block mb-1">
                  صوت الراوي الأساسي (Narrator Voice):
                </label>
                <select
                  value={formData.ttsVoiceNarrator}
                  onChange={(e) => setFormData({ ...formData, ttsVoiceNarrator: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-200"
                >
                  <option value="Aoede">Aoede (دافئ وهادئ لقصص الأطفال - موصى به)</option>
                  <option value="Puck">Puck (مرح وحيوي للأولاد والمغامرات)</option>
                  <option value="Kore">Kore (عذب ورقيق للبنات)</option>
                  <option value="Fenrir">Fenrir (عميق وحكيم للأجداد)</option>
                  <option value="Charon">Charon (هادئ ووقور)</option>
                </select>
              </div>

              {/* Free tier cooldown slider */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-semibold text-slate-300">
                    مهلة التهدئة بين طلبات الصور (Rate Limit Cooldown):
                  </label>
                  <span className="font-mono text-amber-400">{(formData.cooldownMs / 1000).toFixed(1)} ثانية</span>
                </div>
                <input
                  type="range"
                  min="1000"
                  max="8000"
                  step="500"
                  value={formData.cooldownMs}
                  onChange={(e) => setFormData({ ...formData, cooldownMs: parseInt(e.target.value) })}
                  className="w-full accent-amber-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  يوصى بـ 2.5 ثانية أو أكثر لتجنب حدود طلبات الباقة المجانية (Free Tier Quota).
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Backup & Restore */}
        <div className="flex flex-col gap-2 pt-2 border-t border-slate-800">
          <span className="text-xs font-bold text-slate-300">النسخ الاحتياطي ونقل البيانات (IndexedDB):</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportBackup}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-all"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>تصدير نسخة احتياطية (JSON)</span>
            </button>

            <label className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition-all cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-cyan-400" />
              <span>استيراد نسخة احتياطية</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>
          </div>

          {backupMessage && (
            <span className="text-xs text-amber-400 mt-1 font-medium">{backupMessage}</span>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold transition-all"
          >
            إلغاء
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 text-sm font-bold shadow-lg shadow-amber-500/20 transition-all"
          >
            حفظ الإعدادات
          </button>
        </div>
      </div>
    </div>
  );
};
