'use client';
import { useEffect, useState } from 'react';
import { categoryApi, medicineApi } from '@/lib/api';
import toast from 'react-hot-toast';

const ICONS = ['💊','❤️','🤧','🫃','🦠','🌟','🧠','👁️','🦷','🩺','💉','🩹','🧴','🏥','🫀'];
const EMPTY = { nameUz: '', nameRu: '', icon: '💊' };

export default function CategoriesPage() {
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);

  // Kategoriya dorilerini ko'rsatish
  const [selectedCat, setSelectedCat] = useState(null);
  const [catMedicines, setCatMedicines] = useState([]);
  const [medLoading, setMedLoading] = useState(false);

  const load = () => {
    setLoading(true);
    categoryApi.getAll()
      .then(r => setCats(r.data.data))
      .catch(() => toast.error('Yuklab bo\'lmadi'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Kategoriyaga tegishli dorilarni yuklash
  const openCategory = async (cat) => {
    setSelectedCat(cat);
    setMedLoading(true);
    setCatMedicines([]);
    try {
      const r = await medicineApi.search(cat.nameUz, 0);
      setCatMedicines(r.data.data.content || []);
    } catch {
      setCatMedicines([]);
    } finally {
      setMedLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await categoryApi.update(editId, form); toast.success('Yangilandi'); }
      else { await categoryApi.create(form); toast.success('Qo\'shildi'); }
      setModal(false); setForm(EMPTY); setEditId(null); load();
    } catch { toast.error('Xatolik'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('O\'chirmoqchimisiz?')) return;
    try {
      await categoryApi.delete(id); toast.success('O\'chirildi');
      if (selectedCat?.id === id) setSelectedCat(null);
      load();
    } catch { toast.error('Xatolik'); }
  };

  return (
    <div className="max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Kategoriyalar</h1>
          <p className="text-gray-500 text-sm mt-0.5">Kategoriyaga bosib ichidagi dorilarni ko'ring</p>
        </div>
        <button
          onClick={() => { setForm(EMPTY); setEditId(null); setModal(true); }}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors">
          + Yangi kategoriya
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chap: Kategoriyalar ro'yxati */}
        <div>
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin h-7 w-7 border-b-2 border-blue-600 rounded-full mx-auto" />
            </div>
          ) : (
            <div className="space-y-2">
              {cats.map(cat => (
                <div
                  key={cat.id}
                  onClick={() => openCategory(cat)}
                  className={`bg-white rounded-2xl p-4 shadow-sm border cursor-pointer transition-all ${
                    selectedCat?.id === cat.id
                      ? 'border-blue-500 shadow-md bg-blue-50'
                      : 'border-gray-100 hover:border-blue-200 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
                        {cat.icon || '💊'}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{cat.nameUz}</p>
                        {cat.nameRu && <p className="text-xs text-gray-400">{cat.nameRu}</p>}
                        <p className="text-xs text-blue-500 mt-0.5">
                          {cat.medicineCount || 0} ta dori • Ko'rish uchun bosing →
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => { setForm({nameUz:cat.nameUz, nameRu:cat.nameRu||'', icon:cat.icon||'💊'}); setEditId(cat.id); setModal(true); }}
                        className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 text-sm transition-colors">✏️</button>
                      <button
                        onClick={() => handleDelete(cat.id)}
                        className="p-2 rounded-lg hover:bg-red-50 text-red-500 text-sm transition-colors">🗑️</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* O'ng: Tanlangan kategoriya dorilari */}
        <div>
          {!selectedCat ? (
            <div className="h-full flex flex-col items-center justify-center text-center bg-white rounded-2xl border-2 border-dashed border-gray-100 p-8 min-h-64">
              <span className="text-4xl mb-3">👈</span>
              <p className="text-gray-400 font-medium">Kategoriyani tanlang</p>
              <p className="text-gray-300 text-sm mt-1">Chap tomondagi kategoriyaga bosing</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Header */}
              <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-3 bg-blue-50">
                <span className="text-2xl">{selectedCat.icon || '💊'}</span>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{selectedCat.nameUz}</p>
                  {selectedCat.nameRu && (
                    <p className="text-xs text-gray-400">{selectedCat.nameRu}</p>
                  )}
                </div>
                <button
                  onClick={() => setSelectedCat(null)}
                  className="ml-auto text-gray-400 hover:text-gray-600 text-lg">✕</button>
              </div>

              {/* Dorilar */}
              <div className="p-3 max-h-96 overflow-y-auto">
                {medLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin h-6 w-6 border-b-2 border-blue-600 rounded-full mx-auto" />
                    <p className="text-xs text-gray-400 mt-2">Yuklanmoqda...</p>
                  </div>
                ) : catMedicines.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-3xl mb-2">💊</p>
                    <p className="text-gray-400 text-sm">Bu kategoriyada dori yo'q</p>
                    <a href="/medicines"
                      className="text-xs text-blue-500 hover:underline mt-1 block">
                      → Dori qo'shish
                    </a>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-gray-400 px-1 mb-2">
                      {catMedicines.length} ta dori topildi
                    </p>
                    {catMedicines.map(m => (
                      <div key={m.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                        <div className="w-10 h-10 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {m.imageUrl
                            ? <img src={m.imageUrl} alt={m.nameUz} className="w-full h-full object-cover" />
                            : <span className="text-lg">💊</span>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 text-xs truncate">{m.nameUz}</p>
                          {m.nameRu && <p className="text-xs text-gray-400 truncate">{m.nameRu}</p>}
                          {m.dosage && <p className="text-xs text-gray-300 truncate">{m.dosage}</p>}
                        </div>
                        {!m.imageUrl && (
                          <span className="text-xs text-orange-400 flex-shrink-0">📷</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl">
            <div className="border-b border-gray-100 px-6 py-4 flex items-center justify-between">
              <h2 className="font-semibold">{editId ? 'Tahrirlash' : 'Yangi kategoriya'}</h2>
              <button onClick={() => setModal(false)} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100">✕</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Nomi (o'zbek) *</label>
                <input required value={form.nameUz}
                  onChange={e => setForm({...form, nameUz:e.target.value})}
                  placeholder="Og'riq qoldiruvchi"
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-1">Nomi (ruscha)</label>
                <input value={form.nameRu}
                  onChange={e => setForm({...form, nameRu:e.target.value})}
                  placeholder="Обезболивающие"
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="text-xs font-medium text-gray-600 block mb-2">Icon</label>
                <div className="grid grid-cols-5 gap-2">
                  {ICONS.map(ic => (
                    <button type="button" key={ic} onClick={() => setForm({...form, icon:ic})}
                      className={`text-2xl p-2 rounded-xl transition-all ${form.icon === ic ? 'bg-blue-100 ring-2 ring-blue-500 scale-110' : 'hover:bg-gray-100'}`}>
                      {ic}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setModal(false)}
                  className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm hover:bg-gray-50">Bekor</button>
                <button type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium">
                  {editId ? 'Saqlash' : 'Qo\'shish'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
