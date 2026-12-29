import React, { useState } from 'react';
import type { Character, AppSettings } from '../types';
import { geminiService } from '../services/gemini';
import { createCharacterSvgDataUrl } from '../data/defaultCharacters';
import {
  X,
  Users,
  Plus,
  Lock,
  Sparkles,
  Upload,
  Trash2,
  Edit2,
  Volume2,
  Info,
  Check,
  Loader2,
} from 'lucide-react';

interface CharacterBibleModalProps {
  isOpen: boolean;
  onClose: () => void;
  characters: Character[];
  settings: AppSettings;
  onSaveCharacter: (character: Character) => Promise<void>;
  onDeleteCharacter: (id: string) => Promise<void>;
}

export const CharacterBibleModal: React.FC<CharacterBibleModalProps> = ({
  isOpen,
  onClose,
  characters,
  settings,
  onSaveCharacter,
  onDeleteCharacter,
}) => {
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingChar, setEditingChar] = useState<Character | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [voiceName, setVoiceName] = useState('Puck');
  const [visualDNA, setVisualDNA] = useState('');
  const [referenceImage, setReferenceImage] = useState('');
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleOpenAdd = () => {
    setEditingChar(null);
    setName('');
    setRole('');
    setVoiceName('Puck');
    setVisualDNA('Pixar 3D storybook animation style, friendly child character, expressive large eyes, vibrant colorful clothes, clean studio portrait background.');
    setReferenceImage(createCharacterSvgDataUrl('generic', 'شخصية جديدة', '#8b5cf6', '#4c1d95'));
    setIsAddingNew(true);
  };

  const handleOpenEdit = (char: Character) => {
    setEditingChar(char);
    setName(char.name);
    setRole(char.role);
    setVoiceName(char.voiceName);
    setVisualDNA(char.visualDNA);
    setReferenceImage(char.masterReferenceImage);
    setIsAddingNew(true);
  };

  const handleGenerateAIReference = async () => {
    setIsGeneratingImage(true);
    setStatusMessage('جاري توليد البورتريه المرجعي للشخصية بـ Gemini...');
    try {
      const tempChar: Character = {
        id: editingChar?.id || `char_${Date.now()}`,
        name: name || 'شخصية جديدة',
        role: role || 'بطل القصة',
        voiceName,
        visualDNA,
        masterReferenceImage: '',
        createdAt: Date.now(),
      };

      const imageUrl = await geminiService.generateCharacterMasterReference({
        character: tempChar,
        settings,
      });

      setReferenceImage(imageUrl);
      setStatusMessage('تم توليد الصورة المرجعية بنجاح!');
      setTimeout(() => setStatusMessage(null), 3000);
    } catch {
      setStatusMessage('تعذر التوليد، تم استخدام رسم بديل.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setReferenceImage(dataUrl);
      setStatusMessage('تم رفع الصورة المرجعية بنجاح!');
      setTimeout(() => setStatusMessage(null), 3000);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!name.trim()) return;

    const charToSave: Character = {
      id: editingChar?.id || `char_${Date.now()}`,
      name: name.trim(),
      role: role.trim() || 'شخصية كرتونية',
      voiceName,
      visualDNA: visualDNA.trim(),
      masterReferenceImage: referenceImage || createCharacterSvgDataUrl('generic', name, '#8b5cf6', '#4c1d95'),
      createdAt: editingChar?.createdAt || Date.now(),
    };

    await onSaveCharacter(charToSave);
    setIsAddingNew(false);
    setEditingChar(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-5 sm:p-7 text-slate-100 flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-bold font-cairo text-white">
                  مكتبة الشخصيات الثابتة (Character Bible)
                </h2>
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-semibold border border-emerald-500/30">
                  <Lock className="w-3 h-3" />
                  <span>ثبات بصري 100%</span>
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400">
                قفل الملامح والأزياء والألوان لضمان تطابق الشخصيات عبر كل المشاهد والحلقات
              </p>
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

        {/* Informational Banner */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-950/40 via-indigo-950/30 to-slate-900 border border-purple-800/40 text-xs sm:text-sm text-purple-200 flex items-start gap-3">
          <Info className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <strong>محرك الثبات البصري (Visual Consistency):</strong> يتم إرسال "الصورة المرجعية المقفلة" لكل شخصية مباشرة كمدخل متعدد الوسائط (Multimodal Reference) مع كل برومبت مشهد، مما يوجّه الذكاء الاصطناعي لإنتاج نفس الوجه والملابس والألوان بدقة استثنائية!
          </div>
        </div>

        {/* Content: Form vs List */}
        {isAddingNew ? (
          /* --- Add / Edit Form --- */
          <div className="bg-slate-950/80 p-5 rounded-2xl border border-slate-800 flex flex-col gap-5 animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <h3 className="font-bold text-lg text-amber-400 font-cairo">
                {editingChar ? `تعديل شخصية: ${editingChar.name}` : 'إضافة بطل جديد إلى مكتبة الشخصيات'}
              </h3>
              <button
                type="button"
                onClick={() => setIsAddingNew(false)}
                className="text-xs text-slate-400 hover:text-white underline"
              >
                العودة للقائمة
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Left Column: Reference Image Preview & Generation */}
              <div className="flex flex-col items-center gap-3">
                <span className="text-xs font-bold text-slate-300">الصورة المرجعية المقفلة (Master Reference)</span>
                <div className="relative w-48 h-48 rounded-2xl overflow-hidden border-2 border-purple-500/50 shadow-xl bg-slate-900 flex items-center justify-center">
                  <img
                    src={referenceImage}
                    alt="Character Reference"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md text-[10px] font-bold text-emerald-400 border border-emerald-500/40 flex items-center gap-1">
                    <Lock className="w-2.5 h-2.5" />
                    <span>مقفل</span>
                  </div>
                </div>

                <div className="flex flex-col w-full gap-2">
                  <button
                    type="button"
                    onClick={handleGenerateAIReference}
                    disabled={isGeneratingImage}
                    className="w-full py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-md transition-all disabled:opacity-50"
                  >
                    {isGeneratingImage ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Sparkles className="w-4 h-4" />
                    )}
                    <span>توليد بالذكاء الاصطناعي</span>
                  </button>

                  <label className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 border border-slate-700 transition-all cursor-pointer">
                    <Upload className="w-4 h-4 text-cyan-400" />
                    <span>رفع صورة خاصة</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadImage}
                      className="hidden"
                    />
                  </label>
                </div>

                {statusMessage && (
                  <span className="text-xs text-amber-400 text-center font-medium">
                    {statusMessage}
                  </span>
                )}
              </div>

              {/* Right Column: Character Details & DNA */}
              <div className="md:col-span-2 flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">
                      اسم الشخصية بالعربية:
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="مثال: زيد، سارة، الأرنب سمسم"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-300 block mb-1">
                      دور الشخصية في القصة:
                    </label>
                    <input
                      type="text"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      placeholder="مثال: مستكشف شجاع، صديق مرح، جد حكيم"
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-amber-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Voice Selector */}
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1 flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 text-purple-400" />
                    <span>نبرة صوت الشخصية (Gemini Voice):</span>
                  </label>
                  <select
                    value={voiceName}
                    onChange={(e) => setVoiceName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-amber-500 focus:outline-none"
                  >
                    <option value="Puck">Puck (حيوي وطريف - مناسب للأولاد والمغامرات)</option>
                    <option value="Kore">Kore (عذب ورقيق - مناسب للبنات والأطفال الصغار)</option>
                    <option value="Aoede">Aoede (دافئ وهادئ - مناسب للأمهات والرواة)</option>
                    <option value="Fenrir">Fenrir (عميق ورزين - مناسب للأجداد والشخصيات القوية)</option>
                    <option value="Zephyr">Zephyr (عالي ومرح - مناسب للشخصيات الكوميدية والحيوانات)</option>
                    <option value="Charon">Charon (هادئ ووقور)</option>
                  </select>
                </div>

                {/* Visual DNA Description */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-300">
                      الشفرة البصرية الثابتة (Visual DNA Prompt):
                    </label>
                    <span className="text-[10px] text-amber-400 font-mono">English Prompt</span>
                  </div>
                  <textarea
                    rows={4}
                    value={visualDNA}
                    onChange={(e) => setVisualDNA(e.target.value)}
                    placeholder="Pixar 3D storybook animation style, 8-year-old Arab boy wearing emerald green hoodie, warm hazel eyes, messy curls..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs sm:text-sm font-mono text-slate-200 focus:border-amber-500 focus:outline-none resize-none"
                    dir="ltr"
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    يتم تضمين هذا الوصف الثابت مع كل مشهد لضمان تطابق الألوان والملابس وتسريحة الشعر تماماً.
                  </span>
                </div>

                {/* Save / Cancel buttons */}
                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsAddingNew(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs sm:text-sm font-semibold transition-all"
                  >
                    إلغاء
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={!name.trim()}
                    className="px-6 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all shadow-md"
                  >
                    <Check className="w-4 h-4" />
                    <span>حفظ الشخصية في المكتبة</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* --- Characters Grid --- */
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-300">
                الشخصيات المحفوظة ({characters.length}):
              </span>
              <button
                type="button"
                onClick={handleOpenAdd}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 shadow-lg shadow-purple-500/20 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة بطل جديد</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {characters.map((char) => (
                <div
                  key={char.id}
                  className="bg-slate-950/60 border border-slate-800 hover:border-purple-500/50 rounded-2xl p-4 flex gap-4 items-start transition-all group"
                >
                  {/* Portrait with Lock Icon */}
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-900 shrink-0 shadow-md">
                    <img
                      src={char.masterReferenceImage}
                      alt={char.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute bottom-1 right-1 p-1 rounded-md bg-slate-950/80 text-emerald-400" title="مرجع بصري مقفل">
                      <Lock className="w-3 h-3" />
                    </div>
                  </div>

                  {/* Character Info */}
                  <div className="flex-1 flex flex-col min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <h4 className="font-bold text-base text-white font-cairo truncate">
                        {char.name}
                      </h4>
                      <span className="px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 text-[10px] font-bold border border-purple-500/30 shrink-0">
                        {char.voiceName}
                      </span>
                    </div>

                    <p className="text-xs text-amber-400 font-medium mb-1.5 truncate">
                      {char.role}
                    </p>

                    <p className="text-[11px] text-slate-400 line-clamp-2 font-mono leading-relaxed mb-3" dir="ltr">
                      {char.visualDNA}
                    </p>

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-auto">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(char)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1 transition-all"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>تعديل</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteCharacter(char.id)}
                        className="px-2.5 py-1 rounded-lg bg-slate-800/60 hover:bg-rose-950/40 text-slate-400 hover:text-rose-400 text-xs font-semibold flex items-center gap-1 transition-all"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>حذف</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-end pt-3 border-t border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-semibold transition-all"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
};
