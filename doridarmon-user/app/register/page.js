'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ fullName: '', phone: '', password: '', language: 'uz' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.register(form);
      const data = res.data.data;
      localStorage.setItem('token', data.accessToken);
      localStorage.setItem('user', JSON.stringify(data));
      toast.success('Muvaffaqiyatli ro\'yxatdan o\'tdingiz!');
      router.push('/search');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xatolik yuz berdi');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-500 via-teal-500 to-blue-600 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-12 pb-6">
        <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-2xl flex items-center justify-center text-3xl mb-3">
          👤
        </div>
        <h1 className="text-2xl font-bold text-white">Ro'yxatdan o'tish</h1>
        <p className="text-white/80 text-sm mt-1">Yangi akkaunt yarating</p>
      </div>

      <div className="bg-white rounded-t-3xl px-6 pt-8 pb-10 shadow-2xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Ism familiya</label>
            <input value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})}
              placeholder="Alisher Navоiy"
              className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-gray-50"
              required />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Telefon</label>
            <input type="tel" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
              placeholder="+998901234567"
              className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-gray-50"
              required />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Parol</label>
            <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})}
              placeholder="Kamida 6 belgi"
              className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-gray-50"
              minLength={6} required />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Til</label>
            <div className="flex gap-3">
              {[['uz','🇺🇿 O\'zbekcha'],['ru','🇷🇺 Ruscha']].map(([val, label]) => (
                <button key={val} type="button" onClick={() => setForm({...form, language: val})}
                  className={`flex-1 py-3 rounded-2xl text-sm font-medium border-2 transition-all ${
                    form.language === val ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-500'
                  }`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-60 text-white font-bold rounded-2xl transition-all shadow-lg shadow-emerald-200 text-sm mt-2">
            {loading ? '⏳ Yaratilmoqda...' : 'Akkaunt yaratish →'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Akkaunt bor?{' '}
          <Link href="/login" className="text-blue-600 font-semibold">Kirish</Link>
        </p>
      </div>
    </div>
  );
}
