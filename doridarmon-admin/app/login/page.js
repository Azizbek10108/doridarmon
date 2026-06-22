'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { setAuth } from '@/lib/auth';
import toast from 'react-hot-toast';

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
      if (data.role !== 'ADMIN' && data.role !== 'PHARMACIST') {
        toast.error('Sizda admin panel uchun ruxsat yo\'q!');
        return;
      }
      setAuth(data.accessToken, data);
      router.push('/dashboard');
    } catch {
      toast.error('Telefon yoki parol noto\'g\'ri');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 bg-indigo-600 rounded-2xl items-center justify-center text-2xl mb-4 shadow-lg shadow-indigo-500/25">
            💊
          </div>
          <h1 className="text-2xl font-bold text-white">Doridarmon</h1>
          <p className="text-gray-500 text-sm mt-1">Boshqaruv paneli</p>
        </div>

        {/* Card */}
        <div className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-6 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">
                Telefon raqam
              </label>
              <input
                type="text"
                placeholder="+998901234567"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none focus:border-indigo-500 focus:bg-white/8 transition-all"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-1.5">
                Parol
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 text-sm focus:outline-none focus:border-indigo-500 transition-all"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold rounded-xl transition-all text-sm shadow-lg shadow-indigo-500/25 mt-2"
            >
              {loading ? 'Kirish...' : 'Kirish →'}
            </button>
          </form>
        </div>

        {/* Test info */}
        <div className="mt-4 p-4 bg-white/3 border border-white/8 rounded-xl">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Test</p>
          <div className="space-y-1 text-xs text-gray-600">
            <p>Admin: <span className="text-gray-400 font-mono">+998900000001</span> / <span className="text-gray-400 font-mono">admin123</span></p>
          </div>
        </div>
      </div>
    </div>
  );
}
