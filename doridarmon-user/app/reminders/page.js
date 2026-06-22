'use client';
import { useState, useEffect } from 'react';
import Shell from '@/components/Shell';
import { reminderApi, medicineApi } from '@/lib/api';
import { useReminderAlarm } from '@/lib/useReminderAlarm';
import toast from 'react-hot-toast';

const DAYS = ['Du','Se','Ch','Pa','Ju','Sh','Ya'];

export default function RemindersPage() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [form, setForm] = useState({
    medicineId: null, medicineName: '', time: '09:00', days: [1,2,3,4,5], note: ''
  });
  const [saving, setSaving] = useState(false);
  const [notifPermission, setNotifPermission] = useState('default');

  useEffect(() => {
    if ('Notification' in window) setNotifPermission(Notification.permission);
  }, []);

  const requestNotifPermission = () => {
    if (!('Notification' in window)) {
      toast.error('Brauzeringiz bildirishnomalarni qo\'llab-quvvatlamaydi');
      return;
    }
    Notification.requestPermission().then(perm => {
      setNotifPermission(perm);
      if (perm === 'granted') toast.success('✅ Bildirishnomalar yoqildi!');
      else toast.error('Bildirishnoma ruxsati berilmadi');
    });
  };

  const load = () => {
    setLoading(true);
    reminderApi.getAll()
      .then(r => setReminders(r.data.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);
  useReminderAlarm(reminders);

  const handleSearch = async (q) => {
    setSearch(q);
    setForm(f => ({ ...f, medicineId: null, medicineName: '' }));
    if (!q.trim()) { setSearchResults([]); return; }
    try {
      const r = await medicineApi.search(q);
      setSearchResults((r.data.data.content || []).slice(0, 5));
    } catch { setSearchResults([]); }
  };

  const toggleDay = (d) => {
    setForm(f => ({
      ...f,
      days: f.days.includes(d) ? f.days.filter(x => x !== d) : [...f.days, d]
    }));
  };

  const resetForm = () => {
    setForm({ medicineId: null, medicineName: '', time: '09:00', days: [1,2,3,4,5], note: '' });
    setSearch(''); setSearchResults([]);
  };

  const handleSave = async () => {
    if (!form.medicineId) return toast.error('Ro\'yxatdan dori tanlang');
    if (!form.days.length) return toast.error('Kamida bir kun tanlang');
    setSaving(true);
    try {
      await reminderApi.create({
        medicineId: form.medicineId,
        reminderTime: form.time,
        days: form.days.sort().join(','),
        note: form.note || null,
      });
      toast.success('Eslatma qo\'shildi');
      setModal(false);
      resetForm();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Xatolik yuz berdi');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('O\'chirmoqchimisiz?')) return;
    try { await reminderApi.delete(id); toast.success('O\'chirildi'); load(); }
    catch { toast.error('Xatolik'); }
  };

  const handleToggle = async (id) => {
    try { await reminderApi.toggle(id); load(); }
    catch { toast.error('Xatolik'); }
  };

  const formatDays = (daysStr) => {
    if (!daysStr) return '';
    const nums = daysStr.split(',').map(Number);
    if (nums.length === 7) return 'Har kuni';
    if (nums.join(',') === '1,2,3,4,5') return 'Ish kunlari';
    return nums.map(n => DAYS[n-1]).join(', ');
  };

  return (
    <Shell>
      <div className="px-4 pt-6 pb-4">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Eslatmalar</h1>
            <p className="text-gray-400 text-sm mt-0.5">Dori ichish vaqtlari</p>
          </div>
          <button onClick={() => { resetForm(); setModal(true); }}
            className="w-10 h-10 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl flex items-center justify-center text-xl shadow-lg shadow-blue-200 transition-colors">
            +
          </button>
        </div>

        {/* Test signal tugmasi — demo uchun */}
        {reminders.length > 0 && (
          <button onClick={() => {
            const r = reminders[0];
            import('@/lib/useReminderAlarm').then(() => {});
            // Signalni qo'lda chaqirish
            if (window.speechSynthesis) {
              const u = new SpeechSynthesisUtterance(
                `Eslatma! ${r.medicineName} dorisini ichish vaqti keldi.`
              );
              u.lang = 'ru-RU'; u.rate = 0.9;
              window.speechSynthesis.speak(u);
            }
            if (Notification.permission === 'granted') {
              new Notification('💊 Dori ichish vaqti!', { body: r.medicineName });
            }
            toast.success('🔔 Test signal yuborildi');
          }}
            className="mb-4 w-full py-2.5 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold rounded-xl transition-colors border border-purple-100">
            🔔 Signalni sinab ko'rish (test)
          </button>
        )}

        {/* Bildirishnoma ruxsati banner */}
        {notifPermission !== 'granted' && (
          <div className="mb-4 p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-3">
            <span className="text-2xl">🔔</span>
            <div className="flex-1">
              <p className="text-xs font-semibold text-amber-800">Bildirishnomalarni yoqing</p>
              <p className="text-xs text-amber-600 mt-0.5">Dori vaqti kelganda signal va ovoz orqali eslatamiz</p>
            </div>
            <button onClick={requestNotifPermission}
              className="px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded-xl transition-colors flex-shrink-0">
              Yoqish
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 animate-pulse h-20" />
            ))}
          </div>
        ) : reminders.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-5xl mb-4">⏰</p>
            <p className="font-semibold text-gray-700">Eslatma yo'q</p>
            <p className="text-sm text-gray-400 mt-1 mb-4">Dori ichish vaqtini belgilang</p>
            <button onClick={() => { resetForm(); setModal(true); }}
              className="px-5 py-2.5 bg-blue-600 text-white text-sm font-medium rounded-xl shadow-lg shadow-blue-200">
              + Eslatma qo'shish
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {reminders.map(r => (
              <div key={r.id} className={`bg-white rounded-2xl p-4 border transition-all ${
                r.isActive ? 'border-gray-100 shadow-sm' : 'border-gray-100 opacity-50'
              }`}>
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-blue-600">{r.reminderTime}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        r.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                      }`}>
                        {r.isActive ? '● Faol' : '○ Faol emas'}
                      </span>
                    </div>
                    <p className="font-semibold text-gray-900 text-sm mt-1">
                      {r.medicineName || 'Dori'}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">{formatDays(r.days)}</p>
                    {r.note && <p className="text-xs text-gray-400 mt-0.5 italic">{r.note}</p>}
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => handleToggle(r.id)}
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-sm transition-colors ${
                        r.isActive ? 'bg-gray-100 hover:bg-gray-200 text-gray-600' : 'bg-blue-50 hover:bg-blue-100 text-blue-600'
                      }`}>
                      {r.isActive ? '⏸' : '▶️'}
                    </button>
                    <button onClick={() => handleDelete(r.id)}
                      className="w-8 h-8 bg-red-50 hover:bg-red-100 text-red-500 rounded-xl flex items-center justify-center text-sm transition-colors">
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal — telefon eslatma stilida: yuqorida ✕ va ✓ */}
      {modal && (
        <div className="fixed inset-0 bg-white z-50 flex flex-col max-w-md mx-auto">

          {/* Header: ✕ ... ✓ — telefon stilida */}
          <div className="flex items-center justify-between px-5 pt-6 pb-4 flex-shrink-0 border-b border-gray-100">
            <button onClick={() => setModal(false)}
              className="w-9 h-9 flex items-center justify-center text-2xl text-gray-700">
              ✕
            </button>
            <h2 className="font-bold text-gray-900 text-base">Yangi eslatma</h2>
            <button onClick={handleSave} disabled={saving}
              className="w-9 h-9 flex items-center justify-center text-2xl text-blue-600 disabled:opacity-40">
              {saving ? '⏳' : '✓'}
            </button>
          </div>

          {/* Body — scrollable */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">

            {/* Dori tanlash */}
            <div>
              <label className="text-xs font-bold text-gray-600 block mb-2">Dori tanlash *</label>
              <input value={search} onChange={e => handleSearch(e.target.value)}
                placeholder="Dori nomini kiriting..."
                className="w-full px-4 py-3 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" />

              {searchResults.length > 0 && (
                <div className="mt-2 border border-gray-200 rounded-2xl overflow-hidden">
                  {searchResults.map(m => (
                    <button key={m.id} type="button" onClick={() => {
                      setForm(f => ({...f, medicineId: m.id, medicineName: m.nameUz}));
                      setSearch(m.nameUz); setSearchResults([]);
                    }}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-blue-50 text-left border-b border-gray-100 last:border-0 transition-colors">
                      <span className="text-lg">💊</span>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{m.nameUz}</p>
                        {m.nameRu && <p className="text-xs text-gray-400">{m.nameRu}</p>}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {form.medicineId ? (
                <div className="mt-2 flex items-center gap-2 bg-blue-50 px-3 py-2 rounded-xl">
                  <span className="text-blue-500">✓</span>
                  <span className="text-sm font-medium text-blue-700">{form.medicineName}</span>
                </div>
              ) : search.trim() && searchResults.length === 0 && (
                <p className="text-xs text-orange-500 mt-1.5">
                  Ro'yxatdan dori tanlang — natijadan birini bosing
                </p>
              )}
            </div>

            {/* Vaqt — katta, telefon stilida */}
            <div>
              <label className="text-xs font-bold text-gray-600 block mb-2">Vaqt *</label>
              <input type="time" value={form.time}
                onChange={e => setForm({...form, time: e.target.value})}
                className="w-full px-4 py-5 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50 text-4xl font-bold text-center tracking-wide" />
            </div>

            {/* Kunlar */}
            <div>
              <label className="text-xs font-bold text-gray-600 block mb-2">Kunlar *</label>
              <div className="flex gap-2">
                {DAYS.map((d, i) => (
                  <button key={i} type="button" onClick={() => toggleDay(i+1)}
                    className={`flex-1 py-2.5 text-xs font-bold rounded-xl transition-all ${
                      form.days.includes(i+1) ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-500'
                    }`}>
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Izoh */}
            <div>
              <label className="text-xs font-bold text-gray-600 block mb-2">Izoh (ixtiyoriy)</label>
              <input value={form.note} onChange={e => setForm({...form, note: e.target.value})}
                placeholder="Masalan: Ovqatdan keyin"
                className="w-full px-4 py-3 border border-gray-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-50" />
            </div>

            {/* Pastda joy qoldirish — klaviatura chiqsa ham ko'rinsin */}
            <div className="h-8" />
          </div>
        </div>
      )}
    </Shell>
  );
}
