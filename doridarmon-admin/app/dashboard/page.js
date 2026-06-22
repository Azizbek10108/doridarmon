'use client';
import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import Link from 'next/link';

const stats = [
  { key: 'totalUsers',      label: 'Foydalanuvchilar', icon: '👥', color: 'from-blue-500 to-blue-600',    href: '/users' },
  { key: 'premiumUsers',    label: 'Premium',           icon: '⭐', color: 'from-amber-500 to-orange-500', href: '/users' },
  { key: 'totalMedicines',  label: 'Dorilar',           icon: '💊', color: 'from-emerald-500 to-teal-600', href: '/medicines' },
  { key: 'totalCategories', label: 'Kategoriyalar',     icon: '🗂️', color: 'from-violet-500 to-purple-600', href: '/categories' },
  { key: 'totalSearches',   label: 'Qidiruvlar',        icon: '🔍', color: 'from-rose-500 to-pink-600',    href: '/history' },
  { key: 'totalReminders',  label: 'Eslatmalar',        icon: '⏰', color: 'from-indigo-500 to-blue-600',  href: '/dashboard' },
];

const actions = [
  { href: '/medicines', label: 'Yangi dori qo\'shish',        icon: '💊', desc: 'AI bilan avtomatik to\'ldiring' },
  { href: '/users',     label: 'Foydalanuvchilarni boshqarish', icon: '👥', desc: 'Rol, premium, blok' },
  { href: '/categories', label: 'Kategoriya qo\'shish',       icon: '🗂️', desc: 'Yangi kategoriya yarating' },
  { href: '/history',   label: 'Qidiruv tarixini ko\'rish',   icon: '🔍', desc: 'Barcha qidiruvlar' },
];

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const h = new Date().getHours();
    if (h < 6) setGreeting('Xayrli tun');
    else if (h < 12) setGreeting('Xayrli tong');
    else if (h < 18) setGreeting('Xayrli kun');
    else setGreeting('Xayrli kech');

    adminApi.getStats()
      .then(r => setData(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <p className="text-sm text-gray-400 font-medium">{greeting} 👋</p>
        <h1 className="text-2xl font-bold text-gray-900 mt-0.5">Dashboard</h1>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        {stats.map(s => (
          <Link key={s.key} href={s.href}
            className="group bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-0.5 transition-all">
            <div className={`inline-flex w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} items-center justify-center text-lg mb-3 shadow-sm`}>
              {s.icon}
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {loading ? (
                <span className="inline-block w-12 h-6 bg-gray-100 rounded animate-pulse" />
              ) : (data?.[s.key] ?? 0)}
            </p>
            <p className="text-xs text-gray-400 mt-0.5 font-medium">{s.label}</p>
          </Link>
        ))}
      </div>

      {/* Quick actions */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-sm font-bold text-gray-900 mb-4">Tezkor harakatlar</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {actions.map(a => (
            <Link key={a.href} href={a.href}
              className="flex items-center gap-3.5 p-3.5 rounded-xl border border-gray-100 hover:border-indigo-200 hover:bg-indigo-50/50 transition-all group">
              <div className="w-9 h-9 bg-gray-50 group-hover:bg-indigo-100 rounded-xl flex items-center justify-center text-lg transition-colors flex-shrink-0">
                {a.icon}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">{a.label}</p>
                <p className="text-xs text-gray-400">{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
