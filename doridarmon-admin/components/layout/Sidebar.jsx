'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/lib/auth';
import {
  LayoutDashboard, Users, Pill, Tag,
  History, LogOut, Menu, X, ChevronRight
} from 'lucide-react';
import { useState, useEffect } from 'react';

const nav = [
  { href: '/dashboard',  label: 'Dashboard',         icon: LayoutDashboard, color: 'text-violet-400' },
  { href: '/users',      label: 'Foydalanuvchilar',  icon: Users,           color: 'text-blue-400' },
  { href: '/medicines',  label: 'Dorilar',            icon: Pill,            color: 'text-emerald-400' },
  { href: '/categories', label: 'Kategoriyalar',      icon: Tag,             color: 'text-amber-400' },
  { href: '/history',    label: 'Qidiruv tarixi',     icon: History,         color: 'text-rose-400' },
];

export default function Sidebar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    try {
      const u = localStorage.getItem('user');
      if (u) setUser(JSON.parse(u));
    } catch {}
  }, []);

  return (
    <>
      <button
        className="md:hidden fixed top-4 left-4 z-50 bg-indigo-600 text-white p-2.5 rounded-xl shadow-lg"
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={18} /> : <Menu size={18} />}
      </button>

      {open && (
        <div className="md:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
             onClick={() => setOpen(false)} />
      )}

      <aside className={`
        fixed inset-y-0 left-0 w-60 z-40 flex flex-col
        bg-gray-950 border-r border-white/5
        transition-transform duration-300
        ${open ? 'translate-x-0' : '-translate-x-full'}
        md:translate-x-0 md:static
      `}>
        {/* Logo */}
        <div className="px-5 py-5 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-base">
              💊
            </div>
            <div>
              <h1 className="text-sm font-bold text-white">Doridarmon</h1>
              <p className="text-xs text-gray-500">Admin Panel</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-widest px-3 mb-2 mt-1">
            Menyu
          </p>
          {nav.map(({ href, label, icon: Icon, color }) => {
            const active = path === href;
            return (
              <Link key={href} href={href} onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all group ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}>
                <Icon size={16} className={active ? 'text-white' : color} />
                <span className="flex-1 font-medium">{label}</span>
                {active && <ChevronRight size={14} className="opacity-60" />}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div className="p-3 border-t border-white/5">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/5 mb-1">
            <div className="w-8 h-8 bg-indigo-600/30 rounded-lg flex items-center justify-center text-sm">
              👤
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {user?.fullName || 'Admin'}
              </p>
              <p className="text-xs text-gray-500 truncate">{user?.role || 'ADMIN'}</p>
            </div>
          </div>
          <button onClick={logout}
            className="flex items-center gap-2.5 px-3 py-2 w-full text-xs text-gray-500 hover:text-red-400 hover:bg-white/5 rounded-xl transition-colors">
            <LogOut size={14} />
            Chiqish
          </button>
        </div>
      </aside>
    </>
  );
}
