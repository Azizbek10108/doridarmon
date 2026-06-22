'use client';
import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import toast from 'react-hot-toast';

const ROLES = ['USER', 'PHARMACIST', 'ADMIN'];

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');

  const load = (p = 0) => {
    setLoading(true);
    adminApi.getUsers(p, 15)
      .then(r => { setUsers(r.data.data.content); setTotal(r.data.data.totalPages); })
      .catch(() => toast.error('Yuklab bo\'lmadi'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(page); }, [page]);

  const act = async (fn, msg) => {
    try { await fn(); toast.success(msg); load(page); }
    catch { toast.error('Xatolik'); }
  };

  const filtered = users.filter(u =>
    (u.fullName||'').toLowerCase().includes(search.toLowerCase()) ||
    (u.phone||'').includes(search)
  );

  const roleColor = (r) => ({
    ADMIN: 'bg-violet-100 text-violet-700',
    PHARMACIST: 'bg-blue-100 text-blue-700',
    USER: 'bg-gray-100 text-gray-600',
  }[r] || 'bg-gray-100 text-gray-600');

  return (
    <div>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Foydalanuvchilar</h1>
          <p className="text-sm text-gray-400 mt-0.5">Barcha foydalanuvchilarni boshqaring</p>
        </div>
        <input
          placeholder="Ism yoki telefon..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white w-56"
        />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/80">
                {['Foydalanuvchi', 'Telefon', 'Rol', 'Status', 'Amallar'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-4 bg-gray-100 rounded animate-pulse" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12 text-gray-400">Topilmadi</td></tr>
              ) : filtered.map(u => (
                <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-sm font-semibold text-indigo-600 flex-shrink-0">
                        {(u.fullName||'?')[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{u.fullName||'—'}</p>
                        <p className="text-xs text-gray-400">ID: {u.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 font-mono text-xs">{u.phone}</td>
                  <td className="px-4 py-3">
                    <select value={u.role}
                      onChange={e => act(() => adminApi.changeRole(u.id, e.target.value), 'Rol o\'zgartirildi')}
                      className={`text-xs px-2.5 py-1 rounded-lg border-0 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer ${roleColor(u.role)}`}>
                      {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1">
                      <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium w-fit ${
                        u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
                      }`}>
                        {u.isActive ? '● Faol' : '○ Bloklangan'}
                      </span>
                      {u.isPremium && (
                        <span className="inline-block text-xs px-2 py-0.5 rounded-full font-medium bg-amber-100 text-amber-700 w-fit">
                          ⭐ Premium
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1.5">
                      <button
                        onClick={() => act(() => adminApi.togglePremium(u.id), 'Premium o\'zgartirildi')}
                        className="text-xs px-2.5 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 font-medium transition-colors">
                        {u.isPremium ? 'Premium olish' : '⭐ Premium'}
                      </button>
                      <button
                        onClick={() => act(() => adminApi.toggleActive(u.id), 'Holat o\'zgartirildi')}
                        className={`text-xs px-2.5 py-1.5 rounded-lg font-medium transition-colors ${
                          u.isActive
                            ? 'bg-red-50 hover:bg-red-100 text-red-600'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                        }`}>
                        {u.isActive ? 'Bloklash' : 'Ochish'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {total > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-gray-50/50">
            <p className="text-xs text-gray-500">Sahifa {page+1} / {total}</p>
            <div className="flex gap-2">
              <button disabled={page===0} onClick={() => setPage(p=>p-1)}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-white font-medium transition-colors">
                ← Oldingi
              </button>
              <button disabled={page>=total-1} onClick={() => setPage(p=>p+1)}
                className="px-3 py-1.5 text-xs border border-gray-200 rounded-lg disabled:opacity-40 hover:bg-white font-medium transition-colors">
                Keyingi →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
