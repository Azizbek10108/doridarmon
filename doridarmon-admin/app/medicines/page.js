'use client';
import { useState, useEffect, useRef } from 'react';
import { medicineApi, categoryApi } from '@/lib/api';
import toast from 'react-hot-toast';

// ===== TTS Manager =====
const ttsManager = {
  utterance: null,
  paused: false,

  speak(text, onEnd) {
    if (!window.speechSynthesis) return toast.error('Brauzer ovozni qo\'llab-quvvatlamaydi');
    this.stop();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ru-RU'; u.rate = 0.85;
    u.onend = onEnd;
    u.onerror = onEnd;
    this.utterance = u;
    this.paused = false;
    window.speechSynthesis.speak(u);
  },

  pause() {
    if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
      window.speechSynthesis.pause();
      this.paused = true;
    }
  },

  resume() {
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      this.paused = false;
    }
  },

  stop() {
    window.speechSynthesis.cancel();
    this.utterance = null;
    this.paused = false;
  },

  isPaused() { return this.paused; },
  isSpeaking() { return window.speechSynthesis?.speaking; },
};

const EMPTY = {
  nameUz:'', nameRu:'', barcode:'', description:'', composition:'',
  usageInstructions:'', dosage:'', contraindications:'', sideEffects:'',
  interactions:'', storageConditions:'', manufacturer:'', categoryId:''
};

const FIELDS = [
  ['description','Tavsifi (qaysi kasallikka)'],
  ['composition','Tarkibi'],
  ['usageInstructions','Qo\'llanilishi'],
  ['dosage','Dozasi'],
  ['contraindications','Kimlar ichmsligi kerak'],
  ['sideEffects','Yon ta\'sirlari'],
  ['interactions','Boshqa dorilar bilan ta\'siri'],
  ['storageConditions','Saqlash sharoiti'],
  ['manufacturer','Ishlab chiqaruvchi'],
];

export default function MedicinesPage() {
  const [medicines, setMedicines] = useState([]);
  const [cats, setCats] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [aiName, setAiName] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [imgLoading, setImgLoading] = useState(false);
  const [imgPreview, setImgPreview] = useState(null);
  const [pendingImg, setPendingImg] = useState(null);
  const [totalCount, setTotalCount] = useState(0);

  // TTS state
  const [ttsId, setTtsId] = useState(null);      // qaysi dori ovozda
  const [ttsPaused, setTtsPaused] = useState(false); // pauza holatda mi

  const fileRef = useRef();

  useEffect(() => {
    categoryApi.getAll().then(r => setCats(r.data.data));
    doSearch('');
    return () => ttsManager.stop(); // sahifadan ketganda to'xtatish
  }, []);

  const doSearch = async (q) => {
    setLoading(true);
    try {
      const r = await medicineApi.search(q.trim() || 'a');
      setMedicines(r.data.data.content || []);
      setTotalCount(r.data.data.totalElements || 0);
    } catch { toast.error('Qidiruvda xatolik'); }
    finally { setLoading(false); }
  };

  // ===== TTS =====
  const handleTts = async (m) => {
    // Agar shu dori allaqachon ovozda — pauza/davom
    if (ttsId === m.id) {
      if (ttsPaused) {
        ttsManager.resume();
        setTtsPaused(false);
      } else {
        ttsManager.pause();
        setTtsPaused(true);
      }
      return;
    }

    // Boshqa dori — to'xtatib yangi boshlash
    ttsManager.stop();
    setTtsId(m.id);
    setTtsPaused(false);

    try {
      const r = await medicineApi.getAiText(m.id, 'uz');
      ttsManager.speak(r.data.data, () => {
        setTtsId(null);
        setTtsPaused(false);
      });
      toast.success('🔊 Ovozli o\'qish boshlandi');
    } catch {
      const fallback = `${m.nameUz}. ${m.description||''}. Shifokoringiz bilan maslahatlashing.`;
      ttsManager.speak(fallback, () => {
        setTtsId(null);
        setTtsPaused(false);
      });
    }
  };

  const handleTtsStop = (e, m) => {
    e.stopPropagation();
    ttsManager.stop();
    setTtsId(null);
    setTtsPaused(false);
  };

  // ===== CRUD =====
  const openNew = () => {
    setForm(EMPTY); setEditId(null); setAiName('');
    setImgPreview(null); setPendingImg(null);
    setModal(true);
  };

  const openEdit = (m) => {
    setForm({
      nameUz:m.nameUz||'', nameRu:m.nameRu||'', barcode:m.barcode||'',
      description:m.description||'', composition:m.composition||'',
      usageInstructions:m.usageInstructions||'', dosage:m.dosage||'',
      contraindications:m.contraindications||'', sideEffects:m.sideEffects||'',
      interactions:m.interactions||'', storageConditions:m.storageConditions||'',
      manufacturer:m.manufacturer||'', categoryId:''
    });
    setEditId(m.id);
    setImgPreview(m.imageUrl||null);
    setPendingImg(null);
    setModal(true);
  };

  const handleAi = async () => {
    if (!aiName.trim()) return toast.error('Dori nomini kiriting');
    setAiLoading(true);
    try {
      const r = await medicineApi.aiSearch(aiName);
      const d = r.data.data;
      setForm(f => ({
        ...f,
        nameUz:d.nameUz||'', nameRu:d.nameRu||'',
        description:d.description||'', composition:d.composition||'',
        usageInstructions:d.usageInstructions||'', dosage:d.dosage||'',
        contraindications:d.contraindications||'', sideEffects:d.sideEffects||'',
        interactions:d.interactions||'', storageConditions:d.storageConditions||'',
        manufacturer:d.manufacturer||'',
      }));
      // Kategoriya avtomatik topish
      if (d.nameUz && cats.length > 0) {
        const name = d.nameUz.toLowerCase();
        const matched = cats.find(c =>
          name.includes(c.nameUz.toLowerCase()) ||
          c.nameUz.toLowerCase().includes(name.split(' ')[0])
        );
        if (matched) {
          setForm(f => ({ ...f, categoryId: String(matched.id) }));
          toast.success(`✅ AI to'ldirdi! Kategoriya: ${matched.nameUz}`);
        } else {
          toast.success('✅ AI ma\'lumotni to\'ldirdi');
        }
      } else {
        toast.success('✅ AI ma\'lumotni to\'ldirdi');
      }
    } catch { toast.error('AI ma\'lumot topa olmadi'); }
    finally { setAiLoading(false); }
  };

  const handleImgSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImgPreview(URL.createObjectURL(file));
    if (editId) uploadImage(editId, file);
    else setPendingImg(file);
  };

  const uploadImage = async (medicineId, file) => {
    setImgLoading(true);
    try {
      await medicineApi.uploadImage(medicineId, file);
      toast.success('Rasm yuklandi');
    } catch { toast.error('Rasm yuklashda xatolik'); }
    finally { setImgLoading(false); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const data = { ...form, categoryId: form.categoryId || null };
      let savedId = editId;
      if (editId) {
        await medicineApi.update(editId, data);
        toast.success('Yangilandi');
      } else {
        const res = await medicineApi.create(data);
        savedId = res.data.data?.id;
        toast.success('Dori qo\'shildi');
      }
      if (pendingImg && savedId) await uploadImage(savedId, pendingImg);
      setModal(false);
      setForm(EMPTY); setEditId(null);
      setImgPreview(null); setPendingImg(null);
      doSearch(query);
    } catch { toast.error('Xatolik yuz berdi'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('O\'chirmoqchimisiz?')) return;
    try {
      await medicineApi.delete(id);
      toast.success('O\'chirildi');
      if (ttsId === id) { ttsManager.stop(); setTtsId(null); }
      doSearch(query);
    } catch { toast.error('Xatolik'); }
  };

  const getTtsIcon = (m) => {
    if (ttsId !== m.id) return '🔊';
    if (ttsPaused) return '▶️';
    return '⏸️';
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dorilar</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {totalCount > 0 ? `Jami ${totalCount} ta dori` : 'Dorilar bazasi'}
          </p>
        </div>
        <button onClick={openNew}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors">
          + Yangi dori
        </button>
      </div>

      {/* TTS bar */}
      {ttsId && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-xl flex items-center gap-3">
          <div className={`w-2 h-2 rounded-full ${ttsPaused ? 'bg-gray-400' : 'bg-green-500 animate-pulse'}`} />
          <p className="text-sm text-green-700 flex-1">
            {ttsPaused ? 'Pauza...' : '🔊 Ovozda o\'qilmoqda...'}
          </p>
          <button onClick={() => {
            if (ttsPaused) { ttsManager.resume(); setTtsPaused(false); }
            else { ttsManager.pause(); setTtsPaused(true); }
          }} className="px-3 py-1 text-xs bg-green-100 hover:bg-green-200 text-green-700 rounded-lg">
            {ttsPaused ? '▶ Davom' : '⏸ Pauza'}
          </button>
          <button onClick={() => { ttsManager.stop(); setTtsId(null); setTtsPaused(false); }}
            className="px-3 py-1 text-xs bg-red-100 hover:bg-red-200 text-red-600 rounded-lg">
            ⏹ To'xtat
          </button>
        </div>
      )}

      {/* Search */}
      <div className="flex gap-2 mb-6">
        <input
          placeholder="Dori nomini qidiring..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && doSearch(query)}
          className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        />
        <button onClick={() => doSearch(query)}
          className="px-5 py-2.5 bg-gray-900 hover:bg-gray-800 text-white text-sm rounded-xl transition-colors">
          Qidirish
        </button>
        {query && (
          <button onClick={() => { setQuery(''); doSearch(''); }}
            className="px-4 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-500 text-sm rounded-xl">
            ✕
          </button>
        )}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 flex gap-3 animate-pulse">
              <div className="w-12 h-12 bg-gray-100 rounded-xl flex-shrink-0" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-3 bg-gray-100 rounded w-1/3" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : medicines.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <p className="text-3xl mb-3">💊</p>
          <p className="text-gray-400 font-medium">Dori topilmadi</p>
        </div>
      ) : (
        <div className="space-y-2">
          {medicines.map(m => (
            <div key={m.id}
              className={`bg-white rounded-2xl p-4 shadow-sm border transition-all flex items-center gap-3 ${
                ttsId === m.id ? 'border-green-300 bg-green-50/30' : 'border-gray-100 hover:shadow-md'
              }`}>
              {/* Rasm */}
              <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                {m.imageUrl
                  ? <img src={m.imageUrl} alt={m.nameUz} className="w-full h-full object-cover" />
                  : <span className="text-xl">💊</span>}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-gray-900 text-sm">{m.nameUz}</h3>
                  {m.categoryName && (
                    <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                      {m.categoryName}
                    </span>
                  )}
                  {!m.imageUrl && (
                    <span className="text-xs bg-orange-50 text-orange-400 px-2 py-0.5 rounded-full">
                      📷 Rasm yo'q
                    </span>
                  )}
                </div>
                {m.nameRu && <p className="text-xs text-gray-400 truncate">{m.nameRu}</p>}
                {m.description && (
                  <p className="text-xs text-gray-500 line-clamp-1">{m.description}</p>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-1 flex-shrink-0">
                <button onClick={() => handleTts(m)}
                  title={ttsId === m.id ? (ttsPaused ? 'Davom ettirish' : 'Pauza') : 'Ovozda o\'qish'}
                  className={`p-2 rounded-lg transition-colors text-base ${
                    ttsId === m.id
                      ? 'bg-green-100 text-green-700'
                      : 'hover:bg-green-50 text-green-600'
                  }`}>
                  {getTtsIcon(m)}
                </button>
                <button onClick={() => openEdit(m)}
                  className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors">✏️</button>
                <button onClick={() => handleDelete(m.id)}
                  className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors">🗑️</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl z-10">
              <h2 className="font-semibold text-gray-900">
                {editId ? '✏️ Dorini tahrirlash' : '+ Yangi dori'}
              </h2>
              <button onClick={() => setModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500">
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Rasm */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-sm font-semibold text-gray-700 mb-3">
                  📷 Dori surati
                  {!editId && pendingImg && (
                    <span className="ml-2 text-xs font-normal text-blue-500">(saqlangach yuklanadi)</span>
                  )}
                </p>
                <div className="flex items-center gap-4">
                  <div onClick={() => fileRef.current?.click()}
                    className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-200 bg-white flex items-center justify-center cursor-pointer hover:border-blue-400 transition-colors flex-shrink-0 overflow-hidden">
                    {imgPreview
                      ? <img src={imgPreview} alt="preview" className="w-full h-full object-cover" />
                      : <span className="text-2xl">📷</span>}
                  </div>
                  <div className="space-y-1">
                    <button type="button" onClick={() => fileRef.current?.click()}
                      disabled={imgLoading}
                      className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 hover:border-blue-400 text-sm rounded-xl transition-colors disabled:opacity-50">
                      {imgLoading ? '⏳ Yuklanmoqda...' : '📁 Rasm tanlash'}
                    </button>
                    <p className="text-xs text-gray-400">JPG, PNG, WEBP • Max 5MB</p>
                    {pendingImg && !editId && (
                      <p className="text-xs text-green-600 truncate max-w-36">✓ {pendingImg.name}</p>
                    )}
                  </div>
                </div>
                <input ref={fileRef} type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImgSelect} className="hidden" />
              </div>

              {/* AI */}
              <div className="p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl border border-purple-100">
                <p className="text-sm font-semibold text-purple-800 mb-1">🤖 AI bilan to'ldirish</p>
                <p className="text-xs text-purple-600 mb-2">Dori nomini kiriting — AI barcha maydonlar + kategoriyani avtomatik to'ldiradi</p>
                <div className="flex gap-2">
                  <input
                    placeholder="Masalan: Amoksitsillin 500mg"
                    value={aiName}
                    onChange={e => setAiName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAi()}
                    className="flex-1 px-3 py-2 text-sm border border-purple-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                  />
                  <button onClick={handleAi} disabled={aiLoading}
                    className="px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-sm rounded-xl transition-colors whitespace-nowrap">
                    {aiLoading ? '⏳...' : '✨ To\'ldirish'}
                  </button>
                </div>
              </div>

              {/* Form */}
              <form onSubmit={handleSave} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Nomi (o'zbek) *</label>
                    <input required value={form.nameUz}
                      onChange={e => setForm({...form, nameUz:e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Nomi (ruscha)</label>
                    <input value={form.nameRu}
                      onChange={e => setForm({...form, nameRu:e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Barcode <span className="text-gray-300">(ixtiyoriy)</span></label>
                    <input value={form.barcode}
                      onChange={e => setForm({...form, barcode:e.target.value})}
                      placeholder="Bo'sh qoldirsa bo'ladi"
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Kategoriya</label>
                    <select value={form.categoryId}
                      onChange={e => setForm({...form, categoryId:e.target.value})}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                      <option value="">Tanlang...</option>
                      {cats.map(c => <option key={c.id} value={c.id}>{c.icon} {c.nameUz}</option>)}
                    </select>
                  </div>
                </div>
                {FIELDS.map(([key, label]) => (
                  <div key={key}>
                    <label className="text-xs font-medium text-gray-600 block mb-1">{label}</label>
                    <textarea value={form[key]}
                      onChange={e => setForm({...form, [key]:e.target.value})}
                      rows={2}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                  </div>
                ))}
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setModal(false)}
                    className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm hover:bg-gray-50">
                    Bekor qilish
                  </button>
                  <button type="submit"
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium">
                    {editId ? '💾 Saqlash' : '+ Qo\'shish'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
