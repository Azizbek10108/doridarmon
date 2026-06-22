'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authApi.login(phone, password);
      const data = res.data.data;
      localStorage.setItem('token', data.accessToken);
      localStorage.setItem('user', JSON.stringify(data));
      toast.success('Xush kelibsiz!');
      router.push('/search');
    } catch {
      toast.error('Telefon yoki parol noto\'g\'ri');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 pt-12 pb-6">
        <div className="w-20 h-20 bg-white/20 backdrop-blur rounded-3xl flex items-center justify-center text-4xl mb-4 shadow-lg">
          💊
        </div>
        <h1 className="text-3xl font-bold text-white">Doridarmon</h1>
        <p className="text-blue-100 text-sm mt-1 text-center">Ko'zi ojizlar uchun dori ma'lumot tizimi</p>
      </div>

      <div className="bg-white rounded-t-3xl px-6 pt-8 pb-10 shadow-2xl">
        <h2 className="text-xl font-bold text-gray-900 mb-1">Kirish</h2>
        <p className="text-gray-400 text-sm mb-6">Davom etish uchun kiring</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Telefon raqam</label>
            <input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
              placeholder="+998901234567"
              className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
              required />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-600 block mb-1.5">Parol</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3.5 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50"
              required />
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-200 text-sm mt-2">
            {loading ? '⏳ Kirish...' : 'Kirish →'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Akkaunt yo'qmi?{' '}
          <Link href="/register" className="text-blue-600 font-semibold">Ro'yxatdan o'tish</Link>
        </p>

        <div className="mt-4 p-3 bg-gray-50 rounded-xl">
          <p className="text-xs text-gray-400 text-center">
            Test: <span className="font-mono">+998900000001</span> / <span className="font-mono">admin123</span>
          </p>
        </div>
      </div>
    </div>
  );
}
