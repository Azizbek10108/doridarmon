'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Shell from '@/components/Shell';
import { userApi } from '@/lib/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ fullName: '', language: 'uz' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    userApi.getProfile()
      .then(r => {
        const u = r.data.data;
        setUser(u);
        setForm({ fullName: u.fullName || '', language: u.language || 'uz' });
      })
      .catch(() => {
        try {
          const stored = JSON.parse(localStorage.getItem('user'));
          if (stored) { setUser(stored); setForm({ fullName: stored.fullName || '', language: stored.language || 'uz' }); }
        } catch {}
      });
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      await userApi.update(form);
      setUser(u => ({ ...u, ...form }));
      localStorage.setItem('user', JSON.stringify({ ...user, ...form }));
      setEditing(false);
      toast.success('Profil yangilandi');
    } catch { toast.error('Xatolik yuz berdi'); }
    finally { setLoading(false); }
  };

  const handleLogout = () => {
    localStorage.clear();
    router.push('/login');
  };

  const initial = user?.fullName?.[0]?.toUpperCase() || '?';

  return (
    <Shell>
      <div className="px-4 pt-6 pb-4">
        <div className="flex flex-col items-center mb-6 pt-4">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center text-4xl font-bold text-white shadow-xl shadow-blue-200 mb-4">
            {initial}
          </div>
          <h1 className="text-xl font-bold text-gray-900">{user?.fullName || 'Foydalanuvchi'}</h1>
          <p className="text-gray-400 text-sm mt-0.5">{user?.phone}</p>
          <div className="flex gap-2 mt-2">
            {user?.isPremium && (
              <span className="text-xs bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-semibold">⭐ Premium</span>
            )}
            <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-semibold">
              {user?.role || 'USER'}
            </span>
          </div>
        </div>

        {!editing ? (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-4">
            <div className="px-5 py-4 border-b border-gray-50 flex items-center justify-between">
              <p className="font-bold text-gray-900 text-sm">Profil ma'lumotlari</p>
              <button onClick={() => setEditing(true)}
                className="text-xs text-blue-600 font-semibold bg-blue-50 px-3 py-1.5 rounded-xl">
                ✏️ Tahrirlash
              </button>
            </div>
            <div className="divide-y divide-gray-50">
              {[
                ['👤 Ism', user?.fullName || '—'],
                ['📱 Telefon', user?.phone || '—'],
                ['🌐 Til', user?.language === 'ru' ? 'Ruscha' : 'O\'zbekcha'],
              ].map(([label, value]) => (
                <div key={label} className="flex items-center gap-3 px-5 py-3.5">
                  <span className="text-sm text-gray-500 w-32 flex-shrink-0">{label}</span>
                  <span className="text-sm font-medium text-gray-900">{value}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-5 mb-4">
            <p className="font-bold text-gray-900 text-sm mb-4">Profilni tahrirlash</p>
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-1.5">Ism familiya</label>
                <input value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})}
                  className="w-full px-4 py-3 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600 block mb-2">Til</label>
                <div className="flex gap-3">
                  {[['uz','🇺🇿 O\'zbekcha'],['ru','🇷🇺 Ruscha']].map(([val, label]) => (
                    <button key={val} type="button" onClick={() => setForm({...form, language: val})}
                      className={`flex-1 py-3 rounded-2xl text-sm font-medium border-2 transition-all ${
                        form.language === val ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 text-gray-500'
                      }`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <button onClick={() => setEditing(false)}
                className="flex-1 py-3 border border-gray-200 rounded-2xl text-sm font-medium text-gray-600">
                Bekor
              </button>
              <button onClick={handleSave} disabled={loading}
                className="flex-1 py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-2xl text-sm font-bold">
                {loading ? 'Saqlanmoqda...' : '💾 Saqlash'}
              </button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-4">
          {[
            { icon: '🔍', label: 'Dori qidirish', href: '/search' },
            { icon: '📋', label: 'Qidiruv tarixim', href: '/history' },
            { icon: '⏰', label: 'Eslatmalarim', href: '/reminders' },
          ].map((item, i) => (
            <a key={i} href={item.href}
              className="flex items-center gap-3 px-5 py-4 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
              <span className="text-xl">{item.icon}</span>
              <span className="flex-1 text-sm font-medium text-gray-900">{item.label}</span>
              <span className="text-gray-300">→</span>
            </a>
          ))}
        </div>

        <button onClick={handleLogout}
          className="w-full py-4 bg-red-50 hover:bg-red-100 text-red-600 font-bold rounded-2xl transition-colors text-sm border border-red-100">
          🚪 Chiqish
        </button>

        <p className="text-center text-xs text-gray-300 mt-4">
          ⚕️ Doridarmon v1.0 — Ko'zi ojizlar uchun
        </p>
      </div>
    </Shell>
  );
}
