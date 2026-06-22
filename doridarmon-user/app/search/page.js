'use client';
import { useState, useEffect } from 'react';
import Shell from '@/components/Shell';
import TtsButton from '@/components/TtsButton';
import { medicineApi, categoryApi } from '@/lib/api';
import Link from 'next/link';
import toast from 'react-hot-toast';

function MedicineCard({ m }) {
  const getText = async () => {
    try {
      const r = await medicineApi.getAiText(m.id, 'uz');
      return r.data.data;
    } catch {
      return `${m.nameUz}. ${m.description || ''}. Shifokoringiz bilan maslahatlashing.`;
    }
  };

  return (
    <Link href={`/medicines/${m.id}`}
      className="flex items-center gap-3 bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all">
      <div className="w-14 h-14 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0 overflow-hidden border border-blue-100">
        {m.imageUrl
          ? <img src={m.imageUrl} alt={m.nameUz} className="w-full h-full object-cover" />
          : <span className="text-2xl">💊</span>}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-gray-900 text-sm truncate">{m.nameUz}</p>
        {m.nameRu && <p className="text-xs text-gray-400 truncate">{m.nameRu}</p>}
        {m.categoryName && (
          <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full mt-1 inline-block">
            {m.categoryName}
          </span>
        )}
      </div>
      <TtsButton id={`med-${m.id}`} getText={getText} size="md" />
    </Link>
  );
}

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    try { setUser(JSON.parse(localStorage.getItem('user'))); } catch {}
    categoryApi.getAll().then(r => setCats(r.data.data || []));
  }, []);

  const doSearch = async (q) => {
    if (!q.trim()) return;
    setLoading(true); setSearched(true);
    try {
      const r = await medicineApi.search(q);
      setResults(r.data.data.content || []);
    } catch { toast.error('Qidiruvda xatolik'); }
    finally { setLoading(false); }
  };

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Xayrli tong' : hour < 18 ? 'Xayrli kun' : 'Xayrli kech';

  return (
    <Shell>
      <div className="px-4 pt-6 pb-4">
        <div className="mb-5">
          <p className="text-gray-400 text-sm">{greet} 👋</p>
          <h1 className="text-2xl font-bold text-gray-900 mt-0.5">
            {user?.fullName?.split(' ')[0] || 'Salom'}!
          </h1>
        </div>

        <div className="flex gap-2 mb-6">
          <div className="flex-1 relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
            <input
              placeholder="Dori nomini kiriting..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && doSearch(query)}
              className="w-full pl-11 pr-4 py-3.5 bg-gray-50 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
            />
          </div>
          <button onClick={() => doSearch(query)}
            className="px-5 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-medium text-sm transition-colors shadow-lg shadow-blue-200">
            Izla
          </button>
        </div>

        {!searched && cats.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-bold text-gray-700 mb-3">Kategoriyalar</h2>
            <div className="grid grid-cols-3 gap-2">
              {cats.slice(0, 6).map(c => (
                <button key={c.id}
                  onClick={() => { setQuery(c.nameUz); doSearch(c.nameUz); }}
                  className="flex flex-col items-center gap-1.5 p-3 bg-white rounded-2xl border border-gray-100 hover:border-blue-200 hover:shadow-sm transition-all">
                  <span className="text-2xl">{c.icon || '💊'}</span>
                  <span className="text-xs font-medium text-gray-700 text-center line-clamp-1">{c.nameUz}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {!searched && (
          <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-4 text-white mb-6">
            <p className="font-bold text-sm mb-1">🤖 AI bilan qidirish</p>
            <p className="text-xs text-blue-100 mb-3">Dori nomini yozing — AI to'liq ma'lumot beradi</p>
            <Link href="/scan"
              className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white text-xs font-medium px-3 py-2 rounded-xl transition-colors">
              📷 Dori qutisini skanerlash
            </Link>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 flex gap-3 animate-pulse">
                <div className="w-14 h-14 bg-gray-100 rounded-xl flex-shrink-0" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-4 bg-gray-100 rounded w-2/3" />
                  <div className="h-3 bg-gray-100 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : searched && results.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-4xl mb-3">🔍</p>
            <p className="font-semibold text-gray-700">Dori topilmadi</p>
            <p className="text-sm text-gray-400 mt-1">«{query}» bo'yicha natija yo'q</p>
          </div>
        ) : (
          <div className="space-y-3">
            {results.length > 0 && (
              <p className="text-xs text-gray-400 font-medium">{results.length} ta natija</p>
            )}
            {results.map(m => <MedicineCard key={m.id} m={m} />)}
          </div>
        )}
      </div>
    </Shell>
  );
}
