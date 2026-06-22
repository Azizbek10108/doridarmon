'use client';
import { useEffect, useState } from 'react';
import { pharmacyApi } from '@/lib/api';
import Link from 'next/link';

export default function DashboardPage() {
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? 'Xayrli tong' : h < 18 ? 'Xayrli kun' : 'Xayrli kech');

    pharmacyApi.getMy()
      .then(r => setPharmacies(r.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  const totalMedicines = pharmacies.reduce(
    (sum, p) => sum + (p.availableMedicinesCount || 0), 0);

  return (
    <div>
      <div className="mb-8">
        <p className="text-sm text-gray-400 font-medium">{greeting} 👋</p>
        <h1 className="text-2xl font-bold text-gray-900 mt-0.5">Dashboard</h1>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="inline-flex w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 items-center justify-center text-lg mb-3">
            🏪
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {loading ? '...' : pharmacies.length}
          </p>
          <p className="text-xs text-gray-400 mt-0.5 font-medium">Mening dorixonalarim</p>
        </div>
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="inline-flex w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 items-center justify-center text-lg mb-3">
            💊
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {loading ? '...' : totalMedicines}
          </p>
          <p className="text-xs text-gray-400 mt-0.5 font-medium">Mavjud dorilar</p>
        </div>
      </div>

      {/* Dorixonalarim */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-gray-900">Dorixonalarim</h2>
          <Link href="/pharmacy"
            className="text-xs text-emerald-600 font-semibold bg-emerald-50 px-3 py-1.5 rounded-xl">
            Boshqarish →
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-50 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : pharmacies.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-3xl mb-2">🏪</p>
            <p className="text-gray-400 text-sm mb-3">Sizda hali dorixona yo'q</p>
            <Link href="/pharmacy"
              className="inline-block px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-xl">
              + Dorixona qo'shish
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {pharmacies.map(p => (
              <div key={p.id} className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
                <div className="w-12 h-12 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {p.imageUrl
                    ? <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                    : <span className="text-xl">🏪</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm">{p.name}</p>
                  <p className="text-xs text-gray-400 truncate">{p.address}</p>
                </div>
                <span className="text-xs bg-emerald-50 text-emerald-600 px-2 py-1 rounded-lg font-medium">
                  {p.availableMedicinesCount || 0} dori
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
