'use client';
import { useEffect, useState } from 'react';
import { historyApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [count, setCount] = useState(0);

  const load = (p = 0) => {
    setLoading(true);
    historyApi.getAll(p, 20)
      .then(r => {
        const d = r.data.data;
        setHistory(d.content || []);
        setTotal(d.totalPages || 0);
        setCount(d.totalElements || 0);
      })
      .catch(() => toast.error('Yuklab bo\'lmadi'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(page); }, [page]);

  const handleClear = async () => {
    if (!confirm('Barcha tarixni o\'chirmoqchimisiz?')) return;
    try {
      await historyApi.clearAll();
      toast.success('Tarix tozalandi');
      setHistory([]); setCount(0); setTotal(0);
    } catch { toast.error('Xatolik'); }
  };

  const fmt = (d) => d ? new Date(d).toLocaleString('uz-UZ', {
    day:'2-digit', month:'2-digit', year:'numeric',
    hour:'2-digit', minute:'2-digit'
  }) : '';

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Qidiruv tarixi</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Jami <span className="font-semibold text-gray-700">{count}</span> ta qidiruv
          </p>
        </div>
        {count > 0 && (
          <button onClick={handleClear}
            className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium rounded-xl transition-colors border border-red-100">
            🗑️ Tozalash
          </button>
        )}
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-3 mb-4">
              <div className="w-10 h-10 bg-gray-100 rounded-lg animate-pulse flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-gray-100 rounded animate-pulse w-1/3" />
                <div className="h-3 bg-gray-100 rounded animate-pulse w-1/5" />
              </div>
            </div>
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center shadow-sm border border-gray-100">
          <p className="text-3xl mb-3">🔍</p>
          <p className="text-gray-400 font-medium">Qidiruv tarixi bo'sh</p>
          <p className="text-gray-300 text-sm mt-1">Foydalanuvchilar dori qidirganida bu yerda ko'rinadi</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80">
                {['#', 'Dori', 'Rasm', 'Vaqt'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {history.map((h, i) => (
                <tr key={h.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3 text-xs text-gray-400 font-mono">
                    {page * 20 + i + 1}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-gray-900 text-sm">{h.medicineName}</p>
                    <p className="text-xs text-gray-400">ID: {h.medicineId}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden">
                      {h.medicineImageUrl
                        ? <img src={h.medicineImageUrl} alt="" className="w-full h-full object-cover" />
                        : <span className="text-base">💊</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{fmt(h.searchedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {total > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50/50">
              <p className="text-xs text-gray-500">Sahifa {page+1} / {total}</p>
              <div className="flex gap-2">
                <button disabled={page===0} onClick={() => setPage(p=>p-1)}
                  className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-white font-medium">
                  ← Oldingi
                </button>
                <button disabled={page>=total-1} onClick={() => setPage(p=>p+1)}
                  className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-white font-medium">
                  Keyingi →
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
