'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

const tabs = [
  { href: '/search',    icon: '🔍', label: 'Qidirish' },
  { href: '/scan',      icon: '📷', label: 'Skan' },
  { href: '/reminders', icon: '⏰', label: 'Eslatma' },
  { href: '/history',   icon: '📋', label: 'Tarix' },
  { href: '/profile',   icon: '👤', label: 'Profil' },
];

export default function Shell({ children }) {
  const router = useRouter();
  const path = usePathname();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) router.push('/login');
    else setReady(true);
  }, [router]);

  if (!ready) return (
    <div className="flex h-screen items-center justify-center bg-white">
      <div className="text-center">
        <div className="text-5xl mb-4 animate-bounce">💊</div>
        <div className="flex gap-1 justify-center">
          {[0,1,2].map(i => (
            <div key={i} className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
              style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col min-h-screen max-w-md mx-auto bg-[#F8FAFF] relative shadow-2xl">
      <main className="flex-1 overflow-y-auto pb-24">
        {children}
      </main>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-50">
        <div className="mx-3 mb-3 bg-white/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white/60 px-2 py-2">
          <div className="flex items-center justify-around">
            {tabs.map(t => {
              const active = path.startsWith(t.href);
              return (
                <Link key={t.href} href={t.href}
                  className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
                    active ? 'bg-blue-600 shadow-lg shadow-blue-200' : 'hover:bg-gray-100'
                  }`}>
                  <span className={`text-lg transition-transform ${active ? 'scale-110' : ''}`}>{t.icon}</span>
                  <span className={`text-xs font-semibold ${active ? 'text-white' : 'text-gray-400'}`}>{t.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
