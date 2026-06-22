'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Shell from '@/components/Shell';
import { medicineApi, pharmacyApi } from '@/lib/api';
import { ttsManager } from '@/lib/tts';
import { useTts } from '@/lib/useTts';
import toast from 'react-hot-toast';

const Section = ({ icon, title, text, color = 'blue' }) => {
  if (!text) return null;
  const colors = {
    blue:   'bg-blue-50 border-blue-100 text-blue-800',
    green:  'bg-green-50 border-green-100 text-green-800',
    orange: 'bg-orange-50 border-orange-100 text-orange-800',
    red:    'bg-red-50 border-red-100 text-red-800',
    purple: 'bg-purple-50 border-purple-100 text-purple-800',
    gray:   'bg-gray-50 border-gray-100 text-gray-700',
  };
  return (
    <div className={`p-4 rounded-2xl border ${colors[color]}`}>
      <p className="text-xs font-bold uppercase tracking-wide mb-2 opacity-60">{icon} {title}</p>
      <p className="text-sm leading-relaxed">{text}</p>
    </div>
  );
};

export default function MedicineDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [medicine, setMedicine] = useState(null);
  const [loading, setLoading] = useState(true);
  const [pharmacies, setPharmacies] = useState([]);
  const [pharmLoading, setPharmLoading] = useState(true);

  const ttsId = `med-${id}`;
  const { id: activeId, state } = useTts();
  const isMine = activeId === ttsId;
  const isLoading = isMine && state === 'loading';
  const isPlaying = isMine && state === 'playing';
  const isPaused  = isMine && state === 'paused';

  useEffect(() => {
    medicineApi.getById(id)
      .then(r => setMedicine(r.data.data))
      .catch(() => toast.error('Dori topilmadi'))
      .finally(() => setLoading(false));

    pharmacyApi.getByMedicine(id)
      .then(r => setPharmacies(r.data.data || []))
      .catch(() => setPharmacies([]))
      .finally(() => setPharmLoading(false));

    return () => ttsManager.stop();
  }, [id]);

  const handleSpeak = async () => {
    if (isMine) {
      ttsManager.togglePause();
      return;
    }
    ttsManager.setLoading(ttsId);
    try {
      const r = await medicineApi.getAiText(id, 'uz');
      ttsManager.speak(ttsId, r.data.data);
    } catch {
      toast.error('AI tushuntirish yuklanmadi');
      ttsManager.stop();
    }
  };

  const handleStop = () => ttsManager.stop();

  const ttsLabel = () => {
    if (isLoading) return '⏳ Tayyorlanmoqda...';
    if (isPlaying) return '⏸️ Pauza';
    if (isPaused)  return '▶️ Davom ettirish';
    return '🔊 AI ovozda o\'qish';
  };

  const ttsColor = () => {
    if (isPlaying) return 'bg-green-400 text-green-900';
    if (isPaused)  return 'bg-yellow-400 text-yellow-900';
    return 'bg-white text-blue-600 shadow-lg';
  };

  if (loading) return (
    <Shell>
      <div className="flex flex-col items-center justify-center h-64">
        <div className="animate-spin h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full mb-3" />
        <p className="text-sm text-gray-400">Yuklanmoqda...</p>
      </div>
    </Shell>
  );

  if (!medicine) return (
    <Shell>
      <div className="text-center py-16 px-6">
        <p className="text-4xl mb-3">❌</p>
        <p className="text-gray-500">Dori topilmadi</p>
        <button onClick={() => router.back()} className="mt-4 text-blue-600 text-sm">← Orqaga</button>
      </div>
    </Shell>
  );

  const m = medicine;

  return (
    <Shell>
      <div className="relative bg-gradient-to-br from-blue-500 to-indigo-600 px-5 pt-12 pb-8">
        <button onClick={() => router.back()}
          className="absolute top-5 left-4 w-9 h-9 bg-white/20 hover:bg-white/30 backdrop-blur rounded-xl flex items-center justify-center text-white transition-colors">
          ←
        </button>

        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center overflow-hidden flex-shrink-0 border border-white/30">
            {m.imageUrl
              ? <img src={m.imageUrl} alt={m.nameUz} className="w-full h-full object-cover" />
              : <span className="text-4xl">💊</span>}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-white leading-tight">{m.nameUz}</h1>
            {m.nameRu && <p className="text-blue-100 text-sm mt-0.5">{m.nameRu}</p>}
            {m.categoryName && (
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full mt-1 inline-block">
                {m.categoryName}
              </span>
            )}
          </div>
        </div>

        <div className="flex gap-2 mt-5">
          <button onClick={handleSpeak} disabled={isLoading}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-semibold transition-all disabled:opacity-60 ${ttsColor()}`}>
            {ttsLabel()}
          </button>
          {(isPlaying || isPaused) && (
            <button onClick={handleStop}
              className="px-5 py-3 bg-red-400 hover:bg-red-500 text-white rounded-2xl text-sm font-semibold transition-colors">
              ⏹ To'xtat
            </button>
          )}
        </div>

        {isPlaying && (
          <div className="mt-3 flex items-center gap-2">
            <div className="flex gap-0.5">
              {[0,1,2,3].map(i => (
                <div key={i} className="w-1 bg-white/70 rounded-full animate-bounce"
                  style={{ height: `${8 + i * 4}px`, animationDelay: `${i * 0.1}s` }} />
              ))}
            </div>
            <p className="text-white/70 text-xs">Ovozda o'qilmoqda...</p>
          </div>
        )}
      </div>

      <div className="px-4 py-5 space-y-3">
        <Section icon="📋" title="Tavsifi"               text={m.description}       color="blue" />
        <Section icon="🧪" title="Tarkibi"               text={m.composition}       color="purple" />
        <Section icon="💊" title="Qo'llanilishi"         text={m.usageInstructions} color="green" />
        <Section icon="📏" title="Dozasi (yoshga qarab)" text={m.dosage}            color="blue" />
        <Section icon="👶" title="Yosh cheklovlari"      text={m.ageRestrictions}   color="orange" />
        <Section icon="✅" title="Kimlar ichishi mumkin"  text={m.whoCanTake}        color="green" />
        <Section icon="🚫" title="Kimlar ichmsligi kerak" text={m.contraindications} color="red" />
        <Section icon="🍽️" title="Ovqat bilan munosabati" text={m.foodInteractions}  color="orange" />
        <Section icon="⚠️" title="Yon ta'sirlari"        text={m.sideEffects}       color="orange" />
        <Section icon="💬" title="Boshqa dorilar bilan"  text={m.interactions}      color="red" />
        <Section icon="📦" title="Saqlash sharoiti"      text={m.storageConditions} color="gray" />
        {m.manufacturer && (
          <Section icon="🏭" title="Ishlab chiqaruvchi" text={m.manufacturer} color="gray" />
        )}

        {/* Dorixonalar */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-4 py-3 bg-emerald-50 border-b border-emerald-100">
            <p className="text-xs font-bold text-emerald-700 uppercase tracking-wide">
              🏪 Qaysi dorixonalarda mavjud
            </p>
          </div>
          {pharmLoading ? (
            <div className="p-4 space-y-2">
              {[...Array(2)].map((_, i) => <div key={i} className="h-14 bg-gray-50 rounded-xl animate-pulse" />)}
            </div>
          ) : pharmacies.length === 0 ? (
            <div className="p-5 text-center">
              <p className="text-2xl mb-2">🏪</p>
              <p className="text-sm text-gray-400">Hozircha bu dori hech qaysi dorixonada ro'yxatga olinmagan</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {pharmacies.map(p => (
                <div key={p.id} className="p-4 flex items-start gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {p.pharmacyImageUrl
                      ? <img src={p.pharmacyImageUrl} alt={p.pharmacyName} className="w-full h-full object-cover" />
                      : <span className="text-lg">🏪</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 text-sm">{p.pharmacyName}</p>
                    <p className="text-xs text-gray-500 mt-0.5">📍 {p.pharmacyAddress}</p>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      {p.price && (
                        <span className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-semibold">
                          {Number(p.price).toLocaleString()} so'm
                        </span>
                      )}
                      {p.workingHours && <span className="text-xs text-gray-400">🕒 {p.workingHours}</span>}
                    </div>
                  </div>
                  {p.pharmacyPhone && (
                    <a href={`tel:${p.pharmacyPhone}`}
                      className="w-9 h-9 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors">
                      📞
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {m.disclaimer && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
            <p className="text-xs text-amber-800 font-medium leading-relaxed">{m.disclaimer}</p>
          </div>
        )}
      </div>
    </Shell>
  );
}
