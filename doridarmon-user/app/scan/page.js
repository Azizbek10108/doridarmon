'use client';
import { useState, useRef } from 'react';
import Shell from '@/components/Shell';
import Link from 'next/link';
import toast from 'react-hot-toast';

const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';

export default function ScanPage() {
  const [tab, setTab] = useState('box');
  const [preview, setPreview] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const fileRef = useRef();

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
  };

  const handleScan = async () => {
    if (!file) return toast.error('Rasm tanlang');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const token = localStorage.getItem('token');
      const endpoint = tab === 'tablet' ? 'verify-tablet' : 'image';
      const res = await fetch(`${BASE}/medicines/scan/${endpoint}`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      const data = await res.json();
      setResult(data);
      if (data.success) toast.success('Tahlil tugadi!');
      else toast.error(data.message || 'Aniqlanmadi');
    } catch { toast.error('Xatolik yuz berdi'); }
    finally { setLoading(false); }
  };

  const d = result?.data;
  const medicines = d?.medicines || [];

  return (
    <Shell>
      <div className="px-4 pt-6 pb-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Dori skanerlash</h1>
        <p className="text-gray-400 text-sm mb-5">Dori qutisi yoki tabletka rasmini yuklang</p>

        <div className="flex bg-gray-100 rounded-2xl p-1 mb-5">
          {[['box','📦 Quti/Blister'],['tablet','💊 Tabletka']].map(([val, label]) => (
            <button key={val} onClick={() => { setTab(val); setResult(null); setPreview(null); setFile(null); }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all ${
                tab === val ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500'
              }`}>
              {label}
            </button>
          ))}
        </div>

        <div onClick={() => fileRef.current?.click()}
          className={`relative rounded-3xl border-2 border-dashed cursor-pointer transition-all overflow-hidden mb-4 ${
            preview ? 'border-blue-300' : 'border-gray-200 hover:border-blue-300 bg-gray-50'
          }`} style={{ minHeight: 200 }}>
          {preview ? (
            <img src={preview} alt="preview" className="w-full object-contain max-h-56" />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-gray-400">
              <span className="text-5xl">📷</span>
              <p className="text-sm font-medium">Rasm tanlash uchun bosing</p>
              <p className="text-xs">JPG, PNG • Max 10MB</p>
            </div>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />

        <button onClick={handleScan} disabled={!file || loading}
          className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-200 text-sm mb-5">
          {loading ? '⏳ AI tahlil qilmoqda...' : '🔍 Dori qidirish'}
        </button>

        {result && (
          <div className="space-y-3">
            {(d?.mixedMedicines || d?.warning) && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4">
                <p className="text-sm font-bold text-red-700 mb-1">⚠️ Diqqat!</p>
                <p className="text-xs text-red-600">{d?.warning || result.message}</p>
              </div>
            )}

            {d?.recognizedName && (
              <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4">
                <p className="text-xs font-bold text-blue-700 mb-2">🤖 AI aniqladi</p>
                <p className="font-bold text-gray-900 text-sm">{d.recognizedName}</p>
                {d.manufacturer && <p className="text-xs text-gray-500 mt-1">{d.manufacturer}</p>}
              </div>
            )}

            {medicines.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-600 mb-2">{medicines.length} ta dori topildi</p>
                <div className="space-y-2">
                  {medicines.map((m, i) => (
                    <Link key={m.id || i} href={`/medicines/${m.id}`}
                      className="flex items-center gap-3 bg-white rounded-2xl p-3 border border-gray-100 hover:border-blue-200 transition-all">
                      <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {m.imageUrl ? <img src={m.imageUrl} alt="" className="w-full h-full object-cover" /> : <span>💊</span>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 text-xs truncate">{m.nameUz}</p>
                      </div>
                      <span className="text-gray-300">→</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <button onClick={() => { setResult(null); setPreview(null); setFile(null); }}
              className="w-full py-3 border border-gray-200 rounded-2xl text-sm text-gray-500 hover:bg-gray-50">
              🔄 Qayta skanerlash
            </button>
          </div>
        )}
      </div>
    </Shell>
  );
}
