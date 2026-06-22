'use client';
import { useState, useEffect } from 'react';
import Shell from '@/components/Shell';
import { historyApi } from '@/lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    historyApi.getMy()
      .then(r => setHistory(r.data.data.content || []))
      .catch(() => toast.error('Yuklab bo\'lmadi'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleClear = async () => {
    if (!confirm('Tarixni o\'chirmoqchimisiz?')) return;
    try { await historyApi.clearMy(); setHistory([]); toast.success('Tarix tozalandi'); }
    catch { toast.error('Xatolik'); }
  };

  const fmt = (d) => {
    if (!d) return '';
    const date = new Date(d);
    const diff = new Date() - date;
    if (diff < 60000) return 'Hozirgina';
    if (diff < 3600000) return `${Math.floor(diff/60000)} daqiqa oldin`;
    if (diff < 86400000) return `${Math.floor(diff/3600000)} soat oldin`;
    return date.toLocaleDateString('uz-UZ');
  };

  return (
    <Shell>
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tarix</h1>
            <p className="text-gray-400 text-sm mt-0.5">{history.length} ta qidiruv</p>
          </div>
          {history.length > 0 && (
            <button onClick={handleClear}
              className="text-xs text-red-500 hover:text-red-700 font-medium px-3 py-2 bg-red-50 rounded-xl transition-colors">
              🗑️ Tozalash
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 flex gap-3 animate-pulse">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                  <div className="h-3 bg-gray-100 rounded w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-5xl mb-4">📋</p>
            <p className="font-semibold text-gray-700">Tarix bo'sh</p>
            <p className="text-sm text-gray-400 mt-1">Dori qidirganingizda bu yerda ko'rinadi</p>
            <Link href="/search"
              className="inline-block mt-4 px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-xl">
              Dori qidirish
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {history.map(h => (
              <Link key={h.id} href={`/medicines/${h.medicineId}`}
                className="flex items-center gap-3 bg-white rounded-2xl p-3.5 border border-gray-100 hover:border-blue-200 hover:shadow-sm transition-all">
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center overflow-hidden flex-shrink-0 border border-blue-100">
                  {h.medicineImageUrl
                    ? <img src={h.medicineImageUrl} alt="" className="w-full h-full object-cover" />
                    : <span className="text-xl">💊</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm truncate">{h.medicineName}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{fmt(h.searchedAt)}</p>
                </div>
                <span className="text-gray-300 text-lg">→</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}
