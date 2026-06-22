'use client';
import { useState, useEffect, useRef } from 'react';
import { pharmacyApi } from '@/lib/api';
import toast from 'react-hot-toast';

const EMPTY = { name:'', address:'', phone:'', workingHours:'', description:'', latitude:'', longitude:'' };

export default function PharmacyPage() {
  const [pharmacies, setPharmacies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [imgPreview, setImgPreview] = useState(null);
  const [imgLoading, setImgLoading] = useState(false);
  const fileRef = useRef();

  const load = () => {
    setLoading(true);
    pharmacyApi.getMy()
      .then(r => setPharmacies(r.data.data || []))
      .catch(() => toast.error('Yuklab bo\'lmadi'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openNew = () => {
    setForm(EMPTY); setEditId(null); setImgPreview(null);
    setModal(true);
  };

  const openEdit = (p) => {
    setForm({
      name: p.name, address: p.address, phone: p.phone || '',
      workingHours: p.workingHours || '', description: p.description || '',
      latitude: p.latitude || '', longitude: p.longitude || ''
    });
    setEditId(p.id);
    setImgPreview(p.imageUrl || null);
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const data = {
        ...form,
        latitude: form.latitude ? parseFloat(form.latitude) : null,
        longitude: form.longitude ? parseFloat(form.longitude) : null,
      };
      if (editId) {
        await pharmacyApi.update(editId, data);
        toast.success('Yangilandi');
      } else {
        await pharmacyApi.create(data);
        toast.success('Dorixona qo\'shildi');
      }
      setModal(false); setForm(EMPTY); setEditId(null);
      load();
    } catch { toast.error('Xatolik yuz berdi'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Dorixonani o\'chirmoqchimisiz?')) return;
    try { await pharmacyApi.delete(id); toast.success('O\'chirildi'); load(); }
    catch { toast.error('Xatolik'); }
  };

  const handleImgSelect = async (e) => {
    const file = e.target.files[0];
    if (!file || !editId) {
      if (!editId) toast.error('Avval dorixonani saqlang, keyin rasm yuklang');
      return;
    }
    setImgPreview(URL.createObjectURL(file));
    setImgLoading(true);
    try {
      await pharmacyApi.uploadImage(editId, file);
      toast.success('Rasm yuklandi');
      load();
    } catch { toast.error('Rasm yuklashda xatolik'); }
    finally { setImgLoading(false); }
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) return toast.error('Geolokatsiya qo\'llab-quvvatlanmaydi');
    toast.loading('Joylashuv aniqlanmoqda...', { id: 'loc' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm(f => ({
          ...f,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));
        toast.success('Joylashuv aniqlandi!', { id: 'loc' });
      },
      () => toast.error('Joylashuvni aniqlab bo\'lmadi', { id: 'loc' })
    );
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dorixonam</h1>
          <p className="text-sm text-gray-400 mt-0.5">Dorixona ma'lumotlarini boshqaring</p>
        </div>
        <button onClick={openNew}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors">
          + Yangi dorixona
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 animate-pulse h-24" />
          ))}
        </div>
      ) : pharmacies.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <p className="text-4xl mb-3">🏪</p>
          <p className="font-semibold text-gray-700">Sizda hali dorixona yo'q</p>
          <p className="text-sm text-gray-400 mt-1 mb-4">Birinchi dorixonangizni qo'shing</p>
          <button onClick={openNew}
            className="px-5 py-2.5 bg-emerald-600 text-white text-sm font-medium rounded-xl">
            + Dorixona qo'shish
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {pharmacies.map(p => (
            <div key={p.id} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {p.imageUrl
                    ? <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                    : <span className="text-2xl">🏪</span>}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900">{p.name}</h3>
                  <p className="text-sm text-gray-500 mt-0.5">📍 {p.address}</p>
                  {p.phone && <p className="text-sm text-gray-400 mt-0.5">📞 {p.phone}</p>}
                  {p.workingHours && (
                    <p className="text-xs text-gray-400 mt-1">🕒 {p.workingHours}</p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs bg-emerald-50 text-emerald-600 px-2 py-1 rounded-lg font-medium">
                      {p.availableMedicinesCount || 0} ta dori
                    </span>
                    {p.latitude && (
                      <span className="text-xs bg-blue-50 text-blue-500 px-2 py-1 rounded-lg">
                        📍 GPS bor
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button onClick={() => openEdit(p)}
                    className="p-2 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors">✏️</button>
                  <button onClick={() => handleDelete(p.id)}
                    className="p-2 rounded-lg hover:bg-red-50 text-red-500 transition-colors">🗑️</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="font-semibold text-gray-900">
                {editId ? '✏️ Dorixonani tahrirlash' : '+ Yangi dorixona'}
              </h2>
              <button onClick={() => setModal(false)}
                className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100 text-gray-500">✕</button>
            </div>

            <div className="p-6 space-y-4">
              {/* Rasm */}
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-sm font-semibold text-gray-700 mb-3">📷 Dorixona rasmi</p>
                <div className="flex items-center gap-4">
                  <div onClick={() => fileRef.current?.click()}
                    className="w-16 h-16 rounded-xl border-2 border-dashed border-gray-200 bg-white flex items-center justify-center cursor-pointer hover:border-emerald-400 transition-colors flex-shrink-0 overflow-hidden">
                    {imgPreview
                      ? <img src={imgPreview} alt="preview" className="w-full h-full object-cover" />
                      : <span className="text-2xl">🏪</span>}
                  </div>
                  <div className="space-y-1">
                    <button type="button" onClick={() => fileRef.current?.click()}
                      disabled={imgLoading || !editId}
                      className="px-3 py-2 bg-white border border-gray-200 hover:border-emerald-400 text-sm rounded-xl transition-colors disabled:opacity-50">
                      {imgLoading ? '⏳ Yuklanmoqda...' : '📁 Rasm tanlash'}
                    </button>
                    {!editId && (
                      <p className="text-xs text-orange-500">Avval saqlang, keyin rasm yuklang</p>
                    )}
                  </div>
                </div>
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp"
                  onChange={handleImgSelect} className="hidden" />
              </div>

              <form onSubmit={handleSave} className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Dorixona nomi *</label>
                  <input required value={form.name}
                    onChange={e => setForm({...form, name: e.target.value})}
                    placeholder="Apteka №1"
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Manzil *</label>
                  <input required value={form.address}
                    onChange={e => setForm({...form, address: e.target.value})}
                    placeholder="Toshkent sh., Chilonzor tumani, ..."
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Telefon</label>
                    <input value={form.phone}
                      onChange={e => setForm({...form, phone: e.target.value})}
                      placeholder="+998901234567"
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600 block mb-1">Ish vaqti</label>
                    <input value={form.workingHours}
                      onChange={e => setForm({...form, workingHours: e.target.value})}
                      placeholder="09:00-22:00"
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                </div>

                {/* Joylashuv */}
                <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-blue-700">📍 Xarita joylashuvi</label>
                    <button type="button" onClick={getCurrentLocation}
                      className="text-xs bg-white text-blue-600 px-2 py-1 rounded-lg border border-blue-200 hover:bg-blue-50">
                      📍 Hozirgi joylashuv
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={form.latitude}
                      onChange={e => setForm({...form, latitude: e.target.value})}
                      placeholder="Latitude (41.123)"
                      className="px-3 py-2 border border-blue-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-400" />
                    <input value={form.longitude}
                      onChange={e => setForm({...form, longitude: e.target.value})}
                      placeholder="Longitude (69.123)"
                      className="px-3 py-2 border border-blue-200 rounded-xl text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-400" />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-medium text-gray-600 block mb-1">Qo'shimcha izoh</label>
                  <textarea value={form.description}
                    onChange={e => setForm({...form, description: e.target.value})}
                    rows={2}
                    placeholder="Dorixona haqida qo'shimcha ma'lumot..."
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none" />
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setModal(false)}
                    className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm hover:bg-gray-50">
                    Bekor qilish
                  </button>
                  <button type="submit"
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-medium">
                    {editId ? '💾 Saqlash' : '+ Qo\'shish'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
